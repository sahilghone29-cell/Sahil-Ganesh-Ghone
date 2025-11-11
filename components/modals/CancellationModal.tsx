

import React, { useState, useEffect } from 'react';
import type { Booking } from '../../types';
import { Modal } from './Modal';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';
import { XCircleIcon } from '../icons/XCircleIcon';

interface CancellationModalProps {
  isOpen: boolean;
  onClose: () => void;
  step: 'input' | 'confirm' | 'result';
  booking: Booking | null;
  error: string | null;
  onFindPnr: (pnr: string) => void;
  onConfirm: () => void;
  onReset: () => void;
}

const DetailItem: React.FC<{ label: string; value: string | number | undefined }> = ({ label, value }) => (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-semibold text-slate-800">{value}</p>
    </div>
);

export const CancellationModal: React.FC<CancellationModalProps> = ({
  isOpen,
  onClose,
  step,
  booking,
  error,
  onFindPnr,
  onConfirm,
  onReset,
}) => {
  const [pnrInput, setPnrInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPnrInput('');
    }
  }, [isOpen]);

  const handleFindClick = () => {
    if (pnrInput.trim()) {
      onFindPnr(pnrInput);
    }
  };
  
  const renderInputStep = () => (
    <div>
      <label htmlFor="cancel-pnr-input" className="block text-sm font-medium text-slate-600 mb-1">
        Enter your 10-digit PNR to find your ticket
      </label>
      <div className="flex gap-2">
        <input
          id="cancel-pnr-input"
          type="text"
          value={pnrInput}
          onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
          maxLength={10}
          placeholder="e.g., 4503882912"
          className="flex-grow w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-mono tracking-widest text-slate-900"
        />
        <button
          onClick={handleFindClick}
          className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 transition"
        >
          Find
        </button>
      </div>
      {error && <p className="text-red-600 text-center mt-4 text-sm">{error}</p>}
    </div>
  );

  const renderConfirmStep = () => {
    if (!booking) return null;
    const { ticket, transaction } = booking;
    return (
        <div className="space-y-4">
            <h4 className="font-bold text-lg text-center text-slate-800">Confirm Cancellation</h4>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                 <DetailItem label="PNR" value={ticket.pnr} />
                 <DetailItem label="Train" value={`${ticket.trainName} (${ticket.trainNumber})`} />
                 <DetailItem label="Journey" value={`${ticket.from} to ${ticket.to}`} />
                 <DetailItem label="Date" value={new Date(ticket.date).toLocaleDateString('en-IN')} />
                 <DetailItem label="Passengers" value={ticket.passengers.length} />
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-sm text-slate-600">Total Amount Paid: <span className="font-semibold">₹{transaction.amount}</span></p>
                <p className="text-lg font-bold text-green-700">Refund Amount: ₹{transaction.refundAmount}</p>
                <p className="text-xs text-slate-500">(Based on 80% refund policy)</p>
            </div>
        </div>
    )
  };

  const renderResultStep = () => {
    if (!booking) return null;
    return (
        <div className="text-center py-8">
            <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h4 className="font-bold text-xl text-slate-800">Ticket Cancelled Successfully</h4>
            <p className="text-slate-500">Your ticket with PNR <span className="font-mono text-slate-700">{booking.ticket.pnr}</span> has been cancelled.</p>
            <p className="text-slate-600 mt-2">A refund of <span className="font-bold text-green-600">₹{booking.transaction.refundAmount}</span> will be processed shortly.</p>
        </div>
    )
  };

  const renderContent = () => {
    switch(step) {
        case 'input': return renderInputStep();
        case 'confirm': return renderConfirmStep();
        case 'result': return renderResultStep();
        default: return null;
    }
  }

  const renderFooter = () => {
    switch(step) {
        case 'confirm': return (
            <div className="flex justify-between items-center">
                <button onClick={onReset} className="text-slate-600 hover:text-slate-900">Back</button>
                <button onClick={onConfirm} className="bg-red-600 text-white font-bold py-2 px-6 rounded-md hover:bg-red-500 transition flex items-center gap-2">
                    <XCircleIcon className="w-5 h-5"/>
                    Confirm Cancellation
                </button>
            </div>
        );
        case 'result': return (
            <div className="flex justify-end">
                 <button onClick={onClose} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 transition">Done</button>
            </div>
        );
        default: return null;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cancel Ticket" footer={renderFooter()}>
      {renderContent()}
    </Modal>
  );
};