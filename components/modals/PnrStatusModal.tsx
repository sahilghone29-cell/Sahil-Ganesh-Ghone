

import React, { useState } from 'react';
import type { PnrStatusResult } from '../../types';
import { Modal } from './Modal';

interface PnrStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckPnr: (pnr: string) => void;
  result: PnrStatusResult | null;
}

const ResultDisplay: React.FC<{ result: PnrStatusResult }> = ({ result }) => {
    if (result.status === 'NOT_FOUND') {
        return <p className="text-red-600 text-center mt-4">PNR not found. Please check the number and try again.</p>;
    }

    if (result.status === 'FOUND' && result.ticket) {
        const { ticket, confirmationProbability } = result;
        return (
            <div className="mt-4 space-y-3 pt-4 border-t border-slate-200">
                <div>
                    <h4 className="font-bold text-slate-800">{ticket.trainName} ({ticket.trainNumber})</h4>
                    <p className="text-sm text-slate-500">{ticket.from} to {ticket.to}</p>
                    <p className="text-sm text-slate-500">Date: {new Date(ticket.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <p className="text-sm text-slate-500">Passengers: <span className="font-semibold text-slate-700">{ticket.passengers.length}</span></p>
                    <p className="font-bold text-lg mt-1">
                        Current Status: {
                            ticket.status === 'CNF' ? <span className="text-green-600">Confirmed</span> :
                            ticket.status === 'WL' ? <span className="text-orange-600">Waitlisted (WL{ticket.waitlistNumber})</span> :
                            <span className="text-red-600">Cancelled</span>
                        }
                    </p>
                     {ticket.status === 'WL' && confirmationProbability && (
                        <div className="mt-2">
                            <p className="text-sm text-slate-600">Confirmation Probability: 
                                <span className={`font-bold ${confirmationProbability > 75 ? 'text-green-600' : 'text-yellow-600'}`}> {confirmationProbability}%</span>
                            </p>
                        </div>
                    )}
                    {ticket.status === 'CNF' && (
                        <div className='mt-2 text-sm text-slate-600'>
                            <p>Seats: {ticket.seats.join(', ')}</p>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return null;
}

export const PnrStatusModal: React.FC<PnrStatusModalProps> = ({ isOpen, onClose, onCheckPnr, result }) => {
  const [pnrInput, setPnrInput] = useState('');

  const handleCheck = () => {
    if (pnrInput.trim()) {
      onCheckPnr(pnrInput);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Check PNR Status">
      <div>
        <label htmlFor="pnr-input" className="block text-sm font-medium text-slate-600 mb-1">
          Enter your 10-digit PNR number
        </label>
        <div className="flex gap-2">
          <input
            id="pnr-input"
            type="text"
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
            maxLength={10}
            placeholder="e.g., 4503882912"
            className="flex-grow w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-mono tracking-widest text-slate-900"
          />
          <button
            onClick={handleCheck}
            className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 transition"
          >
            Check
          </button>
        </div>
        {result && <ResultDisplay result={result} />}
      </div>
    </Modal>
  );
};