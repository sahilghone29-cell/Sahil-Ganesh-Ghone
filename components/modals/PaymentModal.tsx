import React, { useState, useEffect } from 'react';
import type { Train, PassengerDetails, SeatAvailability } from '../../types';
import { Modal } from './Modal';
import { CreditCardIcon } from '../icons/CreditCardIcon';
import { WalletIcon } from '../icons/WalletIcon';
import { ClockIcon } from '../icons/ClockIcon';


interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingAttempt: {
    train: Train;
    passengers: PassengerDetails[];
    selectedClass: SeatAvailability;
    insuranceSelected: boolean;
  } | null;
  onPaymentSuccess: (paymentMethod: string) => void;
  onPaymentFailure: (paymentMethod: string) => void;
}

const paymentMethods = [
    { name: 'Credit/Debit Card', displayName: 'Credit/Debit Card', icon: CreditCardIcon },
    { name: 'Desi Rail Wallet', displayName: 'Desi Rail Wallet', icon: WalletIcon },
    { name: 'Google Pay', displayName: 'Google Pay', icon: WalletIcon },
    { name: 'PhonePe', displayName: 'PhonePe', icon: WalletIcon },
    { name: 'Paytm', displayName: 'Paytm', icon: WalletIcon },
    { name: 'Net Banking', displayName: 'Net Banking', icon: CreditCardIcon },
];

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, bookingAttempt, onPaymentSuccess, onPaymentFailure }) => {
    const [selectedMethod, setSelectedMethod] = useState(paymentMethods[0].name);
    const [view, setView] = useState<'selection' | 'otp'>('selection');
    const [otp, setOtp] = useState('');
    const [timeLeft, setTimeLeft] = useState(10 * 60); // 10 minutes
    const [error, setError] = useState('');

    // Reset state when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            setView('selection');
            setOtp('');
            setTimeLeft(10 * 60);
            setError('');
        }
    }, [isOpen]);

    // Timer countdown logic
    useEffect(() => {
        if (!isOpen || view === 'selection') return;

        if (timeLeft <= 0) {
            setError('Payment time expired! This window will close shortly.');
            onPaymentFailure(selectedMethod);
            const timer = setTimeout(() => onClose(), 3000);
            return () => clearTimeout(timer);
        }

        const intervalId = setInterval(() => {
            setTimeLeft(prevTime => prevTime - 1);
        }, 1000);

        return () => clearInterval(intervalId);
    }, [isOpen, view, timeLeft, onClose, onPaymentFailure, selectedMethod]);

    if (!bookingAttempt) {
        return null;
    }
    
    const { train, passengers, selectedClass, insuranceSelected } = bookingAttempt;
    
    const numPassengers = passengers.length;
    const ticketTotal = selectedClass.price * numPassengers;
    const foodTotal = passengers.reduce((total, p) => {
        if (p.foodPreference === 'Veg' && train.foodOptions) {
            return total + train.foodOptions.vegPrice;
        }
        if (p.foodPreference === 'Non-Veg' && train.foodOptions) {
            return total + train.foodOptions.nonVegPrice;
        }
        return total;
    }, 0);

    const insuranceTotal = insuranceSelected && train.insuranceDetails 
        ? train.insuranceDetails.costPerPassenger * numPassengers 
        : 0;

    const finalAmount = ticketTotal + foodTotal + insuranceTotal;
    
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    };

    const handlePayNow = () => {
        setError('');
        if (selectedMethod === 'Net Banking') {
            setView('otp');
        } else {
            onPaymentSuccess(selectedMethod);
        }
    };
    
    const handleConfirmOtp = () => {
        setError('');
        // Simulate OTP check: '123456' is success, anything else is failure
        if (otp === '123456') {
            onPaymentSuccess(selectedMethod);
        } else {
            setError('Incorrect OTP. Payment failed.');
            onPaymentFailure(selectedMethod);
            const timer = setTimeout(() => onClose(), 3000); // Close modal after showing failure
            return () => clearTimeout(timer);
        }
    };

    const renderSelectionView = () => (
        <div className='space-y-4'>
            <div>
                <h4 className='font-bold text-slate-800'>Order Summary</h4>
                <div className="text-sm text-slate-600 border-b border-slate-200 pb-2 mb-2">
                    <div className="flex justify-between">
                        <span>{numPassengers} Ticket(s) for {train.trainName} ({selectedClass?.className})</span>
                        <span>₹{ticketTotal}</span>
                    </div>
                    {foodTotal > 0 && (
                        <div className="flex justify-between">
                            <span>Food Charges</span>
                            <span>₹{foodTotal}</span>
                        </div>
                    )}
                    {insuranceTotal > 0 && (
                         <div className="flex justify-between">
                           <span>Travel Insurance</span>
                           <span>₹{insuranceTotal}</span>
                        </div>
                     )}
                </div>
            </div>
             <div>
                <h4 className='font-bold text-slate-800 mb-2'>Choose Payment Method</h4>
                <div className='space-y-2'>
                    {paymentMethods.map(method => (
                         <div 
                            key={method.name}
                            onClick={() => setSelectedMethod(method.name)}
                            className={`flex items-center p-3 rounded-md border cursor-pointer transition ${selectedMethod === method.name ? 'bg-blue-50 border-blue-500' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}`}
                         >
                            <method.icon className="w-6 h-6 mr-3 text-slate-500" />
                            <span>{method.displayName}</span>
                         </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderOtpView = () => (
        <div className="flex flex-col items-center text-center">
            <h4 className="font-bold text-slate-800 mb-2">Enter OTP</h4>
            <p className="text-sm text-slate-500 mb-4">An OTP has been sent. For this demo, please use <span className="font-mono text-blue-600">123456</span>.</p>
            
            <div className="flex items-center text-lg font-mono tracking-widest mb-4 p-2 bg-slate-100 rounded-md">
                <ClockIcon className="w-5 h-5 mr-2 text-yellow-600"/>
                <span className="text-yellow-600">{formatTime(timeLeft)}</span>
            </div>

            <input 
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                className="w-48 text-center bg-white border border-slate-300 rounded-md py-2 px-4 text-2xl tracking-[.2em] focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900"
            />
             <p className="text-xs text-slate-500 mt-2">Do not close this window.</p>
        </div>
    );

    const renderFooter = () => {
        if (view === 'selection') {
            return (
                <div className="flex justify-between items-center">
                    <div>
                        <span className='text-slate-600'>Total: </span>
                        <span className='font-bold text-xl text-slate-900'>₹{finalAmount}</span>
                    </div>
                    <button
                        onClick={handlePayNow}
                        className="bg-green-600 text-white font-bold py-2 px-6 rounded-md hover:bg-green-500 transition"
                    >
                        Pay Now
                    </button>
                </div>
            )
        }
        return (
             <div className="flex justify-end">
                <button
                    onClick={handleConfirmOtp}
                    disabled={timeLeft <= 0}
                    className="w-full bg-green-600 text-white font-bold py-2 px-6 rounded-md hover:bg-green-500 transition disabled:bg-green-400 disabled:cursor-not-allowed"
                >
                    Confirm Payment
                </button>
            </div>
        )
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Complete Your Payment" footer={renderFooter()}>
           <div>
              {view === 'selection' ? renderSelectionView() : renderOtpView()}
              {error && <p className='text-red-600 text-sm mt-4 text-center bg-red-100 p-2 rounded-md'>{error}</p>}
           </div>
        </Modal>
    );
};