// Sistema di Eventi per Pricing Dinamico

export type EventType = 
  | "holiday"           // Festività nazionali (Natale, Pasqua, etc.)
  | "local_festival"    // Eventi locali (Carnevale di Viareggio, etc.)
  | "sports"            // Eventi sportivi (partite, maratone, etc.)
  | "concert"           // Concerti/festival musicali
  | "conference"        // Conferenze/fiere
  | "seasonal"          // Alte stagioni (estate, ponti)
  | "custom";           // Eventi custom dell'utente

export type ImpactLevel = "low" | "medium" | "high" | "extreme";

export interface PricingEvent {
  id: string;
  name: string;
  type: EventType;
  description?: string;
  startDate: Date;
  endDate: Date;
  impact: ImpactLevel;
  priceMultiplier: number;     // Es: 1.3 = +30%
  minStayNights?: number;      // Soggiorno minimo richiesto
  appliesTo: string[];         // ID proprietà (vuoto = tutte)
  isRecurring: boolean;        // Si ripete ogni anno?
  recurringPattern?: {
    frequency: "yearly" | "monthly";
    month?: number;            // Per yearly: 0-11
    dayStart?: number;         // Giorno inizio
    dayEnd?: number;           // Giorno fine
  };
  source: "system" | "user" | "api"; // Chi ha creato l'evento
  location?: {
    lat: number;
    lng: number;
    radiusKm: number;          // Raggio di impatto
  };
}

// Database eventi predefiniti (Italia)
export const defaultEvents: Omit<PricingEvent, "id">[] = [
  // FESTIVITÀ NAZIONALI
  {
    name: "Capodanno",
    type: "holiday",
    description: "Fine anno, alta domanda per festeggiamenti",
    startDate: new Date(2024, 11, 28), // 28 Dic
    endDate: new Date(2025, 0, 2),     // 2 Gen
    impact: "extreme",
    priceMultiplier: 2.0,
    minStayNights: 3,
    appliesTo: [],
    isRecurring: true,
    recurringPattern: { frequency: "yearly", month: 11, dayStart: 28, dayEnd: 2 },
    source: "system",
  },
  {
    name: "Pasqua",
    type: "holiday",
    description: "Weekend di Pasqua",
    startDate: new Date(2024, 2, 28), // Esempio data
    endDate: new Date(2024, 3, 1),
    impact: "high",
    priceMultiplier: 1.5,
    minStayNights: 2,
    appliesTo: [],
    isRecurring: true,
    source: "system",
  },
  {
    name: "Ferragosto",
    type: "holiday",
    description: "15 Agosto - Picco alta stagione",
    startDate: new Date(2024, 7, 10), // 10-20 Agosto
    endDate: new Date(2024, 7, 20),
    impact: "extreme",
    priceMultiplier: 1.8,
    minStayNights: 7,
    appliesTo: [],
    isRecurring: true,
    recurringPattern: { frequency: "yearly", month: 7, dayStart: 10, dayEnd: 20 },
    source: "system",
  },
  {
    name: "Ponte 25 Aprile",
    type: "holiday",
    description: "Liberazione + 1 Maggio",
    startDate: new Date(2024, 3, 25),
    endDate: new Date(2024, 4, 1),
    impact: "high",
    priceMultiplier: 1.4,
    appliesTo: [],
    isRecurring: true,
    source: "system",
  },
  {
    name: "Ponte 2 Giugno",
    type: "holiday",
    description: "Festa della Repubblica",
    startDate: new Date(2024, 5, 1),
    endDate: new Date(2024, 5, 2),
    impact: "high",
    priceMultiplier: 1.3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
  },

  // EVENTI LOCALI - Toscana
  {
    name: "Carnevale di Viareggio",
    type: "local_festival",
    description: "Famoso carnevale con parate di carri allegorici",
    startDate: new Date(2025, 1, 15), // Febbraio
    endDate: new Date(2025, 2, 5),
    impact: "high",
    priceMultiplier: 1.6,
    minStayNights: 2,
    appliesTo: [],
    isRecurring: true,
    recurringPattern: { frequency: "yearly", month: 1, dayStart: 15, dayEnd: 5 },
    source: "system",
    location: { lat: 43.8667, lng: 10.25, radiusKm: 30 },
  },
  {
    name: "Palio di Siena",
    type: "local_festival",
    description: "Famous horse race - 2 Luglio e 16 Agosto",
    startDate: new Date(2025, 6, 1), // Luglio
    endDate: new Date(2025, 6, 3),
    impact: "extreme",
    priceMultiplier: 2.5,
    minStayNights: 3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.3186, lng: 11.3316, radiusKm: 25 },
  },
  {
    name: "Palio di Siena (Agosto)",
    type: "local_festival",
    description: "Famous horse race - 16 Agosto",
    startDate: new Date(2025, 7, 14), // Agosto
    endDate: new Date(2025, 7, 17),
    impact: "extreme",
    priceMultiplier: 2.5,
    minStayNights: 3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.3186, lng: 11.3316, radiusKm: 25 },
  },
  {
    name: "Luminara di San Ranieri (Pisa)",
    type: "local_festival",
    description: "16 Giugno - illuminazione Lungarni",
    startDate: new Date(2025, 5, 15),
    endDate: new Date(2025, 5, 17),
    impact: "high",
    priceMultiplier: 1.5,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.7228, lng: 10.4017, radiusKm: 15 },
  },

  // EVENTI SPORTIVI
  {
    name: "MotoGP Mugello",
    type: "sports",
    description: "Gran Premio d'Italia",
    startDate: new Date(2025, 4, 30), // Maggio
    endDate: new Date(2025, 5, 2),
    impact: "extreme",
    priceMultiplier: 2.2,
    minStayNights: 3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 44.0023, lng: 11.3714, radiusKm: 40 },
  },
  {
    name: "Maratona di Firenze",
    type: "sports",
    description: "Maratona annuale",
    startDate: new Date(2025, 10, 23),
    endDate: new Date(2025, 10, 24),
    impact: "medium",
    priceMultiplier: 1.3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.7696, lng: 11.2558, radiusKm: 20 },
  },

  // CONCERTI/FESTIVAL (esempi - da aggiornare ogni anno)
  {
    name: "Lucca Comics & Games",
    type: "conference",
    description: "Festival fumetti e gaming",
    startDate: new Date(2025, 9, 30), // Ottobre/Novembre
    endDate: new Date(2025, 10, 3),
    impact: "extreme",
    priceMultiplier: 2.0,
    minStayNights: 2,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.8429, lng: 10.5027, radiusKm: 25 },
  },
  {
    name: "Pistoia Blues",
    type: "concert",
    description: "Festival blues",
    startDate: new Date(2025, 6, 1),
    endDate: new Date(2025, 6, 15),
    impact: "medium",
    priceMultiplier: 1.3,
    appliesTo: [],
    isRecurring: true,
    source: "system",
    location: { lat: 43.9333, lng: 10.9167, radiusKm: 15 },
  },
];

