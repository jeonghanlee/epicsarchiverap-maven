package org.epics.archiverappliance.retrieval;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.Callable;

import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.EventStream;
import org.epics.archiverappliance.EventStreamDesc;
import org.epics.archiverappliance.common.POJOEvent;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.retrieval.postprocessors.AfterAllStreams;
import org.epics.archiverappliance.retrieval.postprocessors.DefaultRawPostProcessor;
import org.epics.archiverappliance.retrieval.postprocessors.ExtraFieldsPostProcessor;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessor;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessorWithConsolidatedEventStream;
import org.epics.archiverappliance.retrieval.postprocessors.TimeSpanDependentProcessing;

/**
 * The answer of an operator over one range, computed from the raw samples of every source merged in time order.
 *
 * <p>When the range starts at a time without a sample and the PV has a sample before the range, the answer starts
 * with a point at the time of the last sample before the range, holding the value of the first event that the
 * operator answers for that sample alone. The rest of the answer is what a new instance of the operator answers for
 * the samples of the range alone, so that no operator receives a sample before the start of the range. No point is
 * answered when a sample lies at the start of the range or the PV has none before it.
 */
public final class OperatorAnswer {
    /** The time over which the operator is run for the sample before the range alone. */
    static final long POINT_WINDOW_SECONDS = 3600;

    private OperatorAnswer() {}

    /** Creates a new instance of the operator of the request, initialized and estimated for the given range. */
    @FunctionalInterface
    public interface Factory {
        PostProcessor create(Instant start, Instant end) throws Exception;
    }

    /** Whether the answer of the operator is computed by this class; raw data and fields keep their own reading. */
    public static boolean applies(PostProcessor postProcessor) {
        return !(postProcessor instanceof DefaultRawPostProcessor
                || postProcessor instanceof ExtraFieldsPostProcessor
                || postProcessor instanceof TimeSpanDependentProcessing);
    }

    /**
     * The answer of the operator over the range from start to end, both included.
     *
     * @param merged the raw samples of every source, in time order
     */
    public static EventStream answer(EventStream merged, Instant start, Instant end, Factory factory)
            throws Exception {
        RemotableEventStreamDesc desc = remotable(merged.getDescription());
        Iterator<Event> events = merged.iterator();
        Event before = null;
        Event first = null;
        boolean atStart = false;
        while (events.hasNext()) {
            Event event = events.next();
            Instant time = event.getEventTimeStamp();
            if (time.isBefore(start)) {
                before = event;
                continue;
            }
            atStart = time.equals(start);
            if (!time.isAfter(end)) first = event;
            break;
        }
        List<Event> head = new ArrayList<>();
        if (before != null && !atStart && desc != null) {
            Event point = pointFor(before, desc, factory);
            if (point != null) head.add(point);
        }
        if (desc == null) return new ArrayListEventStream(0, null);

        PostProcessor operator = factory.create(start, end);
        EventStream range = new RangeStream(desc, first, events, end);
        EventStream answer = run(operator, range);
        EventStream last = operator instanceof AfterAllStreams finalData ? finalData.anyFinalData() : null;
        // The description of the answer itself, not a copy: an operator sets its year when the answer goes on into the
        // next year, and the raw response reads it from this stream.
        RemotableEventStreamDesc answerDesc = answer.getDescription() != null ? remotable(answer.getDescription()) : desc;
        if (!head.isEmpty() && answer instanceof ArrayListEventStream list && list.isEmpty()
                && answerDesc.getArchDBRType() != head.get(0).getDBRType()) {
            // An operator with no bin in the range answers with the description of its input; the answer is the point
            // alone, so it takes the type of the point.
            RemotableEventStreamDesc pointDesc = new RemotableEventStreamDesc(answerDesc);
            pointDesc.setArchDBRType(head.get(0).getDBRType());
            answerDesc = pointDesc;
        }
        return new JoinedStream(answerDesc, head, answer, last, end);
    }

    /** The first event that a new instance of the operator answers for the sample alone, at the time of the sample. */
    private static Event pointFor(Event sample, RemotableEventStreamDesc desc, Factory factory) throws Exception {
        Instant time = sample.getEventTimeStamp();
        PostProcessor operator = factory.create(time, time.plusSeconds(POINT_WINDOW_SECONDS));
        ArrayListEventStream alone = new ArrayListEventStream(1, desc);
        alone.add(sample.makeClone());
        Event first = null;
        try (EventStream answer = run(operator, alone)) {
            Iterator<Event> it = answer.iterator();
            if (it.hasNext()) first = it.next().makeClone();
        }
        if (first == null && operator instanceof AfterAllStreams finalData) {
            EventStream last = finalData.anyFinalData();
            if (last != null) {
                Iterator<Event> it = last.iterator();
                if (it.hasNext()) first = it.next().makeClone();
            }
        }
        if (first == null) return null;
        int status = first instanceof DBRTimeEvent timed ? timed.getStatus() : 0;
        int severity = first instanceof DBRTimeEvent timed ? timed.getSeverity() : 0;
        return new POJOEvent(first.getDBRType(), time, first.getSampleValue(), status, severity);
    }

