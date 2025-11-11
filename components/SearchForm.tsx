
import React, { useState } from 'react';
import type { SearchQuery, Quota } from '../types';
import { CalendarIcon } from './icons/CalendarIcon';
import { LocationMarkerIcon } from './icons/LocationMarkerIcon';

interface SearchFormProps {
  onSearch: (query: SearchQuery) => void;
  onCheckStatus: (trainNumber: string) => void;
  isSearching: boolean;
  isCheckingStatus: boolean;
}

const quotaTranslations: Record<Quota, string> = {
    'General': 'General',
    'Ladies': 'Ladies',
    'Senior Citizen': 'Senior Citizen',
    'Tatkal': 'Tatkal',
    'Premium Tatkal': 'Premium Tatkal'
};
const quotaKeys = Object.keys(quotaTranslations) as Quota[];

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            active 
            ? 'border-blue-600 text-blue-600'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
        }`}
    >
        {children}
    </button>
);


export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, onCheckStatus, isSearching, isCheckingStatus }) => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [quota, setQuota] = useState<Quota>('General');
  
  const [trainNumber, setTrainNumber] = useState('');
  const [activeTab, setActiveTab] = useState<'book' | 'status'>('book');


  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ from, to, date, quota });
  };
  
  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trainNumber.trim()) {
      onCheckStatus(trainNumber.trim());
    }
  }

  const swapLocations = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  }

  const renderBookingForm = () => (
     <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
      <div className="relative md:col-span-4">
        <label htmlFor="from" className="block text-sm font-medium text-slate-600 mb-1">From</label>
        <LocationMarkerIcon className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
        <input
          id="from"
          type="text"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="e.g., New Delhi"
          className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900"
          required
        />
      </div>

       <div className="relative flex items-center justify-center md:col-span-1 pt-6">
         <button type="button" onClick={swapLocations} className="p-2 rounded-full bg-slate-200 hover:bg-blue-600 transition-colors duration-200 text-slate-600 hover:text-white">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
         </button>
       </div>

      <div className="relative md:col-span-4">
        <label htmlFor="to" className="block text-sm font-medium text-slate-600 mb-1">To</label>
        <LocationMarkerIcon className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
        <input
          id="to"
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="e.g., Mumbai Central"
          className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900"
          required
        />
      </div>

      <div className="relative md:col-span-3 lg:col-span-2">
        <label htmlFor="date" className="block text-sm font-medium text-slate-600 mb-1">Date</label>
         <CalendarIcon className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
        <input
          id="date"
          type="date"
          value={date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition appearance-none text-slate-900"
          required
        />
      </div>

      <div className="md:col-span-12 lg:col-span-1">
        <button
          type="submit"
          disabled={isSearching}
          className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          {isSearching ? '...' : 'Search'}
        </button>
      </div>

       <div className="md:col-span-12 mt-4">
            <label className="block text-sm font-medium text-slate-600 mb-2">Quota</label>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {quotaKeys.map(q => (
                    <label key={q} className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                        <input
                            type="radio"
                            name="quota"
                            value={q}
                            checked={quota === q}
                            onChange={() => setQuota(q)}
                            className="form-radio bg-slate-100 border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>{quotaTranslations[q]}</span>
                    </label>
                ))}
            </div>
             {(quota === 'Tatkal' || quota === 'Premium Tatkal') && (
                <p className="text-xs text-slate-500 mt-2">
                    {quotaTranslations[quota]} booking opens one day before the date of journey.
                </p>
            )}
       </div>
    </form>
  );
  
  const renderStatusForm = () => (
    <form onSubmit={handleStatusSubmit} className="flex flex-col md:flex-row items-end gap-4">
      <div className="relative flex-grow w-full">
        <label htmlFor="train-number" className="block text-sm font-medium text-slate-600 mb-1">Train Number</label>
        <input
          id="train-number"
          type="text"
          value={trainNumber}
          onChange={(e) => setTrainNumber(e.target.value.replace(/[^0-9]/g, ''))}
          maxLength={5}
          placeholder="e.g., 12301"
          className="w-full bg-slate-50 border border-slate-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-mono tracking-wider text-slate-900"
          required
        />
      </div>
      <button
        type="submit"
        disabled={isCheckingStatus}
        className="w-full md:w-auto bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
      >
        {isCheckingStatus ? '...' : 'Check Status'}
      </button>
    </form>
  );

  return (
    <div>
        <div className="flex border-b border-slate-200 mb-6 -mt-2 -mx-6 px-6">
            <TabButton onClick={() => setActiveTab('book')} active={activeTab === 'book'}>Book Ticket</TabButton>
            <TabButton onClick={() => setActiveTab('status')} active={activeTab === 'status'}>Live Status</TabButton>
        </div>
        {activeTab === 'book' ? renderBookingForm() : renderStatusForm()}
    </div>
  );
};