// Calcola il moltiplicatore di prezzo per una data specifica
export function getPriceMultiplierForDate(
  date: Date,
  events: PricingEvent[],
  propertyId: string,
  baseMultiplier: number = 1
): {
  multiplier: number;
  activeEvents: PricingEvent[];
  suggestion: string;
} {
  const activeEvents = events.filter((event) => {
    // Verifica se la data è nel range dell'evento
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    
    // Normalizza anno per eventi ricorrenti
    if (event.isRecurring) {
      eventStart.setFullYear(date.getFullYear());
      eventEnd.setFullYear(date.getFullYear());
      
      // Se l'evento attraversa l'anno nuovo (es. Capodanno)
      if (eventEnd < eventStart) {
        eventEnd.setFullYear(date.getFullYear() + 1);
      }
    }
    
    const isInDateRange = date >= eventStart && date <= eventEnd;
    const appliesToProperty = event.appliesTo.length === 0 || event.appliesTo.includes(propertyId);
    
    return isInDateRange && appliesToProperty;
  });

  if (activeEvents.length === 0) {
    return {
      multiplier: baseMultiplier,
      activeEvents: [],
      suggestion: "Prezzo base - Nessun evento speciale",
    };
  }

  // Prendi il moltiplicatore più alto tra gli eventi attivi
  const maxMultiplier = Math.max(...activeEvents.map((e) => e.priceMultiplier));
  const finalMultiplier = Math.max(baseMultiplier, maxMultiplier);

  // Genera suggerimento
  const eventNames = activeEvents.map((e) => e.name).join(", ");
  const suggestion = activeEvents.length === 1
    ? `${activeEvents[0].name}: +${Math.round((activeEvents[0].priceMultiplier - 1) * 100)}% suggerito`
    : `${activeEvents.length} eventi attivi: ${eventNames}`;

  return {
    multiplier: finalMultiplier,
    activeEvents,
    suggestion,
  };
}

// Suggerisce prezzi per un range di date
export function getPricingSuggestions(
  startDate: Date,
  endDate: Date,
  basePrice: number,
  events: PricingEvent[],
  propertyId: string
): {
  date: Date;
  basePrice: number;
  suggestedPrice: number;
  multiplier: number;
  events: PricingEvent[];
}[] {
  const suggestions = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const { multiplier, activeEvents } = getPriceMultiplierForDate(
      new Date(currentDate),
      events,
      propertyId
    );

    suggestions.push({
      date: new Date(currentDate),
      basePrice,
      suggestedPrice: Math.round(basePrice * multiplier),
      multiplier,
      events: activeEvents,
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return suggestions;
}

// API per fetch eventi esterni (Ticketmaster, Eventbrite, etc.)
export async function fetchExternalEvents(
  lat: number,
  lng: number,
  radiusKm: number = 50
): Promise<Partial<PricingEvent>[]> {
  // Qui integreresti chiamate reali alle API
  // Esempio con Ticketmaster:
  // const response = await fetch(
  //   `https://app.ticketmaster.com/discovery/v2/events.json?apikey=XXX&latlong=${lat},${lng}&radius=${radiusKm}&unit=km`
  // );
  
  // Per ora ritorna array vuoto - da implementare con API key reale
  return [];
}

// Crea un evento custom
export function createCustomEvent(
  name: string,
  startDate: Date,
  endDate: Date,
  priceMultiplier: number,
  appliesTo: string[],
  description?: string
): PricingEvent {
  return {
    id: `custom-${Date.now()}`,
    name,
    type: "custom",
    description,
    startDate,
    endDate,
    impact: priceMultiplier > 1.5 ? "high" : priceMultiplier > 1.2 ? "medium" : "low",
    priceMultiplier,
    appliesTo,
    isRecurring: false,
    source: "user",
  };
}
