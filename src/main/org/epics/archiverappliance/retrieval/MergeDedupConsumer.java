/*******************************************************************************
 * Copyright (c) 2011 The Board of Trustees of the Leland Stanford Junior University
 * as Operator of the SLAC National Accelerator Laboratory.
 * Copyright (c) 2011 Brookhaven National Laboratory.
 * EPICS archiver appliance is distributed subject to a Software License Agreement found
 * in file LICENSE that is included with this distribution.
 *******************************************************************************/
package org.epics.archiverappliance.retrieval;


import com.google.protobuf.InvalidProtocolBufferException;
import edu.stanford.slac.archiverappliance.PB.data.PBParseException;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.EventStream;
import org.epics.archiverappliance.EventStreamDesc;
import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.retrieval.mimeresponses.ExceptionCommunicator;
import org.epics.archiverappliance.retrieval.mimeresponses.MimeResponse;

import java.io.OutputStream;
import java.time.Instant;

/**
 * Implementation of the Merge/Dedup algorithm for combining EventStreams into one EventStream.
 * @author mshankar
 *
 */
class MergeDedupConsumer implements EventStreamConsumer, AutoCloseable {
	private static Logger logger = LogManager.getLogger(MergeDedupConsumer.class.getName());
    private Instant startTimeStamp;
    private Instant endTimeStamp;
	int totalEvents = 0;
	int skippedEvents = 0;
	int comparedEvents = 0;
	OutputStream os = null;
    private Instant timestampOfLastEvent;
	boolean amIDeduping = false;
	boolean haveIpushedTheFirstEvent = false;
	Event firstEvent = null;
	MimeResponse mimeresponse = null;
	String pvName = null;

	int totalEventsForAllPVs = 0;
	int skippedEventsForAllPVs = 0;
	int comparedEventsForAllPVs = 0;
	
	
	MergeDedupConsumer(MimeResponse mimeresponse, OutputStream os) {
		this.os = new java.io.FilterOutputStream(os) {
            @Override public void write(int value) throws java.io.IOException {
                RetrievalMemoryProtection.checkCancellationNow();
                out.write(value);
                RetrievalMemoryProtection.checkCancellationNow();
            }
            @Override public void write(byte[] bytes, int offset, int length) throws java.io.IOException {
                RetrievalMemoryProtection.checkCancellationNow();
                out.write(bytes, offset, length);
                RetrievalMemoryProtection.checkCancellationNow();
            }
            @Override public void flush() throws java.io.IOException {
                RetrievalMemoryProtection.checkCancellationNow();
                out.flush();
                RetrievalMemoryProtection.checkCancellationNow();
            }
            @Override public void close() throws java.io.IOException {
                flush();
                out.close();
            }
        };
		this.mimeresponse = mimeresponse;
		this.mimeresponse.setOutputStream(this.os);
	}
	
	
	@Override
	public void consumeEventStream(EventStream strm) throws Exception {
		// This while true looks scary but 99.99% of the time we should hit the return and get out with one execution of the loop
		// In cases where the data spans year boundaries, we continue with the same stream.
		while(true) {
			try {
				mimeresponse.swicthingToStream(strm);
				consumeEventStreamAndOutputToMimeResponse(strm);
				return;
			} catch(ChangeInYearsException ex) {
				if(logger.isDebugEnabled()) logger.debug("Got a change in years exception. Inserting a fake swicthingToStream with the same stream. Previous=" + ex.getPreviousYear() + " and current=" + ex.getCurrentYear());
			}
		}
	}
	
	/**
	 * Make sure we push any remaining events that are still pending in the consumer.
	 * We do this when we close/switch to a new PV.
	 */
	private void pushRemainingEvents() {
		if(!haveIpushedTheFirstEvent && firstEvent != null) {
			try {
				logger.debug("Pushing the first event as part of the close as it has not been sent yet.");
				mimeresponse.consumeEvent(firstEvent);
				totalEvents++;
				haveIpushedTheFirstEvent = true;
			} catch(Exception ex) {
				logger.error("Unable to even push the first event thru for pv " + pvName, ex);
			}
		}
	}
	
	@Override
	public void close() {
		if (aborted || RetrievalMemoryProtection.currentFailed()) return;
		RetrievalMemoryProtection.checkCurrentNow();
		pushRemainingEvents();
		logNumbersAndCollectTotal();
		mimeresponse.close();
		try { 
			os.flush();
		} catch(Throwable t) { 
			logger.debug("Exception flushing response", t);
		}
		
		try { 
			os.close();
		} catch(Throwable t) { 
			logger.debug("Exception closing response", t);
		}
	}

    private boolean aborted;

    /** Leave an incomplete response to the servlet container without writing its normal footer. */
    public void abort() { aborted = true; }

