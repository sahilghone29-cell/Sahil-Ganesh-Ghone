import React from 'react';
import type { TransactionDetails } from '../../types';
import { Modal } from './Modal';
import { ReceiptIcon } from '../icons/ReceiptIcon';

interface TransactionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: TransactionDetails[];
}

const getStatusChip = (status: TransactionDetails['status']) => {
    switch(status) {
        case 'SUCCESSFUL': return <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full">Successful</span>;
        case 'FAILED': return <span className="text-xs font-semibold px-2 py-1 bg-red-100 text-red-800 rounded-full">Failed</span>;
        case 'REFUNDED': return <span className="text-xs font-semibold px-2 py-1 bg-sky-100 text-sky-800 rounded-full">Refunded</span>;
    }
}

export const TransactionsModal: React.FC<TransactionsModalProps> = ({ isOpen, onClose, transactions }) => {

    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Transaction History">
            {sortedTransactions.length === 0 ? (
                <div className="text-center text-slate-500 py-8">
                    <ReceiptIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                    <p>No transactions found.</p>
                    <p className="text-sm">Your payment history will appear here.</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    {sortedTransactions.map(tx => (
                        <div key={tx.transactionId} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-slate-800">₹{tx.amount}</p>
                                    <p className="text-xs text-slate-500 font-mono">{tx.transactionId}</p>
                                </div>
                                {getStatusChip(tx.status)}
                            </div>
                            <div className="text-sm text-slate-600 mt-2 pt-2 border-t border-slate-200 grid grid-cols-2 gap-x-2">
                                <p>Date: {tx.timestamp}</p>
                                <p>Method: {tx.paymentMethod}</p>
                                {tx.pnr && tx.pnr !== 'N/A' && <p>PNR: {tx.pnr}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Modal>
    );
};