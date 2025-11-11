

import React, { useState, useEffect } from 'react';
import type { Train, PassengerDetails, SearchQuery, SeatAvailability, UserProfile } from '../../types';
import { Modal } from './Modal';
import { UserIcon } from '../icons/UserIcon';
import { AddPassengerIcon } from '../icons/AddPassengerIcon';
import { RemovePassengerIcon } from '../icons/RemovePassengerIcon';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingAttempt: {
    train: Train;
    passengers: PassengerDetails[];
    selectedClass: SeatAvailability;
  } | null;
  onProceed: (details: PassengerDetails[], selectedClass: SeatAvailability, insuranceSelected: boolean) => void;
  currentQuery: SearchQuery | null;
  userProfile: UserProfile | null;
}

const initialPassenger: PassengerDetails = { 
    name: '', age: '', gender: 'Male', phone: '', seatPreference: 'No Preference', foodPreference: 'None'
};

const getSeatPreferencesForClass = (className: string | null): (PassengerDetails['seatPreference'])[] => {
    if (!className) return ['No Preference'];
    
    if (className.toLowerCase().includes('sleeper') || className.toLowerCase().includes('ac')) {
        return ['No Preference', 'Lower', 'Middle', 'Upper', 'Side Upper', 'Side Lower'];
    }
    if (className.toLowerCase().includes('chair')) {
        return ['No Preference', 'Window Seat', 'Aisle Seat'];
    }
    return ['No Preference'];
};

