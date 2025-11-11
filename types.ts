


export interface FareBreakdown {
  base: number;
  dynamicCharge: number;
  tax: number;
  tatkalCharge?: number;
  premiumTatkalCharge?: number;
  total: number;
}

export interface SeatAvailability {
  className: string;
  seats: number; 
  confirmationChance?: number;
  price: number;
  fareBreakdown: FareBreakdown;
}

export interface Stop {
    stationName: string;
    stationCode: string;
    arrivalTime: string;
    departureTime: string;
    lat: number;
    lng: number;
}

export interface InsuranceDetails {
    provider: string;
    costPerPassenger: number;
    coverage: string[];
}

export interface Train {
  trainName: string;
  trainNumber: string;
  trainType: string;
  departureStation: string;
  departureStationCode: string;
  arrivalStation: string;
  arrivalStationCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number; // Represents the starting total price in INR
  classes: string[];
  stops: Stop[];
  availability: SeatAvailability[];
  tatkalAvailable: boolean;
  premiumTatkalAvailable: boolean;
  ladiesQuotaAvailable: boolean;
  seniorCitizenQuotaAvailable: boolean;
  foodOnTrain: boolean;
  foodOptions?: {
      vegPrice: number;
      nonVegPrice: number;
  };
  insuranceDetails?: InsuranceDetails;
  fareBreakdown: FareBreakdown;
  tcDetails: {
      sleeper: string;
      ac: string;
  };
  coaches: string[];
  coachComposition: string[];
  runningDays: string[];
  status: 'On Time' | 'Delayed' | 'Rescheduled' | 'Cancelled';
  delayMinutes?: number;
  rescheduledTime?: string;
}

export type Quota = 'General' | 'Tatkal' | 'Premium Tatkal' | 'Ladies' | 'Senior Citizen';

export interface SearchQuery {
  from: string;
  to: string;
  date: string;
  quota: Quota;
}

export interface PassengerDetails {
    name: string;
    age: string;
    gender: 'Male' | 'Female' | 'Other';
    phone: string;
    seatPreference?: 'Lower' | 'Middle' | 'Upper' | 'Side Upper' | 'Side Lower' | 'Window Seat' | 'Aisle Seat' | 'No Preference';
    foodPreference?: 'None' | 'Veg' | 'Non-Veg';
}

export interface UserProfile {
    name: string;
    age: string;
    gender: 'Male' | 'Female' | 'Other';
    phone: string;
    password?: string;
}

export interface TicketDetails {
  pnr: string;
  trainName: string;
  trainNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  passengers: PassengerDetails[];
  coach: string;
  seats: string[];
  status: 'CNF' | 'WL' | 'CANCELLED';
  waitlistNumber?: number;
  tcName: string;
  quota: Quota;
  insurancePurchased: boolean;
}

export interface TransactionDetails {
  transactionId: string;
  amount: number;
  paymentMethod: string;
  timestamp: string;
  status: 'SUCCESSFUL' | 'FAILED' | 'REFUNDED';
  refundAmount?: number;
  pnr?: string;
  insuranceCost?: number;
}

export interface Booking {
  ticket: TicketDetails;
  transaction: TransactionDetails;
}

export interface PnrStatusResult {
    status: 'FOUND' | 'NOT_FOUND';
    ticket?: TicketDetails;
    confirmationProbability?: number;
}

export interface TrainStatus {
    status: 'On Time' | 'Delayed' | 'Rescheduled' | 'Cancelled' | 'Error';
    delayMinutes?: number;
    rescheduledTime?: string;
    currentStation: string;
    nextStation: string;
    estimatedArrivalTimeAtDestination: string;
    currentLat?: number;
    currentLng?: number;
}

export interface FAQItem {
  question: string;
  answer: string;
}