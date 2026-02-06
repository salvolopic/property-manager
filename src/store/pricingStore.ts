import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  PricingEvent,
  defaultEvents,
  getPriceMultiplierForDate,
  getPricingSuggestions,
  createCustomEvent,
} from "@/lib/pricing/events";

interface PricingState {
  events: PricingEvent[];
  isLoading: boolean;
  
  // Actions
  addEvent: (event: Omit<PricingEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<PricingEvent>) => void;
  deleteEvent: (id: string) => void;
  importEvents: (events: PricingEvent[]) => void;
  
  // Getters
  getActiveEventsForDate: (date: Date, propertyId: string) => PricingEvent[];
  getPriceMultiplier: (date: Date, propertyId: string) => number;
  getSuggestions: (startDate: Date, endDate: Date, basePrice: number, propertyId: string) => ReturnType<typeof getPricingSuggestions>;
  getEventsByType: (type: PricingEvent["type"]) => PricingEvent[];
  getUpcomingEvents: (days: number) => PricingEvent[];
  
  // Computed property
  totalRevenuePotential: number;
}

// Genera ID univoci per gli eventi default
const eventsWithIds: PricingEvent[] = defaultEvents.map((e, idx) => ({
  ...e,
  id: `system-${idx}`,
}));

export const usePricingStore = create<PricingState>()(
  persist(
    (set, get) => ({
      events: eventsWithIds,
      isLoading: false,

      addEvent: (event) => {
        const newEvent: PricingEvent = {
          ...event,
          id: `evt-${Date.now()}`,
        };
        set((state) => ({
          events: [...state.events, newEvent],
        }));
      },

      updateEvent: (id, updates) => {
        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
        }));
      },

      deleteEvent: (id) => {
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        }));
      },

      importEvents: (newEvents) => {
        set((state) => ({
          events: [...state.events, ...newEvents],
        }));
      },

      getActiveEventsForDate: (date, propertyId) => {
        const { activeEvents } = getPriceMultiplierForDate(
          date,
          get().events,
          propertyId
        );
        return activeEvents;
      },

      getPriceMultiplier: (date, propertyId) => {
        const { multiplier } = getPriceMultiplierForDate(
          date,
          get().events,
          propertyId
        );
        return multiplier;
      },

      getSuggestions: (startDate, endDate, basePrice, propertyId) => {
        return getPricingSuggestions(
          startDate,
          endDate,
          basePrice,
          get().events,
          propertyId
        );
      },

      getEventsByType: (type) => {
        return get().events.filter((e) => e.type === type);
      },

      getUpcomingEvents: (days) => {
        const now = new Date();
        const future = new Date();
        future.setDate(future.getDate() + days);
        
        return get().events.filter((e) => {
          const eventStart = new Date(e.startDate);
          return eventStart >= now && eventStart <= future;
        });
      },

      get totalRevenuePotential() {
        // Calcolo semplice: somma di tutti i moltiplicatori sugli eventi
        const total = get().events.reduce((sum, e) => sum + (e.priceMultiplier - 1) * 100, 0);
        return total;
      },
    }),
    {
      name: "pricing-storage",
    }
  )
);
