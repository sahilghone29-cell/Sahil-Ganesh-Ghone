import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Train, Quota, TrainStatus, FAQItem } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fareBreakdownSchema = {
    type: Type.OBJECT,
    properties: {
        base: { type: Type.NUMBER, description: "The base fare in INR." },
        dynamicCharge: { type: Type.NUMBER, description: "Dynamic pricing charge in INR, can be zero." },
        tax: { type: Type.NUMBER, description: "Taxes and other fees in INR." },
        tatkalCharge: { type: Type.NUMBER, description: "Tatkal surcharge in INR. Omit if not applicable." },
        premiumTatkalCharge: { type: Type.NUMBER, description: "Premium Tatkal dynamic surcharge in INR. Omit if not applicable." },
        total: { type: Type.NUMBER, description: "The total price in INR, sum of all fare components." }
    },
    required: ["base", "dynamicCharge", "tax", "total"]
}

const seatAvailabilitySchema = {
    type: Type.OBJECT,
    properties: {
        className: { type: Type.STRING, description: "Name of the class, e.g., 'Sleeper (SL)', 'AC 3 Tier (3A)'." },
        seats: { type: Type.NUMBER, description: "Number of available seats. 0 means waitlisted." },
        confirmationChance: { type: Type.NUMBER, description: "Confirmation probability (e.g., 85 for 85%) if seats are 0. Optional." },
        price: { type: Type.NUMBER, description: "The total price for this specific class in INR." },
        fareBreakdown: fareBreakdownSchema
    },
    required: ["className", "seats", "price", "fareBreakdown"]
}

const stopSchema = {
    type: Type.OBJECT,
    properties: {
        stationName: { type: Type.STRING, description: "The full name of the station, e.g., 'New Delhi'." },
        stationCode: { type: Type.STRING, description: "The official 3-5 character IRCTC station code, e.g., 'NDLS'." },
        arrivalTime: { type: Type.STRING, description: "Arrival time in HH:MM format. For the source station, this should be 'Starts'." },
        departureTime: { type: Type.STRING, description: "Departure time in HH:MM format. For the destination station, this should be 'Ends'." },
        lat: { type: Type.NUMBER, description: "The approximate latitude of the station." },
        lng: { type: Type.NUMBER, description: "The approximate longitude of the station." },
    },
    required: ["stationName", "stationCode", "arrivalTime", "departureTime", "lat", "lng"]
}

const insuranceDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        provider: { type: Type.STRING, description: "Name of the insurance provider, e.g., 'RailSure'." },
        costPerPassenger: { type: Type.NUMBER, description: "The cost of insurance per passenger in INR, a small nominal fee like 1 to 5 INR." },
        coverage: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 2-3 key coverage points, e.g., 'Accidental Death Cover', 'Hospitalization Expenses'."
        }
    },
    required: ["provider", "costPerPassenger", "coverage"]
};