export const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, bookingAttempt, onProceed, currentQuery, userProfile }) => {
    const [passengers, setPassengers] = useState<PassengerDetails[]>([initialPassenger]);
    const [selectedClass, setSelectedClass] = useState<SeatAvailability | null>(null);
    const [insuranceSelected, setInsuranceSelected] = useState<boolean>(false);
    const [error, setError] = useState('');
    const [view, setView] = useState<'form' | 'confirm'>('form');
    
    const train = bookingAttempt?.train;

    useEffect(() => {
        if(isOpen && bookingAttempt) {
            setPassengers([initialPassenger]);
            setSelectedClass(bookingAttempt.selectedClass);
            setInsuranceSelected(false);
            setError('');
            setView('form');
        }
    }, [isOpen, bookingAttempt]);

    if (!train) return null;

    const handleClassChange = (className: string) => {
        const newClass = train.availability.find(c => c.className === className) || null;
        setSelectedClass(newClass);
        // Reset seat preference if it's invalid for the new class
        const validPreferences = getSeatPreferencesForClass(newClass?.className || null);
        setPassengers(passengers.map(p => ({
            ...p,
            seatPreference: validPreferences.includes(p.seatPreference) ? p.seatPreference : 'No Preference'
        })));
    }
    
    const fillFromProfile = () => {
        if (userProfile) {
            const updatedPassengers = [...passengers];
            updatedPassengers[0] = {
                ...updatedPassengers[0],
                name: userProfile.name,
                age: userProfile.age,
                gender: userProfile.gender,
                phone: userProfile.phone,
            };
            setPassengers(updatedPassengers);
        }
    }

    const handlePassengerChange = (index: number, field: keyof PassengerDetails, value: string) => {
        const updatedPassengers = [...passengers];
        updatedPassengers[index] = { ...updatedPassengers[index], [field]: value };
        setPassengers(updatedPassengers);
    };

    const handleAddPassenger = () => {
        if(passengers.length < 6) { // Max 6 passengers
            setPassengers([...passengers, initialPassenger]);
        }
    };

    const handleRemovePassenger = (index: number) => {
        if(passengers.length > 1) {
            const updatedPassengers = passengers.filter((_, i) => i !== index);
            setPassengers(updatedPassengers);
        }
    };


    const handleSubmit = () => {
        setError('');
        if (!selectedClass) {
            setError('Please select a travel class.');
            return;
        }

        if (selectedClass.seats < passengers.length && selectedClass.seats > 0) {
            setError(`Not enough seats available. Only ${selectedClass.seats} seats left in this class.`);
            return;
        }

        for(let i=0; i < passengers.length; i++) {
            const p = passengers[i];
            if (!p.name || !p.age || !p.phone) {
                setError(`All details for Passenger ${i+1} are required.`);
                return;
            }
            if (isNaN(parseInt(p.age)) || parseInt(p.age) <= 0) {
                setError(`Please enter a valid age for Passenger ${i+1}.`);
                return;
            }
            if (!/^\d{10}$/.test(p.phone.replace(/\s/g, ''))) {
                setError(`Please enter a valid 10-digit phone number for Passenger ${i+1}.`);
                return;
            }
        }

        // Tatkal Timing Validation
        if (currentQuery && (currentQuery.quota === 'Tatkal' || currentQuery.quota === 'Premium Tatkal')) {
            const now = new Date();
            const journeyDate = new Date(currentQuery.date + 'T00:00:00');
            const bookingOpenDate = new Date(journeyDate);
            bookingOpenDate.setDate(journeyDate.getDate() - 1);

            if (now.toDateString() !== bookingOpenDate.toDateString()) {
                setError('Tatkal booking is only available one day before the journey date.');
                return;
            }

            const currentHour = now.getHours();
            const isAC = selectedClass.className.includes('AC');
            
            if (isAC && currentHour < 10) {
                setError('Tatkal booking for AC classes opens at 10:00 AM.');
                return;
            }
            
            if (!isAC && currentHour < 11) {
                setError('Tatkal booking for Non-AC classes (like Sleeper) opens at 11:00 AM.');
                return;
            }
        }
        
        setView('confirm');
    }

    const handleConfirmBooking = () => {
        if (selectedClass) {
            onProceed(passengers, selectedClass, insuranceSelected);
        }
    }

    const renderFormView = () => (
        <div className='space-y-6 max-h-[70vh] overflow-y-auto pr-2'>
            <div>
                <h4 className='font-bold text-slate-800'>Journey Details</h4>
                <p className='text-sm text-slate-500'>{train.departureStation} to {train.arrivalStation}</p>
                 {currentQuery && <p className='text-sm text-slate-500'>Quota: {currentQuery.quota}</p>}
            </div>

            {/* Class Selection */}
            <div>
                 <h4 className='font-bold text-slate-800 mb-2'>Travel Class</h4>
                 <select id="class" value={selectedClass?.className || ''} onChange={e => handleClassChange(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900">
                    <option value="" disabled>Select a class</option>
                    {train.availability.map(c => <option key={c.className} value={c.className}>{c.className} ({c.seats > 0 ? `${c.seats} Available` : 'Waitlisted'})</option>)}
                </select>
            </div>

            {/* Passenger Details */}
            <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <h4 className='font-bold text-slate-800'>Passenger Details ({passengers.length})</h4>
                    <button 
                        onClick={fillFromProfile}
                        disabled={!userProfile}
                        title="Fill details for Passenger 1 from your profile"
                        className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 px-2 py-1 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <UserIcon className="w-3 h-3"/>
                        Fill from Profile
                    </button>
                </div>
                {passengers.map((passenger, index) => (
                    <div key={index} className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4 relative">
                        <div className="flex justify-between items-center">
                             <p className="font-semibold text-blue-700">Passenger {index + 1}</p>
                             {passengers.length > 1 && (
                                <button onClick={() => handleRemovePassenger(index)} className="text-red-500 hover:text-red-700">
                                    <RemovePassengerIcon className="w-5 h-5" />
                                </button>
                             )}
                        </div>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                            <div>
                                <label htmlFor={`name-${index}`} className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
                                <input id={`name-${index}`} type="text" value={passenger.name} onChange={e => handlePassengerChange(index, 'name', e.target.value)} className="w-full bg-white border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor={`age-${index}`} className="block text-sm font-medium text-slate-600 mb-1">Age</label>
                                <input id={`age-${index}`} type="number" value={passenger.age} onChange={e => handlePassengerChange(index, 'age', e.target.value)} className="w-full bg-white border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                            </div>
                            <div>
                                <label htmlFor={`gender-${index}`} className="block text-sm font-medium text-slate-600 mb-1">Gender</label>
                                <select id={`gender-${index}`} value={passenger.gender} onChange={e => handlePassengerChange(index, 'gender', e.target.value)} className="w-full bg-white border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900">
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor={`phone-${index}`} className="block text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                                <input id={`phone-${index}`} type="tel" value={passenger.phone} onChange={e => handlePassengerChange(index, 'phone', e.target.value)} className="w-full bg-white border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900" />
                            </div>
                            <div className="md:col-span-2">
                                <label htmlFor={`seat-preference-${index}`} className="block text-sm font-medium text-slate-600 mb-1">Seat Preference</label>
                                <select 
                                    id={`seat-preference-${index}`}
                                    value={passenger.seatPreference} 
                                    onChange={e => handlePassengerChange(index, 'seatPreference', e.target.value)} 
                                    disabled={!selectedClass}
                                    className="w-full bg-white border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-50 disabled:cursor-not-allowed text-slate-900"
                                >
                                    {getSeatPreferencesForClass(selectedClass?.className || null).map(pref => (
                                        <option key={pref} value={pref}>{pref}</option>
                                    ))}
                                </select>
                            </div>
                             {train.foodOnTrain && train.foodOptions && (
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Food Preference</label>
                                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                                        <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                                            <input type="radio" name={`food-${index}`} value="None" checked={passenger.foodPreference === 'None'} onChange={e => handlePassengerChange(index, 'foodPreference', e.target.value as any)} className="form-radio bg-slate-100 border-slate-300 text-blue-600 focus:ring-blue-500" />
                                            <span>None</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                                            <input type="radio" name={`food-${index}`} value="Veg" checked={passenger.foodPreference === 'Veg'} onChange={e => handlePassengerChange(index, 'foodPreference', e.target.value as any)} className="form-radio bg-slate-100 border-slate-300 text-blue-600 focus:ring-blue-500" />
                                            <span>Veg (₹{train.foodOptions.vegPrice})</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                                            <input type="radio" name={`food-${index}`} value="Non-Veg" checked={passenger.foodPreference === 'Non-Veg'} onChange={e => handlePassengerChange(index, 'foodPreference', e.target.value as any)} className="form-radio bg-slate-100 border-slate-300 text-blue-600 focus:ring-blue-500" />
                                            <span>Non-Veg (₹{train.foodOptions.nonVegPrice})</span>
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {passengers.length < 6 && (
                    <button onClick={handleAddPassenger} className="w-full flex items-center justify-center gap-2 text-sm text-blue-600 border-2 border-dashed border-slate-300 hover:border-blue-500 hover:text-blue-700 rounded-lg py-2 transition">
                       <AddPassengerIcon className="w-5 h-5" />
                        Add Another Passenger
                    </button>
                )}
            </div>

            {/* Travel Insurance */}
            {train.insuranceDetails && (
                <div className="pt-4 border-t border-slate-200">
                     <h4 className='font-bold text-slate-800 mb-2'>Travel Insurance</h4>
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <div className="flex items-start">
                            <input
                                id="insurance"
                                type="checkbox"
                                checked={insuranceSelected}
                                onChange={e => setInsuranceSelected(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-1"
                            />
                            <div className="ml-3 text-sm">
                                <label htmlFor="insurance" className="font-medium text-slate-700">
                                    Yes, secure my trip with {train.insuranceDetails.provider} for just ₹{train.insuranceDetails.costPerPassenger}/passenger.
                                </label>
                                <ul className="list-disc list-inside text-slate-500 mt-1 text-xs">
                                    {train.insuranceDetails.coverage.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                        </div>
                     </div>
                </div>
            )}


            {error && <p className='text-red-600 text-sm mt-2 text-center bg-red-100 p-2 rounded-md'>{error}</p>}
        </div>
    );

    const renderConfirmView = () => {
        if (!selectedClass) return null;

        const ticketTotal = selectedClass.price * passengers.length;
        const foodTotal = passengers.reduce((total, p) => {
            if (p.foodPreference === 'Veg' && train.foodOptions) return total + train.foodOptions.vegPrice;
            if (p.foodPreference === 'Non-Veg' && train.foodOptions) return total + train.foodOptions.nonVegPrice;
            return total;
        }, 0);
        const insuranceTotal = insuranceSelected && train.insuranceDetails
            ? train.insuranceDetails.costPerPassenger * passengers.length
            : 0;

        const finalAmount = ticketTotal + foodTotal + insuranceTotal;

        return (
            <div className="space-y-4">
                <h4 className='font-bold text-slate-800 text-center text-lg'>Confirm Your Booking</h4>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2 text-sm">
                    <p><span className="text-slate-500">Train:</span> <span className="font-semibold text-slate-700">{train.trainName} ({train.trainNumber})</span></p>
                    <p><span className="text-slate-500">Date:</span> <span className="font-semibold text-slate-700">{currentQuery?.date}</span></p>
                    <p><span className="text-slate-500">Passengers:</span> <span className="font-semibold text-slate-700">{passengers.length}</span></p>
                    <p><span className="text-slate-500">Class:</span> <span className="font-semibold text-slate-700">{selectedClass.className}</span></p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-1">
                     <div className="flex justify-between text-slate-600">
                        <span>Ticket Fare ({passengers.length} x ₹{selectedClass.price})</span>
                        <span>₹{ticketTotal}</span>
                     </div>
                     {foodTotal > 0 && (
                        <div className="flex justify-between text-slate-600">
                           <span>Food Charges</span>
                           <span>₹{foodTotal}</span>
                        </div>
                     )}
                     {insuranceTotal > 0 && (
                         <div className="flex justify-between text-slate-600">
                           <span>Travel Insurance</span>
                           <span>₹{insuranceTotal}</span>
                        </div>
                     )}
                     <div className="flex justify-between font-bold text-lg text-slate-800 pt-2 border-t border-slate-200">
                        <span>Total Amount</span>
                        <span>₹{finalAmount}</span>
                     </div>
                </div>
            </div>
        );
    }
    
    const renderFooter = () => {
        if (view === 'form') {
            return (
                <div className="flex justify-end">
                    <button
                        onClick={handleSubmit}
                        className="w-full md:w-auto bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition"
                    >
                        Proceed
                    </button>
                </div>
            );
        }
        if (view === 'confirm') {
            return (
                <div className="flex justify-between items-center">
                    <button onClick={() => setView('form')} className="text-slate-600 hover:text-slate-900 font-semibold">
                        Go Back
                    </button>
                    <button
                        onClick={handleConfirmBooking}
                        className="bg-green-600 text-white font-bold py-2 px-6 rounded-md hover:bg-green-500 transition"
                    >
                        Confirm Booking
                    </button>
                </div>
            );
        }
    };
    
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Booking for ${train.trainName}`} footer={renderFooter()}>
        {view === 'form' ? renderFormView() : renderConfirmView()}
    </Modal>
  );
};