import { format, addYears, getYear } from "date-fns";

export type EventType = "holiday" | "local_festival" | "sports" | "custom";
export type ImpactLevel = "low" | "medium" | "high" | "extreme";

export interface PricingEvent {
  id: string;
  name: string;
  type: EventType;
  startDate: Date;
  endDate: Date;
  impact: ImpactLevel;
  priceMultiplier: number;
  isRecurring: boolean;
  description?: string;
  affectedProperties?: string[];
}

export interface BlockedPeriod {
  id: string;
  startDate: Date;
  endDate: Date;
  reason: string;
  propertyId?: string;
}

// Eventi di default predefiniti
export const defaultEvents: Omit<PricingEvent, "id">[] = [
  {
    name: "Capodanno",
    type: "holiday",
    startDate: new Date(2025, 0, 1),
    endDate: new Date(2025, 0, 2),
    impact: "extreme",
    priceMultiplier: 2.0,
    isRecurring: true,
    description: "Festa di Capodanno - Alta stagione",
  },
  {
    name: "Carnevale di Viareggio",
    type: "local_festival",
    startDate: new Date(2025, 1, 15), // 15 Feb
    endDate: new Date(2025, 2, 5),    // 5 Mar
    impact: "high",
    priceMultiplier: 1.6,
    isRecurring: true,
    description: "Famoso carnevale toscano con sfilate e festeggiamenti",
  },
  {
    name: "Pasqua",
    type: "holiday",
    startDate: new Date(2025, 3, 18), // Aprile 2025
    endDate: new Date(2025, 3, 21),
    impact: "high",
    priceMultiplier: 1.5,
    isRecurring: true,
    description: "Weekend di Pasqua",
  },
  {
    name: "Ferragosto",
    type: "holiday",
    startDate: new Date(2025, 7, 10), // 10 Ago
    endDate: new Date(2025, 7, 20),   // 20 Ago
    impact: "extreme",
    priceMultiplier: 1.8,
    isRecurring: true,
    description: "Ferragosto - Picco alta stagione estiva",
  },
  {
    name: "Halloween",
    type: "custom",
    startDate: new Date(2025, 9, 31),
    endDate: new Date(2025, 9, 31),
    impact: "low",
    priceMultiplier: 1.1,
    isRecurring: true,
    description: "Halloween",
  },
  {
    name: "Natale",
    type: "holiday",
    startDate: new Date(2025, 11, 23),
    endDate: new Date(2025, 11, 26),
    impact: "extreme",
    priceMultiplier: 1.9,
    isRecurring: true,
    description: "Natale - Festività natalizie",
  },
  {
    name: "Sant'Agata - Catania",
    type: "local_festival",
    startDate: new Date(2025, 1, 3),
    endDate: new Date(2025, 1, 5),
    impact: "medium",
    priceMultiplier: 1.3,
    isRecurring: true,
    description: "Festa di Sant'Agata a Catania",
  },
  {
    name: "Mille Miglia",
    type: "sports",
    startDate: new Date(2025, 5, 15),
    endDate: new Date(2025, 5, 18),
    impact: "medium",
    priceMultiplier: 1.25,
    isRecurring: true,
    description: "Famoso rally storico automobilistico",
  },
  {
    name: "Palio di Siena",
    type: "local_festival",
    startDate: new Date(2025, 6, 2),
    endDate: new Date(2025, 6, 2),
    impact: "high",
    priceMultiplier: 1.5,
    isRecurring: true,
    description: "Il famoso Palio di Siena",
  },
  {
    name: "Torneo Tennis Roma",
    type: "sports",
    startDate: new Date(2025, 4, 5),
    endDate: new Date(2025, 4, 12),
    impact: "medium",
    priceMultiplier: 1.2,
    isRecurring: true,
    description: "Internazionali d'Italia di Tennis",
  },
];

// Colori per impatto
export const impactColors: Record<ImpactLevel, string> = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-orange-500",
  extreme: "bg-red-500",
};

export const impactColorsLight: Record<ImpactLevel, string> = {
  low: "bg-blue-500/10 border-blue-500/20",
  medium: "bg-yellow-500/10 border-yellow-500/20",
  high: "bg-orange-500/10 border-orange-500/20",
  extreme: "bg-red-500/10 border-red-500/20",
};

export const impactLabels: Record<ImpactLevel, string> = {
  low: "Basso",
  medium: "Medio",
  high: "Alto",
  extreme: "Estremo",
};

// Crea eventi con ID
export function createDefaultEvents(): PricingEvent[] {
  return defaultEvents.map((event, index) => ({
    ...event,
    id: `default-${index}`,
  }));
}

// Ottieni moltiplicatore per una data specifica
export function getMultiplierForDate(date: Date, events: PricingEvent[]): number {
  const year = getYear(date);
  
  const activeEvents = events.filter(event => {
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    
    // Per eventi ricorrenti, aggiusta l'anno
    if (event.isRecurring) {
      eventStart.setFullYear(year);
      eventEnd.setFullYear(year);
    }
    
    return date >= eventStart && date <= eventEnd;
  });
  
  if (activeEvents.length === 0) return 1;
  return Math.max(...activeEvents.map(e => e.priceMultiplier));
}

// Ottieni eventi attivi per una data
export function getActiveEvents(date: Date, events: PricingEvent[]): PricingEvent[] {
  const year = getYear(date);
  
  return events.filter(event => {
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    
    if (event.isRecurring) {
      eventStart.setFullYear(year);
      eventEnd.setFullYear(year);
    }
    
    return date >= eventStart && date <= eventEnd;
  });
}

// Genera date ricorrenti per un anno specifico
export function generateRecurringEventDates(
  event: PricingEvent, 
  targetYear: number
): { start: Date; end: Date } {
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  
  start.setFullYear(targetYear);
  end.setFullYear(targetYear);
  
  return { start, end };
}

// Calcola prezzo con moltiplicatore
export function calculatePrice(
  basePrice: number, 
  date: Date, 
  events: PricingEvent[]
): { price: number; multiplier: number; events: PricingEvent[] } {
  const multiplier = getMultiplierForDate(date, events);
  const activeEvents = getActiveEvents(date, events);
  
  return {
    price: Math.round(basePrice * multiplier),
    multiplier,
    events: activeEvents,
  };
}

// Calcola prezzo per un range di date
export function calculatePriceForRange(
  basePrice: number,
  startDate: Date,
  endDate: Date,
  events: PricingEvent[]
): {
  totalBase: number;
  totalAdjusted: number;
  days: Array<{
    date: Date;
    basePrice: number;
    adjustedPrice: number;
    multiplier: number;
    events: PricingEvent[];
  }>;
} {
  const days: Array<{
    date: Date;
    basePrice: number;
    adjustedPrice: number;
    multiplier: number;
    events: PricingEvent[];
  }> = [];
  
  let totalBase = 0;
  let totalAdjusted = 0;
  
  const current = new Date(startDate);
  while (current < endDate) {
    const { price, multiplier, events: dayEvents } = calculatePrice(basePrice, current, events);
    
    days.push({
      date: new Date(current),
      basePrice,
      adjustedPrice: price,
      multiplier,
      events: dayEvents,
    });
    
    totalBase += basePrice;
    totalAdjusted += price;
    
    current.setDate(current.getDate() + 1);
  }
  
  return { totalBase, totalAdjusted, days };
}
