package org.epics.archiverappliance.retrieval;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.Callable;
import java.util.function.Consumer;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.EventStream;
import org.epics.archiverappliance.EventStreamDesc;

/**
 * The raw samples of every source of a PV, merged in time order. A source is the list of streams that one unit of
 * retrieval gives, in time order; the streams of a source are opened one after the other, the sources side by
 * side. An event whose time is not after the time of the event returned before it is left out, so that a sample
 * that two sources hold is returned once.
 */
public class MergedSourcesEventStream implements EventStream {
    private static final Logger logger = LogManager.getLogger(MergedSourcesEventStream.class.getName());

    private final List<Cursor> cursors = new ArrayList<>();
    private final Consumer<EventStreamDesc> onOpen;
    private EventStreamDesc description;
    private boolean started;

    /**
     * @param sources the streams of each source, each list in time order
     * @param onOpen called with the description of each stream as it is opened, before its events are read
     */
    public MergedSourcesEventStream(List<List<Callable<EventStream>>> sources, Consumer<EventStreamDesc> onOpen) {
        this.onOpen = onOpen;
        for (List<Callable<EventStream>> source : sources) {
            if (source != null && !source.isEmpty()) cursors.add(new Cursor(source.iterator()));
        }
    }

    /** The streams of one source, read one after the other. */
    private final class Cursor {
        private final Iterator<Callable<EventStream>> callables;
        private EventStream current;
        private Iterator<Event> events;
        Event next;

        Cursor(Iterator<Callable<EventStream>> callables) {
            this.callables = callables;
        }

        /** Moves to the next event of this source, opening its next stream when one ends; null at the end. */
        void advance() {
            while (events == null || !events.hasNext()) {
                closeCurrent();
                if (!callables.hasNext()) {
                    next = null;
                    return;
                }
                try {
                    current = callables.next().call();
                } catch (Exception ex) {
                    logger.error("Skipping a stream that could not be opened", ex);
                    current = null;
                }
                if (current == null) continue;
                if (current.getDescription() != null) {
                    if (description == null) description = current.getDescription();
                    if (onOpen != null) onOpen.accept(current.getDescription());
                }
                events = current.iterator();
            }
            next = events.next().makeClone();
        }

        void closeCurrent() {
            if (current == null) return;
            try {
                current.close();
            } catch (IOException ex) {
                logger.error("Exception closing a stream", ex);
            }
            current = null;
            events = null;
        }
    }

    private void start() {
        if (started) return;
        started = true;
        for (Cursor cursor : cursors) cursor.advance();
    }

    /** The description of the first stream opened; null before the first event is asked for or without data. */
    @Override
    public EventStreamDesc getDescription() {
        start();
        return description;
    }

    @Override
    public Iterator<Event> iterator() {
        start();
        return new Iterator<>() {
            private Instant last;

            /** Leaves out, in every source, the events that are not after the last one returned. */
            private void skipReturned() {
                if (last == null) return;
                for (Cursor cursor : cursors) {
                    while (cursor.next != null && !cursor.next.getEventTimeStamp().isAfter(last)) cursor.advance();
                }
            }

            @Override
            public boolean hasNext() {
                skipReturned();
                for (Cursor cursor : cursors) if (cursor.next != null) return true;
                return false;
            }

            @Override
            public Event next() {
                skipReturned();
                Cursor earliest = null;
                for (Cursor cursor : cursors) {
                    if (cursor.next == null) continue;
                    if (earliest == null || cursor.next.getEventTimeStamp().isBefore(earliest.next.getEventTimeStamp())) {
                        earliest = cursor;
                    }
                }
                if (earliest == null) throw new NoSuchElementException();
                Event event = earliest.next;
                last = event.getEventTimeStamp();
                earliest.advance();
                return event;
            }
        };
    }

    @Override
    public void close() {
        for (Cursor cursor : cursors) cursor.closeCurrent();
    }
}