const trainSchema = {
  type: Type.OBJECT,
  properties: {
    trainName: { type: Type.STRING, description: "A real Indian train name, e.g., 'Rajdhani Express'." },
    trainNumber: { type: Type.STRING, description: "Unique 5-digit train number, e.g., '12301'." },
    trainType: { type: Type.STRING, description: "The type of train, e.g., 'Superfast', 'Humsafar', 'Shatabdi', 'Mail Express'." },
    departureStation: { type: Type.STRING, description: "The full name of the departure station." },
    departureStationCode: { type: Type.STRING, description: "The official IRCTC code for the departure station." },
    arrivalStation: { type: Type.STRING, description: "The full name of the arrival station." },
    arrivalStationCode: { type: Type.STRING, description: "The official IRCTC code for the arrival station." },
    departureTime: { type: Type.STRING, description: "Departure time in HH:MM format." },
    arrivalTime: { type: Type.STRING, description: "Arrival time in HH:MM format." },
    duration: { type: Type.STRING, description: "Total journey duration, e.g., '8h 15m'." },
    price: { type: Type.NUMBER, description: "The starting total ticket price in Indian Rupees (INR)." },
    status: { type: Type.STRING, enum: ['On Time', 'Delayed', 'Rescheduled', 'Cancelled'], description: "The current running status of the train at the time of query." },
    delayMinutes: { type: Type.NUMBER, description: "Delay in minutes. Only provide if status is 'Delayed'." },
    rescheduledTime: { type: Type.STRING, description: "The new departure time in HH:MM format. Only provide if status is 'Rescheduled'." },
    classes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of available travel classes, e.g., ['Sleeper (SL)', 'AC 3 Tier (3A)', 'AC 2 Tier (2A)', 'AC First Class (1A)', 'AC 3 Economy (3E)']."
    },
    stops: {
        type: Type.ARRAY,
        items: stopSchema,
        description: "An array of all major intermediate stops including source and destination, each with an official station code, arrival/departure times, and lat/lng coordinates."
    },
    availability: {
        type: Type.ARRAY,
        items: seatAvailabilitySchema,
        description: "Seat availability details for various classes."
    },
    tatkalAvailable: { type: Type.BOOLEAN, description: "Is Tatkal (last-minute) booking available?" },
    premiumTatkalAvailable: { type: Type.BOOLEAN, description: "Is Premium Tatkal booking available?" },
    ladiesQuotaAvailable: { type: Type.BOOLEAN, description: "Is there a ladies-only quota?" },
    seniorCitizenQuotaAvailable: { type: Type.BOOLEAN, description: "Is there a senior citizen quota available?" },
    foodOnTrain: { type: Type.BOOLEAN, description: "Is food service available on the train?" },
    foodOptions: {
        type: Type.OBJECT,
        properties: {
            vegPrice: { type: Type.NUMBER, description: "Price for a standard veg meal in INR." },
            nonVegPrice: { type: Type.NUMBER, description: "Price for a standard non-veg meal in INR." }
        },
        description: "Meal prices. Only provide if foodOnTrain is true."
    },
    insuranceDetails: { ...insuranceDetailsSchema, description: "Travel insurance details for this train. Optional." },
    fareBreakdown: { ...fareBreakdownSchema, description: "A detailed breakdown of the fare in INR for the lowest price class." },
    tcDetails: {
        type: Type.OBJECT,
        properties: {
            sleeper: { type: Type.STRING, description: "A realistic Indian name for the Train Conductor (TC) on duty in Sleeper class coaches." },
            ac: { type: Type.STRING, description: "A realistic Indian name for the Train Conductor (TC) on duty in AC class coaches." }
        },
        required: ["sleeper", "ac"],
        description: "Details of the Train Conductors for different coach types."
    },
    coaches: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A complete and realistic list of all coach numbers for each train (e.g., B1...B11, A1...A5 for a Rajdhani), covering all available coaches."
    },
    coachComposition: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "An array representing the coach sequence from engine to guard's van, e.g., ['Engine', 'SLR', 'GEN', 'S1', 'S2', 'S3', 'B1', 'A1', 'GEN', 'SLR']."
    },
    runningDays: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "An array indicating the train's running days. Should be ['Daily'] if it runs every day, or an array of abbreviations like ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']."
    }
  },
  required: ["trainName", "trainNumber", "trainType", "departureStation", "departureStationCode", "arrivalStation", "arrivalStationCode", "departureTime", "arrivalTime", "duration", "price", "status", "classes", "stops", "availability", "tatkalAvailable", "premiumTatkalAvailable", "ladiesQuotaAvailable", "seniorCitizenQuotaAvailable", "foodOnTrain", "fareBreakdown", "tcDetails", "coaches", "coachComposition", "runningDays"]
};

const trainStatusSchema = {
    type: Type.OBJECT,
    properties: {
        status: { type: Type.STRING, enum: ['On Time', 'Delayed', 'Rescheduled', 'Cancelled', 'Error'], description: "The current running status of the train." },
        delayMinutes: { type: Type.NUMBER, description: "Delay in minutes. Only provide if status is 'Delayed'." },
        rescheduledTime: { type: Type.STRING, description: "The new departure time in HH:MM format. Only provide if status is 'Rescheduled'." },
        currentStation: { type: Type.STRING, description: "The name of the last station the train has passed or is currently at." },
        nextStation: { type: Type.STRING, description: "The name of the next upcoming station." },
        estimatedArrivalTimeAtDestination: { type: Type.STRING, description: "The updated estimated arrival time at the final destination in HH:MM format." },
        currentLat: { type: Type.NUMBER, description: "The train's current approximate latitude." },
        currentLng: { type: Type.NUMBER, description: "The train's current approximate longitude." },
    },
    required: ["status", "currentStation", "nextStation", "estimatedArrivalTimeAtDestination"]
};

const liveTrainDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        train: trainSchema,
        status: trainStatusSchema
    },
    required: ['train', 'status']
};

const faqSchema = {
    type: Type.OBJECT,
    properties: {
        question: { type: Type.STRING },
        answer: { type: Type.STRING }
    },
    required: ["question", "answer"]
};

export const fetchTrains = async (from: string, to: string, date: string, quota: Quota): Promise<Train[]> => {
  let prompt = `Act as an authorized IRCTC partner data provider. Generate a list of 5 hyper-realistic Indian trains running from ${from} to ${to} on ${date}. The data must be plausible and mimic the official Indian Railways database.
  
  Ensure the departure and arrival station names exactly match the user's input. For every station, provide both the full name AND the official IRCTC station code (e.g., 'New Delhi' and 'NDLS').`;
  
  if (quota === 'Tatkal') {
    prompt += ` The booking is for the Tatkal quota. Prices should be higher than general fares and must include a 'tatkalCharge' in the fare breakdown.`;
  } else if (quota === 'Premium Tatkal') {
    prompt += ` The booking is for the Premium Tatkal quota. Prices should be significantly higher and dynamic compared to general and Tatkal fares, and must include a 'premiumTatkalCharge' in the fare breakdown. Availability for Premium Tatkal should be lower than other quotas.`;
  } else if (quota === 'Ladies') {
    prompt += ` The booking is for the Ladies Quota. Ensure the 'ladiesQuotaAvailable' flag is set to true for all returned trains.`;
  } else if (quota === 'Senior Citizen') {
    prompt += ` The booking is for the Senior Citizen Quota. Ensure the 'seniorCitizenQuotaAvailable' flag is set to true for all returned trains. Fares for this quota might be slightly lower.`;
  }
  
  prompt += `
  For each train, provide:
  - A real 5-digit train number and a real train name (e.g., 'Rajdhani Express', 'Shatabdi Express').
  - The operational running days for the train service (e.g., ['Daily'], or specific days like ['Mon', 'Wed', 'Fri']).
  - A complete and authentic list of all coach numbers for each train (e.g., B1...B11, A1...A5 for a Rajdhani), covering all available coaches.
  - A specific train type (e.g., 'Superfast', 'Humsafar', 'Mail Express').
  - Its current running status ('On Time', 'Delayed', or 'Rescheduled'). If delayed, provide a 'delayMinutes' value. If rescheduled, provide a 'rescheduledTime'.
  - A comprehensive and realistic list of all major stops along the route, similar to a real IRCTC schedule. For long-distance trains, provide at least 10-15 stops. Each stop must have an arrival time, a departure time, and its approximate realistic latitude and longitude. The source station's arrival time should be 'Starts', and the destination's departure time should be 'Ends'. Ensure the stop sequence and timings are logical.
  - A 'coachComposition' array showing the coach sequence from the engine to the guard van (e.g., ['Engine', 'GEN', 'S1', 'S2', 'S3', 'B1', 'A1', 'GEN', 'SLR']).
  - Detailed seat availability for 2-4 realistic classes (e.g., 'Sleeper (SL)', 'AC 3 Tier (3A)', 'AC 2 Tier (2A)', 'AC First Class (1A)', 'AC 3 Economy (3E)'). For each class, provide the available seats, a realistic total price in INR, and a detailed fare breakdown. Prices must vary logically between classes (e.g., AC classes are more expensive than Sleeper). If a class is waitlisted (0 seats), provide a confirmation chance (e.g., 85%).
  - Boolean flags for Tatkal, Premium Tatkal, Ladies Quota, Senior Citizen Quota, and on-board food service. If 'foodOnTrain' is true, provide 'foodOptions' with realistic 'vegPrice' and 'nonVegPrice' for meals.
  - For some trains, provide realistic 'insuranceDetails' with a provider (e.g., 'RailSure'), a low 'costPerPassenger' (e.g., 1 to 5 INR), and a short array of 2-3 coverage points (e.g., 'Accidental Death Cover', 'Hospitalization Expenses').
  - A 'fareBreakdown' for the train's lowest available price, which should match the 'price' field.
  - 'tcDetails' with two different realistic Indian names for the Train Conductors (TCs): one for 'sleeper' classes and one for 'ac' classes.
  - All prices should be in Indian Rupees (INR) and be realistic for a train journey.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: trainSchema
        },
        temperature: 0.7,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        console.warn("Gemini API returned an empty response.");
        return [];
    }

    const trains: Train[] = JSON.parse(jsonText);
    return trains;
  } catch (error) {
    console.error("Error fetching trains from Gemini API:", error);
    throw new Error("Failed to communicate with the Gemini API.");
  }
};

export const fetchTrainStatus = async (trainNumber: string, trainName: string, stops: string[]): Promise<TrainStatus> => {
    const prompt = `
        Act as a real-time Indian Railways tracking system. Provide the current running status for train ${trainNumber} ${trainName}.
        The list of major stops is: ${stops.join(', ')}.
        The status can be one of: 'On Time', 'Delayed', or 'Rescheduled'.
        - If 'Delayed', provide a realistic delay between 5 and 90 minutes.
        - If 'Rescheduled', provide a new departure time that is later than the original.
        - The 'currentStation' must be one of the provided stops.
        - The 'nextStation' must be the stop immediately following the 'currentStation' in the list.
        - Provide an 'estimatedArrivalTimeAtDestination' that reflects any delay or schedule change.
        - Provide the train's current approximate latitude and longitude, which should be logically between the current and next station.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: trainStatusSchema,
                temperature: 0.5,
            },
        });
        const jsonText = response.text.trim();
        const status: TrainStatus = JSON.parse(jsonText);
        return status;
    } catch (error) {
        console.error("Error fetching train status:", error);
        throw new Error("Failed to get live train status.");
    }
};

