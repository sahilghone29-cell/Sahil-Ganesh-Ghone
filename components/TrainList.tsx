import React from 'react';
import type { Train, SeatAvailability } from '../types';
import { TrainCard } from './TrainCard';

interface TrainListProps {
  trains: Train[];
  onBookNow: (train: Train, selectedClass: SeatAvailability) => void;
  onShowLiveStatus: (train: Train) => void;
}

export const TrainList: React.FC<TrainListProps> = ({ trains, onBookNow, onShowLiveStatus }) => {
  return (
    <div className="space-y-4">
      {trains.map((train) => (
        <TrainCard 
            key={train.trainNumber} 
            train={train} 
            onBookNow={(selectedClass: SeatAvailability) => onBookNow(train, selectedClass)}
            onShowLiveStatus={() => onShowLiveStatus(train)}
        />
      ))}
    </div>
  );
};