    /**
     * Keeps every event of the PV that is being processed, also those before the start of the request: the answer
     * of an operator, which {@link OperatorAnswer} computes, already holds the point before the range it needs.
     * Call it after {@link #processingPV}.
     */
    public void keepEventsBeforeStart() {
        this.startTimeStamp = Instant.MIN;
    }

    public void processingPV(BasicContext retrievalContext, String PV, Instant start, Instant end, EventStreamDesc streamDesc) {
		pushRemainingEvents();
		logNumbersAndCollectTotal();
		this.startTimeStamp = start;
        this.endTimeStamp = end;
		mimeresponse.processingPV(retrievalContext, PV, start, end, streamDesc);
		pvName = PV;
		resetForNextPV();
	}
	
	private void consumeEventStreamAndOutputToMimeResponse(EventStream strm) throws Exception {
		try {
			int eventsInCurrentStream = 0;
			for(Event e : strm) {
				RetrievalMemoryProtection.checkCurrent();
				try {
					eventsInCurrentStream++;

                    if (endTimeStamp != null && e.getEventTimeStamp().isAfter(endTimeStamp)) {
                        skippedEvents++;
                        continue;
                    }
					
					if(!haveIpushedTheFirstEvent && firstEvent == null) {
						logger.debug("Making a copy of the first event " + TimeUtils.convertToHumanReadableString(e.getEventTimeStamp()));
						firstEvent = e.makeClone();
						continue;
					}
					
					if(!haveIpushedTheFirstEvent) {
                        if (e.getEventTimeStamp().isBefore(this.startTimeStamp) || e.getEventTimeStamp().equals(this.startTimeStamp)) {
							logger.debug("Making a copy of another event " + TimeUtils.convertToHumanReadableString(e.getEventTimeStamp()));
							firstEvent = e.makeClone();
							continue;
						} else { 
							haveIpushedTheFirstEvent = true;
							logger.debug("Consuming first and current events " + TimeUtils.convertToHumanReadableString(e.getEventTimeStamp()));
							mimeresponse.consumeEvent(firstEvent);
							timestampOfLastEvent = firstEvent.getEventTimeStamp();
							totalEvents++;
                            if (!e.getEventTimeStamp().isAfter(timestampOfLastEvent)) {
								logger.debug("After sending first event, current event is not after the first event. Skipping " + TimeUtils.convertToHumanReadableString(e.getEventTimeStamp()));
								skippedEvents++;
								continue;
							} else { 
								mimeresponse.consumeEvent(e);
								totalEvents++;
								timestampOfLastEvent = e.getEventTimeStamp();
								continue;
							}
						}
					}
					
					if(amIDeduping) {
						comparedEvents++;
                        if (!e.getEventTimeStamp().isAfter(timestampOfLastEvent)) {
							skippedEvents++;
							continue;
						} else {
							amIDeduping = false;
							mimeresponse.consumeEvent(e);
							timestampOfLastEvent = e.getEventTimeStamp();
							totalEvents++;
						}
					} else {
						mimeresponse.consumeEvent(e);
						timestampOfLastEvent = e.getEventTimeStamp();
						totalEvents++;
					}
				} catch(InvalidProtocolBufferException|PBParseException ex) { 
					logger.warn(ex.getMessage(), ex);
					if(this.mimeresponse instanceof ExceptionCommunicator) { 
						((ExceptionCommunicator)this.mimeresponse).comminucateException(ex);
					}
					skippedEvents++;
				}
			}
			
			if(eventsInCurrentStream == 0) {
				logger.debug("The stream from " + ((strm.getDescription() != null ) ? strm.getDescription().getSource() : "Unknown") + " was an empty stream.");
			}

			// We start deduping at the boundaries of event streams. 
			// This does not apply until we have pushed the first event out..
			if(haveIpushedTheFirstEvent) startDeduping();
		} catch(InvalidProtocolBufferException|PBParseException ex) {
			logger.warn(ex.getMessage(), ex);
			if(this.mimeresponse instanceof ExceptionCommunicator) { 
				((ExceptionCommunicator)this.mimeresponse).comminucateException(ex);
			}
			skippedEvents++;
		}
	}

	
	private void startDeduping() {
		amIDeduping = true;
	}
	
	public void resetForNextPV() {
		totalEvents = 0;
		skippedEvents = 0;
		comparedEvents = 0;
        timestampOfLastEvent = Instant.ofEpochMilli(Long.MIN_VALUE);
		amIDeduping = false;
		firstEvent = null;
		haveIpushedTheFirstEvent = false;
	}
	
	public void logNumbersAndCollectTotal() {
		if(pvName != null) {
			logger.debug("Found a total of " + totalEvents
					+ " skipping " + skippedEvents + " events"
					+ " deduping involved " + comparedEvents + " compares for PV "
					+ pvName);
		}
		totalEventsForAllPVs += totalEvents;
		skippedEventsForAllPVs += skippedEvents;
		comparedEventsForAllPVs += comparedEvents;
	}	
}
