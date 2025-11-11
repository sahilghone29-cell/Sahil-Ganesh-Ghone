

import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { TrainList } from './components/TrainList';
import { Loader } from './components/Loader';
import { fetchTrains, fetchWelcomeAudio, fetchTrainStatus, fetchFaqs, fetchLiveTrainDetailsByNumber } from './services/geminiService';
import type { Train, SearchQuery, PassengerDetails, TicketDetails, TransactionDetails, Booking, PnrStatusResult, SeatAvailability, UserProfile, TrainStatus, FAQItem } from './types';
import { TrainIcon } from './components/icons/TrainIcon';
import { BookingModal } from './components/modals/BookingModal';
import { PaymentModal } from './components/modals/PaymentModal';
import { LiveStatusModal } from './components/modals/LiveStatusModal';
import { TicketModal } from './components/modals/TicketModal';
import { MyBookingsModal } from './components/modals/MyBookingsModal';
import { PnrStatusModal } from './components/modals/PnrStatusModal';
import { CancellationModal } from './components/modals/CancellationModal';
import { ProfileModal } from './components/modals/ProfileModal';
import { HelpModal } from './components/modals/HelpModal';
import { decode, decodeAudioData } from './utils/audio';
import { TransactionsModal } from './components/modals/TransactionsModal';

interface BookingAttempt {
    train: Train;
    passengers: PassengerDetails[];
    selectedClass: SeatAvailability;
    insuranceSelected: boolean;
}