    /** Runs the operator over the stream; for an operator with a consolidated stream, that stream is the answer. */
    private static EventStream run(PostProcessor operator, EventStream input) throws Exception {
        Callable<EventStream> source = () -> input;
        EventStream wrapped = operator.wrap(source).call();
        if (operator instanceof PostProcessorWithConsolidatedEventStream consolidated) {
            // The call has read the input into the operator, as the servlet reads it; the bins are its consolidated
            // stream.
            wrapped.close();
            return consolidated.getConsolidatedEventStream();
        }
        return wrapped;
    }

    private static RemotableEventStreamDesc remotable(EventStreamDesc desc) {
        if (desc == null || desc instanceof RemotableEventStreamDesc) return (RemotableEventStreamDesc) desc;
        return new RemotableEventStreamDesc(desc.getArchDBRType(), desc.getPvName(), (short) 0);
    }

    /** The samples of the range: the first one already read, then the rest up to the end of the range. */
    private static final class RangeStream implements EventStream {
        private final RemotableEventStreamDesc desc;
        private Event pending;
        private final Iterator<Event> rest;
        private final Instant end;

        RangeStream(RemotableEventStreamDesc desc, Event first, Iterator<Event> rest, Instant end) {
            this.desc = desc;
            this.pending = first;
            this.rest = first == null ? null : rest;
            this.end = end;
        }

        @Override
        public EventStreamDesc getDescription() {
            return desc;
        }

        @Override
        public Iterator<Event> iterator() {
            return new Iterator<>() {
                @Override
                public boolean hasNext() {
                    if (pending != null) return true;
                    if (rest == null || !rest.hasNext()) return false;
                    Event event = rest.next();
                    if (event.getEventTimeStamp().isAfter(end)) return false;
                    pending = event;
                    return true;
                }

                @Override
                public Event next() {
                    if (!hasNext()) throw new NoSuchElementException();
                    Event event = pending;
                    pending = null;
                    return event;
                }
            };
        }

        @Override
        public void close() {}
    }

    /**
     * The point before the range, the answer of the operator over the range, then its final data, without the events
     * stamped after the end of the range, as for a request of one range.
     */
    private static final class JoinedStream implements EventStream, RemotableOverRaw {
        private final RemotableEventStreamDesc desc;
        private final List<Event> head;
        private final EventStream answer;
        private final EventStream last;
        private final Instant end;

        JoinedStream(RemotableEventStreamDesc desc, List<Event> head, EventStream answer, EventStream last, Instant end) {
            this.desc = desc;
            this.head = head;
            this.answer = answer;
            this.last = last;
            this.end = end;
        }

        @Override
        public RemotableEventStreamDesc getDescription() {
            return desc;
        }

        private Iterator<Event> joined;

        /**
         * The same iterator on each call: a consumer that meets a change of year in the answer asks again and goes
         * on where it stopped.
         */
        @Override
        public Iterator<Event> iterator() {
            if (joined != null) return joined;
            List<Iterator<Event>> parts = new ArrayList<>();
            parts.add(head.iterator());
            parts.add(answer.iterator());
            if (last != null) parts.add(last.iterator());
            Iterator<Iterator<Event>> each = parts.iterator();
            joined = new Iterator<>() {
                private Iterator<Event> current = each.next();
                private Event pending;

                @Override
                public boolean hasNext() {
                    while (pending == null) {
                        while (!current.hasNext()) {
                            if (!each.hasNext()) return false;
                            current = each.next();
                        }
                        Event event = current.next();
                        if (!event.getEventTimeStamp().isAfter(end)) pending = event;
                    }
                    // A change of year is told as the collectors of the operators tell it: the description takes the
                    // year of the event and the consumer, which writes the year in the header of the raw answer, asks
                    // again and goes on with this event.
                    short year = TimeUtils.computeYearForEpochSeconds(pending.getEpochSeconds());
                    if (desc.getYear() != year) {
                        short previous = desc.getYear();
                        desc.setYear(year);
                        throw new ChangeInYearsException(previous, year);
                    }
                    return true;
                }

                @Override
                public Event next() {
                    if (!hasNext()) throw new NoSuchElementException();
                    Event event = pending;
                    pending = null;
                    return event;
                }
            };
            return joined;
        }

        @Override
        public void close() throws IOException {
            answer.close();
            if (last != null) last.close();
        }
    }
}
