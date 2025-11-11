

import React, { useState } from 'react';
import type { Train, SeatAvailability, Stop } from '../types';
import { ClockIcon } from './icons/ClockIcon';
import { InfoIcon } from './icons/InfoIcon';
import { BoltIcon } from './icons/BoltIcon';
import { WomanIcon } from './icons/WomanIcon';
import { FoodIcon } from './icons/FoodIcon';
import { Tag } from './Tag';
import { UserIcon } from './icons/UserIcon';


interface TrainCardProps {
  train: Train;
  onBookNow: (selectedClass: SeatAvailability) => void;
  onShowLiveStatus: () => void;
}

const RouteInfo: React.FC<{ stops: Stop[] }> = ({ stops }) => (
    <div className="mt-4 pt-4 border-t border-slate-200">
        <h4 className="font-semibold text-slate-700 mb-2">Route</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto">
            {stops.map((stop, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 text-sm">
                    <div className="col-span-2 text-slate-700 truncate font-medium">{index + 1}. {stop.stationName} ({stop.stationCode})</div>
                    <div className="text-right text-slate-500">{stop.arrivalTime}</div>
                    <div className="text-right text-slate-500">{stop.departureTime}</div>
                </div>
            ))}
        </div>
    </div>
);

const CoachPositionInfo: React.FC<{ composition: string[] }> = ({ composition }) => (
    <div className="mt-4 pt-4 border-t border-slate-200">
        <h4 className="font-semibold text-slate-700 mb-3">Coach Position</h4>
        <div className="flex overflow-x-auto pb-2 -mb-2 gap-1 text-xs">
            {composition.map((coach, index) => (
                <div key={index} className={`flex-shrink-0 w-12 h-16 rounded border flex flex-col items-center justify-center p-1 text-white ${
                    coach.includes('Engine') ? 'bg-slate-600 border-slate-500' :
                    coach.includes('SLR') || coach.includes('Guard') ? 'bg-red-600 border-red-500' :
                    coach.startsWith('S') ? 'bg-blue-600 border-blue-500' :
                    coach.startsWith('B') || coach.startsWith('M') ? 'bg-sky-600 border-sky-500' :
                    coach.startsWith('A') || coach.startsWith('H') ? 'bg-indigo-600 border-indigo-500' :
                    'bg-gray-600 border-gray-500'
                }`}>
                    <span className="font-bold">{coach}</span>
                </div>
            ))}
        </div>
    </div>
);


const StatusIndicator: React.FC<{ train: Train }> = ({ train }) => {
    if (train.status === 'Delayed') {
        return (
            <span className="text-xs font-semibold px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full ml-3 animate-pulse">
                Delayed {train.delayMinutes ? `by ${train.delayMinutes}m` : ''}
            </span>
        );
    }
    if (train.status === 'Rescheduled') {
        return (
            <span className="text-xs font-semibold px-2 py-0.5 bg-orange-100 text-orange-800 rounded-full ml-3">
                Rescheduled
            </span>
        );
    }
     if (train.status === 'Cancelled') {
        return (
            <span className="text-xs font-semibold px-2 py-0.5 bg-red-100 text-red-800 rounded-full ml-3">
                Cancelled
            </span>
        );
    }
    return null;
};

