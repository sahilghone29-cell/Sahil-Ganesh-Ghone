

import React from 'react';
import type { Train, TrainStatus } from '../../types';
import { Modal } from './Modal';
import { RouteMap } from '../RouteMap';

interface LiveStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  train: Train | null;
  status: TrainStatus | null;
  isLoading: boolean;
}

const StatusChip: React.FC<{ status: TrainStatus['status'] }> = ({ status }) => {
    const baseClasses = 'text-lg font-bold px-4 py-1 rounded-full';
    switch (status) {
        case 'On Time':
            return <span className={`${baseClasses} bg-green-100 text-green-800`}>On Time</span>;
        case 'Delayed':
            return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Delayed</span>;
        case 'Rescheduled':
            return <span className={`${baseClasses} bg-orange-100 text-orange-800`}>Rescheduled</span>;
        case 'Cancelled':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}>Cancelled</span>;
        case 'Error':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}>Status Unavailable</span>;
        default:
            return null;
    }
}

export const LiveStatusModal: React.FC<LiveStatusModalProps> = ({ isOpen, onClose, train, status, isLoading }) => {
  
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-48">
                    <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-blue-600"></div>
                    <p className="text-slate-600 mt-4">Fetching live status...</p>
                </div>
            )
        }
        
        if (!status || !train) {
            return <div className="text-center text-slate-500 h-48 flex items-center justify-center">Could not load live status.</div>;
        }

        const findStationCode = (stationName: string) => {
            return train.stops.find(s => s.stationName === stationName)?.stationCode || '';
        }

        return (
            <div className='space-y-6'>
                <div className='text-center space-y-2'>
                    <StatusChip status={status.status} />
                    {status.status === 'Delayed' && <p className="text-yellow-600 font-semibold">Delayed by {status.delayMinutes} minutes</p>}
                    {status.status === 'Rescheduled' && <p className="text-orange-600 font-semibold">New Departure Time: {status.rescheduledTime}</p>}
                    <p className='text-sm text-slate-500'>Last updated: Just now</p>
                </div>

                <div className="bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                    <RouteMap stops={train.stops} status={status} train={train} />
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-center bg-slate-100 p-4 rounded-lg'>
                    <div>
                        <p className='text-sm text-slate-500'>Last Known Location</p>
                        <p className='font-semibold text-lg text-slate-800'>{status.currentStation} ({findStationCode(status.currentStation)})</p>
                    </div>
                    <div>
                        <p className='text-sm text-slate-500'>Next Stop</p>
                        <p className='font-semibold text-lg text-slate-800'>{status.nextStation} ({findStationCode(status.nextStation)})</p>
                    </div>
                </div>
                
                <div className="text-center">
                    <p className='text-sm text-slate-500'>Original Arrival Time</p>
                    <p className='font-semibold text-slate-500 line-through'>{train.arrivalTime}</p>
                    <p className='text-sm text-slate-600 mt-2'>Updated Estimated Arrival</p>
                    <p className='font-bold text-xl text-green-600'>{status.estimatedArrivalTimeAtDestination}</p>
                </div>
            </div>
        );
    }
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={train ? `Live Status: ${train.trainName}` : 'Live Status'}>
      {renderContent()}
    </Modal>
  );
};