export const fetchLiveTrainDetailsByNumber = async (trainNumber: string): Promise<{ train: Train; status: TrainStatus }> => {
    const prompt = `
        Act as an authorized IRCTC partner data provider. Find the train with number ${trainNumber}.
        Generate a complete, hyper-realistic train details object for it, including its full route, classes, availability, etc.
        Simultaneously, generate its current, real-time running status object.
        The data must be plausible and mimic the official Indian Railways database.
        The 'currentStation' for the live status must be one of the stations from the train's route.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: liveTrainDetailsSchema,
                temperature: 0.5,
            },
        });
        const jsonText = response.text.trim();
        const details: { train: Train; status: TrainStatus } = JSON.parse(jsonText);
        return details;
    } catch (error) {
        console.error("Error fetching live train details by number:", error);
        throw new Error("Failed to get live train details.");
    }
};

export const fetchFaqs = async (): Promise<FAQItem[]> => {
    const prompt = `
        Generate a list of 5-7 frequently asked questions (FAQs) for an Indian online train booking app called "Desi Rail".
        The answers should be helpful, concise, and clear.
        Cover topics like booking, cancellation, PNR status, quotas (like Tatkal), and payment.
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: faqSchema,
                },
                temperature: 0.5,
            },
        });
        const jsonText = response.text.trim();
        const faqs: FAQItem[] = JSON.parse(jsonText);
        return faqs;
    } catch (error) {
        console.error("Error fetching FAQs:", error);
        throw new Error("Failed to get FAQs.");
    }
};


export const fetchWelcomeAudio = async (): Promise<string> => {
    const prompt = "In a clear, authoritative, and energetic voice styled after the Indian Prime Minister Narendra Modi, say in Hindi: देसी रेल में आपका स्वागत है!";
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                responseModalities: [Modality.AUDIO],
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("No audio data received from Gemini API.");
        }
        return base64Audio;
    } catch (error) {
        console.error("Error fetching welcome audio:", error);
        throw new Error("Failed to generate welcome audio.");
    }
};