const RunningDays: React.FC<{ days: string[] }> = ({ days }) => {
    if (!days || days.length === 0) return null;

    if (days.includes('Daily')) {
        return (
            <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">
                Runs Daily
            </span>
        );
    }

    const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayInitialMap: { [key: string]: string } = { 'Mon': 'M', 'Tue': 'T', 'Wed': 'W', 'Thu': 'T', 'Fri': 'F', 'Sat': 'S', 'Sun': 'S' };

    return (
        <div className="flex items-center gap-1">
            <span className="text-xs text-slate-500 font-medium mr-1">Runs on:</span>
            {allDays.map(day => {
                const isActive = days.some(d => d.toLowerCase().startsWith(day.toLowerCase().substring(0, 3)));
                return (
                    <span 
                        key={day} 
                        title={day}
                        className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                            isActive 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-slate-200 text-slate-400'
                        }`}
                    >
                        {dayInitialMap[day]}
                    </span>
                );
            })}
        </div>
    );
};


export const TrainCard: React.FC<TrainCardProps> = ({ train, onBookNow, onShowLiveStatus }) => {
  const [showFare, setShowFare] = useState(false);
  const [showStops, setShowStops] = useState(false);
  const [showCoachPosition, setShowCoachPosition] = useState(false);
  const [selectedClass, setSelectedClass] = useState<SeatAvailability | null>(train.availability.length > 0 ? train.availability[0] : null);

  const handleClassChange = (className: string) => {
    const newClass = train.availability.find(c => c.className === className) || null;
    setSelectedClass(newClass);
  };
  
  const handleBookNow = () => {
    if (selectedClass) {
      onBookNow(selectedClass);
    }
  };

  const fareToShow = selectedClass ? selectedClass.fareBreakdown : train.fareBreakdown;
  const priceToShow = selectedClass ? selectedClass.price : train.price;

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-slate-300">
      <div className="p-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <div className="flex items-center">
                <h3 className="text-lg font-bold text-blue-700">{train.trainName} ({train.trainNumber})</h3>
                <StatusIndicator train={train} />
            </div>
            <p className="text-sm text-slate-500">{train.trainType}</p>
             <div className="mt-2">
                <RunningDays days={train.runningDays} />
            </div>
          </div>
          <div className="mt-3 md:mt-0 flex flex-wrap gap-2">
            {train.foodOnTrain && <Tag Icon={FoodIcon} text="Food"/>}
            {train.ladiesQuotaAvailable && <Tag Icon={WomanIcon} text="Ladies"/>}
            {train.seniorCitizenQuotaAvailable && <Tag Icon={UserIcon} text="Senior"/>}
            {train.tatkalAvailable && <Tag Icon={BoltIcon} text="Tatkal"/>}
            {train.premiumTatkalAvailable && <Tag Icon={BoltIcon} text="Premium Tatkal" color="text-yellow-800"/>}
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-5 items-center gap-4 text-slate-800">
          <div className="flex flex-col text-left col-span-2">
            <span className="text-xl font-semibold">{train.departureTime}</span>
            <span className="text-sm text-slate-500 font-medium">{train.departureStation} ({train.departureStationCode})</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center text-slate-500 text-sm">
                <ClockIcon className="w-4 h-4 mr-1" />
                <span>{train.duration}</span>
            </div>
            <div className="w-full h-px bg-slate-200 my-1"></div>
          </div>
          
          <div className="flex flex-col text-left md:text-right col-span-2">
            <span className="text-xl font-semibold">{train.arrivalTime}</span>
            <span className="text-sm text-slate-500 font-medium">{train.arrivalStation} ({train.arrivalStationCode})</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor={`class-select-${train.trainNumber}`} className="block text-xs font-medium text-slate-500 mb-1">Select Class & Check Availability</label>
                <select 
                    id={`class-select-${train.trainNumber}`} 
                    value={selectedClass?.className || ''}
                    onChange={(e) => handleClassChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                >
                    {train.availability.map(avail => (
                        <option key={avail.className} value={avail.className}>
                            {avail.className} - {avail.seats > 0 
                                ? `Available ${avail.seats}` 
                                : `WL${avail.seats * -1} (Chance: ${avail.confirmationChance || 'N/A'}%)`
                            }
                        </option>
                    ))}
                </select>
            </div>
            <div className='relative self-end'>
                <div className='flex items-center gap-2 justify-end'>
                    <span className="text-xl font-bold text-slate-800">₹{priceToShow}</span>
                    <button onClick={() => setShowFare(!showFare)} className="text-slate-400 hover:text-blue-600">
                        <InfoIcon className="w-5 h-5" />
                    </button>
                </div>
                {showFare && (
                    <div className="absolute bottom-full right-0 mb-2 w-52 bg-white border border-slate-300 rounded-md shadow-lg p-2 text-xs z-10 text-slate-700">
                        <div className="flex justify-between"><span>Base Fare:</span> <span>₹{fareToShow.base}</span></div>
                        <div className="flex justify-between"><span>Dynamic:</span> <span>₹{fareToShow.dynamicCharge}</span></div>
                        {fareToShow.tatkalCharge && <div className="flex justify-between"><span>Tatkal Charge:</span> <span>₹{fareToShow.tatkalCharge}</span></div>}
                        {fareToShow.premiumTatkalCharge && <div className="flex justify-between"><span>Premium Tatkal:</span> <span>₹{fareToShow.premiumTatkalCharge}</span></div>}
                        <div className="flex justify-between"><span>Tax:</span> <span>₹{fareToShow.tax}</span></div>
                        <div className="flex justify-between font-bold border-t border-slate-200 mt-1 pt-1"><span>Total:</span> <span>₹{fareToShow.total}</span></div>
                    </div>
                )}
            </div>
        </div>

        {showStops && <RouteInfo stops={train.stops} />}
        {showCoachPosition && <CoachPositionInfo composition={train.coachComposition} />}

      </div>
      
      <div className="bg-slate-50 px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-2">
        <div className='flex items-center gap-2 w-full md:w-auto'>
            <button onClick={() => setShowStops(!showStops)} className="w-full md:w-auto text-sm bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-md hover:bg-slate-300 transition">
                {showStops ? 'Hide Route' : 'View Route'}
            </button>
             <button onClick={() => setShowCoachPosition(!showCoachPosition)} className="w-full md:w-auto text-sm bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-md hover:bg-slate-300 transition">
                {showCoachPosition ? 'Hide Coaches' : 'Coach Position'}
            </button>
            <button onClick={onShowLiveStatus} className="w-full md:w-auto text-sm bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-md hover:bg-slate-300 transition">
                Live Status
            </button>
        </div>
        <button 
          onClick={handleBookNow} 
          disabled={!selectedClass}
          className="w-full md:w-auto bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
            Book Now
        </button>
      </div>
    </div>
  );
};