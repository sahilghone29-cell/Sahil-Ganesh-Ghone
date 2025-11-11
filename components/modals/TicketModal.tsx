

import React, { useRef } from 'react';
import type { TicketDetails, TransactionDetails } from '../../types';
import { Modal } from './Modal';
import { DownloadIcon } from '../icons/DownloadIcon';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: TicketDetails | null;
  transaction: TransactionDetails | null;
}

const DetailItem: React.FC<{ label: string; value: string | number | undefined }> = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-500">{label}</p>
    <p className="font-semibold text-slate-800">{value}</p>
  </div>
);

export const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, ticket, transaction }) => {
  const ticketRef = useRef<HTMLDivElement>(null);

  if (!ticket || !transaction) return null;

  const qrData = JSON.stringify({
    pnr: ticket.pnr,
    train: ticket.trainNumber,
    date: ticket.date,
    from: ticket.from,
    to: ticket.to,
  });
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}&bgcolor=ffffff&color=000000&qzone=1`;

  const handleDownloadPdf = () => {
    const input = ticketRef.current;
    if (input) {
      html2canvas(input, { 
        useCORS: true, 
        scale: 2,
        backgroundColor: '#ffffff'
      }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 10;
        
        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
        pdf.save(`DesiRail-Ticket-${ticket.pnr}.pdf`);
      });
    }
  };


  const renderFooter = () => (
    <div className="flex justify-between items-center w-full">
        <button onClick={handleDownloadPdf} className="flex items-center gap-2 w-auto bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-md hover:bg-slate-300 transition">
            <DownloadIcon className="w-5 h-5" />
            Download PDF
        </button>
        <button onClick={onClose} className="w-auto bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 transition">
            Done
        </button>
    </div>
  );
    
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Booking Confirmed" footer={renderFooter()}>
      <div ref={ticketRef} className="bg-white p-6 space-y-6">
        <div className="flex justify-between items-start p-4 bg-green-50 border border-green-200 rounded-lg">
            <div>
              <h3 className="text-lg font-bold text-green-800">Your ticket is confirmed!</h3>
              <p className="text-sm text-slate-600">PNR: <span className="font-mono tracking-widest text-slate-900">{ticket.pnr}</span></p>
            </div>
            <img src={qrCodeUrl} alt="Ticket QR Code" className="w-24 h-24 rounded-md border border-slate-300" />
        </div>
        
        {/* Journey Details */}
        <div className="border border-slate-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
                 <h4 className="font-bold text-lg text-blue-700">{ticket.trainName}</h4>
                 <p className="text-sm text-slate-500">{ticket.trainNumber}</p>
            </div>
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-xl font-bold">{ticket.departureTime}</p>
                    <p className="text-slate-500">{ticket.from}</p>
                </div>
                 <div className="text-slate-400 text-sm">--&gt;</div>
                 <div>
                    <p className="text-xl font-bold text-right">{ticket.arrivalTime}</p>
                    <p className="text-slate-500 text-right">{ticket.to}</p>
                </div>
            </div>
             <p className="text-center text-sm text-slate-500 mt-2">Date of Journey: {new Date(ticket.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>

        {/* Passenger & Seat Details */}
        <div>
            <h4 className="font-bold text-slate-800 mb-2">Passenger Details ({ticket.passengers.length})</h4>
            <div className="space-y-3">
                {ticket.passengers.map((passenger, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 border border-slate-200 rounded-lg p-4">
                        <div className="md:col-span-3">
                            <DetailItem label={`Passenger ${index + 1}`} value={passenger.name} />
                            <div className="flex gap-4">
                                <DetailItem label="Age" value={passenger.age} />
                                <DetailItem label="Gender" value={passenger.gender} />
                            </div>
                        </div>
                        <div className="md:col-span-2">
                             <DetailItem label="Status" value={ticket.status} />
                             <DetailItem label="Coach" value={ticket.coach} />
                             <DetailItem label="Seat" value={ticket.seats[index]} />
                             {passenger.foodPreference && passenger.foodPreference !== 'None' && (
                                <DetailItem label="Food Choice" value={passenger.foodPreference} />
                             )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
        

        {/* TC and Transaction */}
        <div className="border border-slate-200 rounded-lg p-4">
            <h4 className="font-bold text-slate-800 mb-2">Additional Info</h4>
            <div className='grid grid-cols-2 gap-4'>
                <DetailItem label="Train Conductor" value={ticket.tcName} />
                <DetailItem label="Amount Paid" value={`₹${transaction.amount}`} />
                <DetailItem label="Quota" value={ticket.quota} />
                <DetailItem label="Payment Method" value={transaction.paymentMethod} />
                <DetailItem label="Travel Insurance" value={ticket.insurancePurchased ? `Yes (+₹${transaction.insuranceCost || 0})` : 'No'} />
                <DetailItem label="Transaction ID" value={transaction.transactionId} />
            </div>
        </div>

        <p className="text-center text-xs text-slate-500 pt-4 border-t border-slate-200">Have a safe and pleasant journey with Desi Rail!</p>

      </div>
    </Modal>
  );
};