const App: React.FC = () => {
  const [trains, setTrains] = useState<Train[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState<boolean>(false);
  const [currentQuery, setCurrentQuery] = useState<SearchQuery | null>(null);

  // State for all bookings (history)
  const [bookings, setBookings] = useState<Booking[]>([]);
  // State for all transactions
  const [transactions, setTransactions] = useState<TransactionDetails[]>([]);
  // State for user profile
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // State for modals
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  const [bookingAttempt, setBookingAttempt] = useState<BookingAttempt | null>(null);
  
  // State for the currently viewed/active ticket
  const [activeTicket, setActiveTicket] = useState<TicketDetails | null>(null);
  const [activeTransaction, setActiveTransaction] = useState<TransactionDetails | null>(null);
  
  const [isBookingModalOpen, setBookingModalOpen] = useState(false);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isLiveStatusModalOpen, setLiveStatusModalOpen] = useState(false);
  const [isTicketModalOpen, setTicketModalOpen] = useState(false);
  const [isMyBookingsModalOpen, setMyBookingsModalOpen] = useState(false);
  const [isPnrStatusModalOpen, setPnrStatusModalOpen] = useState(false);
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [isHelpModalOpen, setHelpModalOpen] = useState(false);
  const [isTransactionsModalOpen, setTransactionsModalOpen] = useState(false);
  
  // State for Cancellation Flow
  const [isCancellationModalOpen, setCancellationModalOpen] = useState(false);
  const [cancellationStep, setCancellationStep] = useState<'input' | 'confirm' | 'result'>('input');
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancellationError, setCancellationError] = useState<string | null>(null);

  // State for PNR check result
  const [pnrStatusResult, setPnrStatusResult] = useState<PnrStatusResult | null>(null);

  // State for Live Status
  const [trainStatus, setTrainStatus] = useState<TrainStatus | null>(null);
  const [isStatusLoading, setIsStatusLoading] = useState<boolean>(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState<boolean>(false);


  // State for welcome audio
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // State for FAQs
  const [faqs, setFaqs] = useState<FAQItem[] | null>(null);
  const [isFaqLoading, setIsFaqLoading] = useState<boolean>(false);
  const [faqError, setFaqError] = useState<string | null>(null);
  
  // Load data from localStorage on initial render
  useEffect(() => {
    try {
      const storedBookings = localStorage.getItem('desiRailBookings');
      if (storedBookings) setBookings(JSON.parse(storedBookings));
      
      const storedTransactions = localStorage.getItem('desiRailTransactions');
      if (storedTransactions) setTransactions(JSON.parse(storedTransactions));

      const storedProfile = localStorage.getItem('desiRailUserProfile');
      if (storedProfile) setUserProfile(JSON.parse(storedProfile));
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
    }
  }, []);

  const handleSearch = useCallback(async (query: SearchQuery) => {
    if (!query.from || !query.to || !query.date) {
      setError('Please fill in all fields.');
      return;
    }
    setIsLoading(true);
    setSearched(true);
    setTrains(null);
    setError(null);
    setCurrentQuery(query);
    try {
      const results = await fetchTrains(query.from, query.to, query.date, query.quota);
      if (results.length === 0) {
          setError("No trains found for this route. Try another destination!");
      } else {
        setTrains(results);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to fetch train data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleOpenBooking = (train: Train, sClass: SeatAvailability) => {
    setSelectedTrain(train);
    setBookingAttempt({
        train: train,
        passengers: [], // Reset passengers
        selectedClass: sClass,
        insuranceSelected: false,
    });
    setBookingModalOpen(true);
  };

  const handleOpenLiveStatus = async (train: Train) => {
    setSelectedTrain(train);
    setLiveStatusModalOpen(true);
    setIsStatusLoading(true);
    setTrainStatus(null);
    try {
      const status = await fetchTrainStatus(train.trainNumber, train.trainName, train.stops.map(s => s.stationName));
      setTrainStatus(status);
    } catch (e) {
      console.error("Failed to fetch train status:", e);
      setTrainStatus({
        status: 'Error',
        currentStation: 'N/A',
        nextStation: 'N/A',
        estimatedArrivalTimeAtDestination: 'N/A',
      });
    } finally {
      setIsStatusLoading(false);
    }
  };

  const handleCheckTrainStatusByNumber = async (trainNumber: string) => {
    setIsCheckingStatus(true);
    setError(null);
    setTrains(null); // Clear previous search results
    setSearched(false); // Reset search state
    try {
        const result = await fetchLiveTrainDetailsByNumber(trainNumber);
        setSelectedTrain(result.train);
        setTrainStatus(result.status);
        setLiveStatusModalOpen(true);
    } catch (e) {
        console.error("Failed to fetch train status by number:", e);
        setError(`Could not find status for train number ${trainNumber}. Please check the number and try again.`);
    } finally {
        setIsCheckingStatus(false);
    }
  };
  
  const handleProceedToPayment = (details: PassengerDetails[], sClass: SeatAvailability, insuranceSelected: boolean) => {
    if (!selectedTrain) return;
    setBookingAttempt({
        train: selectedTrain,
        passengers: details,
        selectedClass: sClass,
        insuranceSelected: insuranceSelected,
    });
    setBookingModalOpen(false);
    setPaymentModalOpen(true);
  }

  const handlePaymentSuccess = (paymentMethod: string) => {
    if (!bookingAttempt || !currentQuery) return;
    const { train: selectedTrain, passengers: passengerDetails, selectedClass, insuranceSelected } = bookingAttempt;

    const numPassengers = passengerDetails.length;
    
    const foodCost = passengerDetails.reduce((total, p) => {
        if (p.foodPreference === 'Veg' && selectedTrain.foodOptions) {
            return total + selectedTrain.foodOptions.vegPrice;
        }
        if (p.foodPreference === 'Non-Veg' && selectedTrain.foodOptions) {
            return total + selectedTrain.foodOptions.nonVegPrice;
        }
        return total;
    }, 0);

    const insuranceCost = insuranceSelected && selectedTrain.insuranceDetails 
        ? selectedTrain.insuranceDetails.costPerPassenger * numPassengers 
        : 0;

    const ticketCost = selectedClass.price * numPassengers;
    const totalAmount = ticketCost + foodCost + insuranceCost;

    const pnr = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    const transactionId = `TID${Date.now()}`;
    const coach = selectedTrain.coaches[Math.floor(Math.random() * selectedTrain.coaches.length)] || 'N/A';
    const seatStart = Math.floor(Math.random() * 60) + 1;
    const seats = Array.from({ length: numPassengers }, (_, i) => `${coach}-${seatStart + i}`);

    const isWaitlisted = selectedClass.seats < numPassengers && Math.random() > 0.3;

    const ticketTc = selectedClass.className.toLowerCase().includes('ac') 
        ? selectedTrain.tcDetails.ac 
        : selectedTrain.tcDetails.sleeper;
    
    const newTicket: TicketDetails = {
      pnr,
      trainName: selectedTrain.trainName,
      trainNumber: selectedTrain.trainNumber,
      from: selectedTrain.departureStation,
      to: selectedTrain.arrivalStation,
      departureTime: selectedTrain.departureTime,
      arrivalTime: selectedTrain.arrivalTime,
      date: currentQuery.date,
      passengers: passengerDetails,
      coach,
      seats: seats,
      status: isWaitlisted ? 'WL' : 'CNF',
      waitlistNumber: isWaitlisted ? Math.floor(Math.random() * 20) + 1 : undefined,
      tcName: ticketTc,
      quota: currentQuery.quota,
      insurancePurchased: insuranceSelected,
    };

    const newTransaction: TransactionDetails = {
      transactionId,
      amount: totalAmount,
      paymentMethod,
      timestamp: new Date().toLocaleString(),
      status: 'SUCCESSFUL',
      pnr: newTicket.pnr,
      insuranceCost: insuranceCost > 0 ? insuranceCost : undefined,
    };
    
    // Add to bookings
    const newBooking: Booking = { ticket: newTicket, transaction: newTransaction };
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem('desiRailBookings', JSON.stringify(updatedBookings));

    // Add to transactions
    const updatedTransactions = [...transactions, newTransaction];
    setTransactions(updatedTransactions);
    localStorage.setItem('desiRailTransactions', JSON.stringify(updatedTransactions));


    setActiveTicket(newTicket);
    setActiveTransaction(newTransaction);
    
    setPaymentModalOpen(false);
    setTicketModalOpen(true);
  }

  const handlePaymentFailure = (paymentMethod: string) => {
      if (!bookingAttempt) return;
      const { train: selectedTrain, passengers: passengerDetails, selectedClass, insuranceSelected } = bookingAttempt;
      const numPassengers = passengerDetails.length;
      const foodCost = passengerDetails.reduce((total, p) => {
        if (p.foodPreference === 'Veg' && selectedTrain.foodOptions) return total + selectedTrain.foodOptions.vegPrice;
        if (p.foodPreference === 'Non-Veg' && selectedTrain.foodOptions) return total + selectedTrain.foodOptions.nonVegPrice;
        return total;
    }, 0);
    const insuranceCost = insuranceSelected && selectedTrain.insuranceDetails 
        ? selectedTrain.insuranceDetails.costPerPassenger * numPassengers 
        : 0;
    const ticketCost = selectedClass.price * numPassengers;
    const totalAmount = ticketCost + foodCost + insuranceCost;

    const newTransaction: TransactionDetails = {
        transactionId: `TID${Date.now()}`,
        amount: totalAmount,
        paymentMethod,
        timestamp: new Date().toLocaleString(),
        status: 'FAILED',
        pnr: 'N/A',
    };
    const updatedTransactions = [...transactions, newTransaction];
    setTransactions(updatedTransactions);
    localStorage.setItem('desiRailTransactions', JSON.stringify(updatedTransactions));
  };

  const handleViewTicket = (booking: Booking) => {
    setActiveTicket(booking.ticket);
    setActiveTransaction(booking.transaction);
    setMyBookingsModalOpen(false);
    setTicketModalOpen(true);
  }

  // --- CANCELLATION FLOW ---
  const handleOpenCancellation = () => {
    setCancellationStep('input');
    setBookingToCancel(null);
    setCancellationError(null);
    setCancellationModalOpen(true);
  };

  const handleFindPnrForCancellation = (pnr: string) => {
    setCancellationError(null);
    const booking = bookings.find(b => b.ticket.pnr.toLowerCase() === pnr.toLowerCase().trim());

    if (!booking) {
      setCancellationError("PNR not found in your bookings.");
      return;
    }
    if (booking.ticket.status === 'CANCELLED') {
      setCancellationError("This ticket has already been cancelled.");
      return;
    }
    // Simple check for past date
    const today = new Date();
    today.setHours(0,0,0,0);
    const journeyDate = new Date(booking.ticket.date);
    if (journeyDate < today) {
      setCancellationError("Cannot cancel a past journey.");
      return;
    }

    const refundAmount = booking.transaction.amount * 0.8; // 80% refund policy
    setBookingToCancel({
      ...booking,
      transaction: { ...booking.transaction, refundAmount }
    });
    setCancellationStep('confirm');
  };

  const handleInitiateCancellation = (booking: Booking) => {
    setMyBookingsModalOpen(false);
    const refundAmount = booking.transaction.amount * 0.8; // 80% refund policy
    setBookingToCancel({
      ...booking,
      transaction: { ...booking.transaction, refundAmount }
    });
    setCancellationStep('confirm');
    setCancellationModalOpen(true);
  };
  
  const handleConfirmCancellation = () => {
    if (!bookingToCancel) return;

    // Update booking status
    const updatedBookings = bookings.map(b => {
      if (b.ticket.pnr === bookingToCancel.ticket.pnr) {
        return {
          ...bookingToCancel,
          ticket: { ...bookingToCancel.ticket, status: 'CANCELLED' as const },
        };
      }
      return b;
    });
    setBookings(updatedBookings);
    localStorage.setItem('desiRailBookings', JSON.stringify(updatedBookings));
    
    // Create REFUNDED transaction
    const refundTransaction: TransactionDetails = {
      transactionId: `RFD${Date.now()}`,
      amount: bookingToCancel.transaction.refundAmount || 0,
      paymentMethod: bookingToCancel.transaction.paymentMethod,
      timestamp: new Date().toLocaleString(),
      status: 'REFUNDED',
      pnr: bookingToCancel.ticket.pnr,
    };
    const updatedTransactions = [...transactions, refundTransaction];
    setTransactions(updatedTransactions);
    localStorage.setItem('desiRailTransactions', JSON.stringify(updatedTransactions));

    setCancellationStep('result');
  };
  // --- END CANCELLATION FLOW ---


  const handleCheckPnrStatus = (pnr: string) => {
    const booking = bookings.find(b => b.ticket.pnr.toLowerCase() === pnr.toLowerCase().trim());
    if (booking) {
        let confirmationProbability: number | undefined;
        if (booking.ticket.status === 'WL' && booking.ticket.waitlistNumber) {
            // Simulate probability - higher chance for lower WL numbers
            confirmationProbability = Math.max(10, Math.min(98, 100 - (booking.ticket.waitlistNumber * 2.5)));
        }
        setPnrStatusResult({
            status: 'FOUND',
            ticket: booking.ticket,
            confirmationProbability
        });
    } else {
        setPnrStatusResult({ status: 'NOT_FOUND' });
    }
  };

  const handleSaveProfile = (profile: UserProfile) => {
    const profileToSave = { ...userProfile, ...profile };
    if (!profile.password) {
        delete profileToSave.password; // Don't save an empty password
    }
    setUserProfile(profileToSave);
    localStorage.setItem('desiRailUserProfile', JSON.stringify(profileToSave));
    setProfileModalOpen(false);
  }

  const handlePlayWelcomeAudio = async () => {
    setIsAudioLoading(true);
    try {
        const base64Audio = await fetchWelcomeAudio();
        const outputAudioContext = new (window.AudioContext)({ sampleRate: 24000 });
        const audioBuffer = await decodeAudioData(
            decode(base64Audio),
            outputAudioContext,
            24000,
            1,
        );
        const source = outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputAudioContext.destination);
        source.start();
    } catch (e) {
        console.error("Failed to play welcome audio", e);
        setError("Sorry, couldn't play the welcome message.");
    } finally {
        setIsAudioLoading(false);
    }
  };

  const handleOpenHelp = async () => {
    setHelpModalOpen(true);
    if (faqs) return; // Don't refetch if we already have them

    setIsFaqLoading(true);
    setFaqError(null);
    try {
        const faqData = await fetchFaqs();
        setFaqs(faqData);
    } catch (e) {
        console.error("Failed to fetch FAQs", e);
        setFaqError("Sorry, we couldn't load the FAQs at the moment. Please try again later.");
    } finally {
        setIsFaqLoading(false);
    }
  };


  const closeModals = () => {
    setSelectedTrain(null);
    setBookingAttempt(null);
    setActiveTicket(null);
    setActiveTransaction(null);
    setBookingModalOpen(false);
    setPaymentModalOpen(false);
    setLiveStatusModalOpen(false);
    setTicketModalOpen(false);
    setMyBookingsModalOpen(false);
    setPnrStatusModalOpen(false);
    setPnrStatusResult(null);
    setCancellationModalOpen(false);
    setBookingToCancel(null);
    setProfileModalOpen(false);
    setHelpModalOpen(false);
    setTrainStatus(null);
    setTransactionsModalOpen(false);
  }

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    }
    if (error) {
      return <div className="text-center text-red-500 mt-10 text-lg">{error}</div>;
    }
    if (trains) {
      return <TrainList trains={trains} onBookNow={handleOpenBooking} onShowLiveStatus={handleOpenLiveStatus} />;
    }
    if (!searched) {
      return (
        <div className="text-center text-slate-500 mt-20 flex flex-col items-center">
          <TrainIcon className="w-24 h-24 mb-4 text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-700">Ready for an adventure?</h2>
          <p>Enter your journey details to find your train.</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <Header 
        onMyBookingsClick={() => setMyBookingsModalOpen(true)}
        onPnrStatusClick={() => setPnrStatusModalOpen(true)}
        onCancelTicketClick={handleOpenCancellation}
        onHelpClick={handleOpenHelp}
        onProfileClick={() => setProfileModalOpen(true)}
        onTransactionsClick={() => setTransactionsModalOpen(true)}
        onPlayWelcome={handlePlayWelcomeAudio}
        isAudioLoading={isAudioLoading}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-8 border border-slate-200">
          <SearchForm 
            onSearch={handleSearch} 
            isSearching={isLoading} 
            onCheckStatus={handleCheckTrainStatusByNumber}
            isCheckingStatus={isCheckingStatus}
            />
        </div>
        <div className="mt-8">
          {renderContent()}
        </div>
      </main>

       <BookingModal 
          isOpen={isBookingModalOpen}
          onClose={closeModals}
          bookingAttempt={bookingAttempt}
          onProceed={handleProceedToPayment}
          currentQuery={currentQuery}
          userProfile={userProfile}
      />
      
       <LiveStatusModal
          isOpen={isLiveStatusModalOpen}
          onClose={closeModals}
          train={selectedTrain}
          status={trainStatus}
          isLoading={isStatusLoading}
      />
      
       <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={closeModals}
          bookingAttempt={bookingAttempt}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentFailure={handlePaymentFailure}
      />

      <TicketModal
        isOpen={isTicketModalOpen}
        onClose={closeModals}
        ticket={activeTicket}
        transaction={activeTransaction}
      />

      <MyBookingsModal 
        isOpen={isMyBookingsModalOpen}
        onClose={closeModals}
        bookings={bookings}
        onViewTicket={handleViewTicket}
        onShowLiveStatus={(booking) => {
            setMyBookingsModalOpen(false);
            const trainFromBooking: Train = {
              trainName: booking.ticket.trainName,
              trainNumber: booking.ticket.trainNumber,
              departureStation: booking.ticket.from,
              arrivalStation: booking.ticket.to,
              departureTime: booking.ticket.departureTime,
              arrivalTime: booking.ticket.arrivalTime,
              trainType: 'Express',
              departureStationCode: booking.ticket.from.substring(0,3).toUpperCase(),
              arrivalStationCode: booking.ticket.to.substring(0,3).toUpperCase(),
              duration: 'N/A',
              price: booking.transaction.amount / booking.ticket.passengers.length,
              status: 'On Time', // Default status for booked tickets
              classes: [],
              coaches: [booking.ticket.coach],
              coachComposition: ['Engine', '...', booking.ticket.coach, '...', 'Guard'],
              stops: [
                { stationName: booking.ticket.from, stationCode: 'SRC', arrivalTime: 'Starts', departureTime: booking.ticket.departureTime, lat: 0, lng: 0 },
                { stationName: 'En Route', stationCode: 'N/A', arrivalTime: '...', departureTime: '...', lat: 0, lng: 0 },
                { stationName: booking.ticket.to, stationCode: 'DST', arrivalTime: booking.ticket.arrivalTime, departureTime: 'Ends', lat: 0, lng: 0 },
              ],
              availability: [],
              tatkalAvailable: false,
              premiumTatkalAvailable: false,
              ladiesQuotaAvailable: false,
              seniorCitizenQuotaAvailable: false,
              foodOnTrain: false,
              fareBreakdown: {
                base: booking.transaction.amount / booking.ticket.passengers.length,
                dynamicCharge: 0,
                tax: 0,
                total: booking.transaction.amount / booking.ticket.passengers.length,
              },
              tcDetails: {
                  sleeper: booking.ticket.tcName,
                  ac: booking.ticket.tcName
              },
              runningDays: ['Daily'],
            };
            handleOpenLiveStatus(trainFromBooking);
        }}
        onCancelBooking={handleInitiateCancellation}
      />
      
      <PnrStatusModal
        isOpen={isPnrStatusModalOpen}
        onClose={closeModals}
        onCheckPnr={handleCheckPnrStatus}
        result={pnrStatusResult}
      />

      <CancellationModal
        isOpen={isCancellationModalOpen}
        onClose={closeModals}
        step={cancellationStep}
        booking={bookingToCancel}
        error={cancellationError}
        onFindPnr={handleFindPnrForCancellation}
        onConfirm={handleConfirmCancellation}
        onReset={() => { setCancellationStep('input'); setCancellationError(null); }}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={closeModals}
        userProfile={userProfile}
        onSave={handleSaveProfile}
      />

      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={closeModals}
        faqs={faqs}
        isLoading={isFaqLoading}
        error={faqError}
      />

      <TransactionsModal
        isOpen={isTransactionsModalOpen}
        onClose={closeModals}
        transactions={transactions}
      />

    </div>
  );
};

export default App;