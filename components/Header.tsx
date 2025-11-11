

import React from 'react';
import { DesiRailLogo } from './icons/DesiRailLogo';
import { TicketIcon } from './icons/TicketIcon';
import { SearchCircleIcon } from './icons/SearchCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { UserIcon } from './icons/UserIcon';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { ReceiptIcon } from './icons/ReceiptIcon';

interface HeaderProps {
    onMyBookingsClick?: () => void;
    onPnrStatusClick?: () => void;
    onCancelTicketClick?: () => void;
    onHelpClick?: () => void;
    onProfileClick?: () => void;
    onTransactionsClick?: () => void;
    onPlayWelcome?: () => void;
    isAudioLoading?: boolean;
}

const HeaderButton: React.FC<{onClick?: () => void; ariaLabel: string; children: React.ReactNode; isDanger?: boolean}> = ({onClick, ariaLabel, children, isDanger = false}) => {
    const baseClasses = "flex items-center gap-2 text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-1.5 rounded-md transition-colors text-sm font-medium";
    const dangerClasses = "flex items-center gap-2 text-red-600 bg-red-50 hover:bg-red-100 border border-red-300 px-3 py-1.5 rounded-md transition-colors text-sm font-medium";
    return (
        <button onClick={onClick} className={isDanger ? dangerClasses : baseClasses} aria-label={ariaLabel}>
            {children}
        </button>
    )
};


export const Header: React.FC<HeaderProps> = ({ onMyBookingsClick, onPnrStatusClick, onCancelTicketClick, onHelpClick, onProfileClick, onTransactionsClick, onPlayWelcome, isAudioLoading }) => {
  return (
    <header className="bg-white p-4 sticky top-0 z-20 border-b border-slate-200 shadow-sm">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center">
            <DesiRailLogo className="w-10 h-10 text-blue-600 mr-2" />
            <div>
                <h1 className="text-xl font-bold tracking-wider text-slate-800">
                Desi Rail
                </h1>
                <p className="text-xs text-green-600 font-semibold">IRCTC Authorized Partner</p>
            </div>
        </div>
        
        <div className="flex items-center gap-2">
             {onPlayWelcome && (
                 <button 
                    onClick={onPlayWelcome} 
                    disabled={isAudioLoading}
                    className="flex items-center justify-center text-slate-500 bg-slate-100 hover:bg-slate-200 border border-slate-300 w-9 h-9 rounded-md transition-colors disabled:opacity-50 disabled:cursor-wait"
                    aria-label="Play welcome message"
                 >
                    {isAudioLoading ? (
                        <div className="w-4 h-4 border-2 border-dashed rounded-full animate-spin border-slate-500"></div>
                    ) : (
                        <SpeakerIcon className="w-5 h-5" />
                    )}
                 </button>
             )}
             {onCancelTicketClick && (
                <HeaderButton onClick={onCancelTicketClick} ariaLabel="Cancel Ticket" isDanger>
                    <XCircleIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Cancel</span>
                </HeaderButton>
            )}
             {onPnrStatusClick && (
                <HeaderButton onClick={onPnrStatusClick} ariaLabel="Check PNR Status">
                    <SearchCircleIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">PNR Status</span>
                </HeaderButton>
            )}
            {onMyBookingsClick && (
                <HeaderButton onClick={onMyBookingsClick} ariaLabel="View My Bookings">
                    <TicketIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">My Bookings</span>
                </HeaderButton>
            )}
            {onTransactionsClick && (
                <HeaderButton onClick={onTransactionsClick} ariaLabel="View Transactions">
                    <ReceiptIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Transactions</span>
                </HeaderButton>
            )}
            {onHelpClick && (
                <HeaderButton onClick={onHelpClick} ariaLabel="Help & FAQs">
                    <QuestionMarkCircleIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Help</span>
                </HeaderButton>
            )}
             {onProfileClick && (
                <HeaderButton onClick={onProfileClick} ariaLabel="View User Profile">
                    <UserIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Profile</span>
                </HeaderButton>
            )}
        </div>
      </div>
    </header>
  );
};