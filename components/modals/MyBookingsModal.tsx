

import React, { useMemo } from 'react';
import type { Booking } from '../../types';
import { Modal } from './Modal';
import { TicketIcon } from '../icons/TicketIcon';

interface MyBookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  onViewTicket: (booking: Booking) => void;
  onShowLiveStatus: (booking: Booking) => void;
  onCancelBooking: (booking: Booking) => void;
}

const BookingCard: React.FC<{
    booking: Booking;
    isPast: boolean;
    onViewTicket: () => void;
    onShowLiveStatus: () => void;
    onCancelBooking: () => void;
}> = ({ booking, isPast, onViewTicket, onShowLiveStatus, onCancelBooking }) => {
    const { ticket, transaction } = booking;
    const isCancelled = ticket.status === 'CANCELLED';

    const getStatusChip = () => {
        switch(ticket.status) {
            case 'CNF': return <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full">Confirmed</span>;
            case 'WL': return <span className="text-xs font-semibold px-2 py-1 bg-orange-100 text-orange-800 rounded-full">Waitlisted {ticket.waitlistNumber}</span>;
            case 'CANCELLED': return <span className="text-xs font-semibold px-2 py-1 bg-red-100 text-red-800 rounded-full">Cancelled</span>;
        }
    }
    
    return (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-bold text-slate-800">{ticket.trainName}</h4>
                    <p className="text-xs text-slate-500">PNR: <span className="font-mono">{ticket.pnr}</span></p>
                </div>
                {getStatusChip()}
            </div>
            <div className="text-sm text-slate-600">
                <p>{ticket.from} &rarr; {ticket.to}</p>
                <p>Date: {new Date(ticket.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <p>Passengers: {ticket.passengers.length}</p>
            </div>
            {isCancelled && transaction.refundAmount && (
                 <p className="text-sm text-green-600">Refund of ₹{transaction.refundAmount} processed.</p>
            )}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                <button onClick={onViewTicket} className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-md transition">View Ticket</button>
                <button onClick={onShowLiveStatus} disabled={isPast || isCancelled} className="text-sm bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed">Live Status</button>
                <button onClick={onCancelBooking} disabled={isPast || isCancelled} className="text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed">Cancel</button>
            </div>
        </div>
    );
};

export const MyBookingsModal: React.FC<MyBookingsModalProps> = ({ isOpen, onClose, bookings, onViewTicket, onShowLiveStatus, onCancelBooking }) => {

    const { upcoming, past, cancelled } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize today to the start of the day

        const upcoming: Booking[] = [];
        const past: Booking[] = [];
        const cancelled: Booking[] = [];

        bookings.forEach(booking => {
            if (booking.ticket.status === 'CANCELLED') {
                cancelled.push(booking);
            } else {
                const journeyDate = new Date(booking.ticket.date);
                if (journeyDate >= today) {
                    upcoming.push(booking);
                } else {
                    past.push(booking);
                }
            }
        });

        // Sort by date, most recent first
        const sortByDate = (a: Booking, b: Booking) => new Date(b.ticket.date).getTime() - new Date(a.ticket.date).getTime();
        return {
            upcoming: upcoming.sort(sortByDate),
            past: past.sort(sortByDate),
            cancelled: cancelled.sort(sortByDate),
        };
    }, [bookings]);

    const renderBookingList = (list: Booking[], isPast: boolean) => (
        <div className="space-y-4">
            {list.map(b => 
                <BookingCard 
                    key={b.ticket.pnr} 
                    booking={b} 
                    isPast={isPast}
                    onViewTicket={() => onViewTicket(b)}
                    onShowLiveStatus={() => onShowLiveStatus(b)}
                    onCancelBooking={() => onCancelBooking(b)}
                />
            )}
        </div>
    );
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="My Bookings">
        {bookings.length === 0 ? (
            <div className="text-center text-slate-500 py-8">
                <TicketIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p>You haven't booked any trips yet.</p>
                <p className="text-sm">Your booked tickets will appear here.</p>
            </div>
        ) : (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                {upcoming.length > 0 && (
                    <section>
                        <h3 className="text-lg font-semibold text-blue-700 mb-2 border-b border-slate-200 pb-1">Upcoming Trips</h3>
                        {renderBookingList(upcoming, false)}
                    </section>
                )}
                 {past.length > 0 && (
                    <section>
                        <h3 className="text-lg font-semibold text-blue-700 mb-2 border-b border-slate-200 pb-1">Past Trips</h3>
                        {renderBookingList(past, true)}
                    </section>
                )}
                 {cancelled.length > 0 && (
                    <section>
                        <h3 className="text-lg font-semibold text-blue-700 mb-2 border-b border-slate-200 pb-1">Cancelled Tickets</h3>
                        {renderBookingList(cancelled, true)}
                    </section>
                )}
            </div>
        )}
    </Modal>
  );
};