"use client";

import { useState, useCallback } from "react";
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, Lock, Ban, 
  Unlock, CalendarCheck, Home, Building2, X, Trash2, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, differenceInDays } from "date-fns";
import { it } from "date-fns/locale";
import type { Reservation, CalendarViewType, Property } from "@/types";
import { useCalendar } from "@/hooks/useCalendar";
import { WeekView } from "@/components/calendar/WeekView";
import { MonthView } from "@/components/calendar/MonthView";
import { DayView } from "@/components/calendar/DayView";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, pointerWithin } from "@dnd-kit/core";
import { NewBookingDialog } from "@/components/booking/NewBookingDialog";
import { cn } from "@/lib/utils";

// Colori corretti per piattaforma
const platformColors = {
  booking: { 
    bg: "bg-blue-600", 
    light: "bg-blue-100 dark:bg-blue-900/30", 
    border: "border-blue-600",
    text: "text-blue-600",
    hex: "#2563EB",
    label: "Booking.com"
  },
  airbnb: { 
    bg: "bg-rose-500", 
    light: "bg-rose-100 dark:bg-rose-900/30", 
    border: "border-rose-500",
    text: "text-rose-500",
    hex: "#F43F5E",
    label: "Airbnb"
  },
  expedia: { 
    bg: "bg-amber-500", 
    light: "bg-amber-100 dark:bg-amber-900/30", 
    border: "border-amber-500",
    text: "text-amber-500",
    hex: "#F59E0B",
    label: "Expedia"
  },
  vrbo: { 
    bg: "bg-cyan-600", 
    light: "bg-cyan-100 dark:bg-cyan-900/30", 
    border: "border-cyan-600",
    text: "text-cyan-600",
    hex: "#0891B2",
    label: "VRBO"
  },
  direct: { 
    bg: "bg-emerald-500", 
    light: "bg-emerald-100 dark:bg-emerald-900/30", 
    border: "border-emerald-500",
    text: "text-emerald-500",
    hex: "#10B981",
    label: "Diretta"
  },
  blocked: { 
    bg: "bg-red-500", 
    light: "bg-red-200/60 dark:bg-red-900/40", 
    border: "border-red-500",
    text: "text-red-600",
    hex: "#EF4444",
    label: "Bloccato"
  }
};

// Proprietà di esempio
const mockProperties: Property[] = [
  {
    id: "1",
    name: "Villa sul Mare",
    address: "Via della Spiaggia 123",
    city: "Lecce",
    type: "villa",
    rooms: 4,
    beds: 6,
    maxGuests: 8,
    pricePerNight: 250,
    images: [],
    amenities: ["wifi", "pool", "parking"],
    status: "active",
    platformIds: { booking: "B123", airbnb: "A456" }
  },
  {
    id: "2",
    name: "Appartamento Centro Storico",
    address: "Piazza Duomo 1",
    city: "Lecce",
    type: "apartment",
    rooms: 2,
    beds: 2,
    maxGuests: 4,
    pricePerNight: 120,
    images: [],
    amenities: ["wifi", "ac"],
    status: "active",
    platformIds: { airbnb: "A789" }
  },
  {
    id: "3",
    name: "Loft Design",
    address: "Via Roma 45",
    city: "Milano",
    type: "apartment",
    rooms: 1,
    beds: 1,
    maxGuests: 2,
    pricePerNight: 180,
    images: [],
    amenities: ["wifi", "ac", "gym"],
    status: "active",
    platformIds: { booking: "B456" }
  },
];

// Prenotazioni di prova con colori corretti
const mockReservations: Reservation[] = [
  {
    id: "1",
    propertyId: "1",
    propertyName: "Villa sul Mare",
    guestName: "Marco Rossi",
    guestEmail: "marco@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 2, 15, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1, 11, 0),
    guests: 4,
    totalPrice: 1000,
    channel: "booking",
    status: "confirmed",
    color: platformColors.booking.hex
  },
  {
    id: "2",
    propertyId: "1",
    propertyName: "Villa sul Mare",
    guestName: "Giulia Neri",
    guestEmail: "giulia@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2, 14, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 5, 10, 0),
    guests: 3,
    totalPrice: 1200,
    channel: "airbnb",
    status: "confirmed",
    color: platformColors.airbnb.hex
  },
  {
    id: "3",
    propertyId: "1",
    propertyName: "Villa sul Mare",
    guestName: "Luca Verdi",
    guestEmail: "luca@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 6, 14, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 9, 11, 0),
    guests: 6,
    totalPrice: 1800,
    channel: "direct",
    status: "confirmed",
    color: platformColors.direct.hex
  },
  {
    id: "4",
    propertyId: "2",
    propertyName: "Appartamento Centro Storico",
    guestName: "Anna Bianchi",
    guestEmail: "anna@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 0, 14, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2, 10, 0),
    guests: 2,
    totalPrice: 360,
    channel: "airbnb",
    status: "confirmed",
    color: platformColors.airbnb.hex
  },
  {
    id: "5",
    propertyId: "2",
    propertyName: "Appartamento Centro Storico",
    guestName: "Paolo Gialli",
    guestEmail: "paolo@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 4, 15, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 7, 11, 0),
    guests: 3,
    totalPrice: 420,
    channel: "booking",
    status: "confirmed",
    color: platformColors.booking.hex
  },
  {
    id: "6",
    propertyId: "3",
    propertyName: "Loft Design",
    guestName: "Sofia Russo",
    guestEmail: "sofia@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1, 16, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2, 12, 0),
    guests: 2,
    totalPrice: 540,
    channel: "vrbo",
    status: "confirmed",
    color: platformColors.vrbo.hex
  },
  {
    id: "7",
    propertyId: "3",
    propertyName: "Loft Design",
    guestName: "Davide Blu",
    guestEmail: "davide@email.com",
    checkIn: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 4, 14, 0),
    checkOut: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 6, 10, 0),
    guests: 1,
    totalPrice: 360,
    channel: "expedia",
    status: "confirmed",
    color: platformColors.expedia.hex
  },
];

// Tipo per date bloccate
interface BlockedDate {
  id: string;
  propertyId: string;
  startDate: Date;
  endDate: Date;
  reason?: string;
}

export default function CalendarPage() {
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [draggedReservation, setDraggedReservation] = useState<Reservation | null>(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<BlockedDate | null>(null);
  const [selectionRange, setSelectionRange] = useState<{ start: Date; end: Date; propertyId: string } | null>(null);
  const [dateSelection, setDateSelection] = useState<{ start: Date | null; end: Date | null; propertyId: string | null }>({ 
    start: null, 
    end: null, 
    propertyId: null 
  });
  
  const {
    currentDate,
    view,
    setView,
    selectedReservation,
    setSelectedReservation,
    navigateDate,
    goToToday,
    weekDays,
    getReservationsForWeek,
    getReservationsForMonth
  } = useCalendar({ reservations });

  const weekReservations = getReservationsForWeek();
  const monthReservations = getReservationsForMonth();

  // Giorni del mese corrente per la vista mese semplificata
  const monthDays = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const handleDragStart = (event: DragStartEvent) => {
    const reservation = event.active.data.current?.reservation as Reservation;
    if (reservation) {
      setDraggedReservation(reservation);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedReservation(null);

    if (over && active.id !== over.id) {
      const reservation = active.data.current?.reservation as Reservation;
      const overData = over.data.current as { date?: Date; propertyId?: string } | undefined;
      
      if (reservation && overData?.date && overData?.propertyId) {
        const duration = reservation.checkOut.getTime() - reservation.checkIn.getTime();
        const newCheckIn = new Date(overData.date);
        newCheckIn.setHours(reservation.checkIn.getHours(), reservation.checkIn.getMinutes());
        const newCheckOut = new Date(newCheckIn.getTime() + duration);

        setReservations(prev => prev.map(r => 
          r.id === reservation.id 
            ? { ...r, checkIn: newCheckIn, checkOut: newCheckOut, propertyId: overData.propertyId! }
            : r
        ));
      }
    }
  };

  // Gestione selezione date per prenotazione/blocco
  const handleDateClick = (date: Date, propertyId: string) => {
    // Verifica se la data è già occupata
    const isBlocked = blockedDates.some(b => 
      b.propertyId === propertyId &&
      date >= new Date(b.startDate) && 
      date <= new Date(b.endDate)
    );
    
    const hasReservation = reservations.some(r => 
      r.propertyId === propertyId &&
      date >= new Date(r.checkIn) && 
      date < new Date(r.checkOut)
    );

    if (isBlocked || hasReservation) return;

    if (!dateSelection.start || dateSelection.propertyId !== propertyId) {
      // Inizia nuova selezione
      setDateSelection({ start: date, end: null, propertyId });
    } else if (!dateSelection.end) {
      // Completa selezione
      const start = date < dateSelection.start ? date : dateSelection.start;
      const end = date < dateSelection.start ? dateSelection.start : date;
      
      setDateSelection({ ...dateSelection, end });
      setSelectionRange({ start, end, propertyId });
      setShowActionModal(true);
    } else {
      // Reset e inizia nuova selezione
      setDateSelection({ start: date, end: null, propertyId });
    }
  };

  // Clic su un blocco esistente
  const handleBlockClick = (block: BlockedDate) => {
    setSelectedBlock(block);
  };

  // Elimina un blocco
  const handleDeleteBlock = (blockId: string) => {
    setBlockedDates(prev => prev.filter(b => b.id !== blockId));
    setSelectedBlock(null);
  };

  const handleCreateBooking = (guestName: string) => {
    if (!selectionRange) return;
    
    const property = mockProperties.find(p => p.id === selectionRange.propertyId);
    if (!property) return;

    const nights = differenceInDays(selectionRange.end, selectionRange.start) + 1;
    const newReservation: Reservation = {
      id: Date.now().toString(),
      propertyId: selectionRange.propertyId,
      propertyName: property.name,
      guestName: guestName,
      guestEmail: "",
      checkIn: selectionRange.start,
      checkOut: selectionRange.end,
      guests: 2,
      totalPrice: property.pricePerNight * nights,
      channel: "direct",
      status: "confirmed",
      color: platformColors.direct.hex,
    };
    
    setReservations([...reservations, newReservation]);
    setShowActionModal(false);
    setDateSelection({ start: null, end: null, propertyId: null });
  };

  const handleBlockDates = (reason: string) => {
    if (!selectionRange) return;
    
    const newBlock: BlockedDate = {
      id: `block-${Date.now()}`,
      propertyId: selectionRange.propertyId,
      startDate: selectionRange.start,
      endDate: selectionRange.end,
      reason,
    };
    
    setBlockedDates([...blockedDates, newBlock]);
    setShowBlockModal(false);
    setShowActionModal(false);
    setDateSelection({ start: null, end: null, propertyId: null });
  };

  const handleReservationUpdate = (reservation: Reservation, newStart: Date, newEnd: Date) => {
    setReservations(prev => prev.map(r => 
      r.id === reservation.id 
        ? { ...r, checkIn: newStart, checkOut: newEnd }
        : r
    ));
  };

  // Verifica se una data è selezionata
  const isDateSelected = (date: Date, propertyId: string) => {
    if (dateSelection.propertyId !== propertyId) return false;
    if (dateSelection.start && isSameDay(date, dateSelection.start)) return true;
    if (dateSelection.end && isSameDay(date, dateSelection.end)) return true;
    if (dateSelection.start && dateSelection.end && date > dateSelection.start && date < dateSelection.end) return true;
    return false;
  };

  // Ottieni info per una cella del calendario
  const getCellInfo = (date: Date, propertyId: string) => {
    const reservation = reservations.find(r => 
      r.propertyId === propertyId &&
      date >= new Date(r.checkIn) && 
      date < new Date(r.checkOut)
    );
    
    const blocked = blockedDates.find(b => 
      b.propertyId === propertyId &&
      date >= new Date(b.startDate) && 
      date <= new Date(b.endDate)
    );

    return { reservation, blocked };
  };

  return (
    <DndContext 
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">Calendario Prenotazioni</h1>
            <p className="text-muted-foreground mt-1">
              Gestisci prenotazioni e disponibilità. Seleziona un range di date per prenotare o bloccare.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-background border border-border rounded-xl p-1 shadow-sm">
              <Button variant="ghost" size="icon" onClick={() => navigateDate("prev")} className="rounded-lg">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" onClick={goToToday} className="text-sm font-medium rounded-lg">
                Oggi
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigateDate("next")} className="rounded-lg">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            
            <Tabs 
              value={view} 
              onValueChange={(v) => setView(v as CalendarViewType)} 
              className="bg-background border border-border rounded-xl p-1"
            >
              <TabsList className="bg-transparent">
                <TabsTrigger value="day" className="rounded-lg data-[state=active]:bg-secondary">Giorno</TabsTrigger>
                <TabsTrigger value="week" className="rounded-lg data-[state=active]:bg-secondary">Settimana</TabsTrigger>
                <TabsTrigger value="month" className="rounded-lg data-[state=active]:bg-secondary">Mese</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </motion.div>

        {/* Selection indicator */}
        <AnimatePresence>
          {dateSelection.start && !dateSelection.end && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl text-center"
            >
              <p className="text-sm text-violet-700">
                Data inizio: <strong>{format(dateSelection.start, "dd/MM/yyyy")}</strong> — Clicca la data di fine
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Date Display */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
            <CalendarIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground capitalize">
              {format(currentDate, "MMMM yyyy", { locale: it })}
            </p>
            <p className="text-sm text-muted-foreground">
              {reservations.length} prenotazioni • {blockedDates.length} periodi bloccati
            </p>
          </div>
        </motion.div>

        {/* Calendar Content */}
        <Card className="overflow-hidden border-border shadow-lg">
          <CardContent className="p-0">
            {view === "week" && (
              <WeekView 
                days={weekDays} 
                properties={mockProperties}
                reservations={weekReservations} 
                onReservationClick={setSelectedReservation}
                onCellClick={handleDateClick}
                onRangeSelect={(start, end, propertyId) => {
                  setSelectionRange({ start, end, propertyId });
                  setShowActionModal(true);
                }}
                onReservationUpdate={handleReservationUpdate}
                blockedDates={blockedDates}
                onBlockClick={handleBlockClick}
              />
            )}
            {view === "month" && (
              <MonthView 
                currentDate={currentDate}
                reservations={monthReservations} 
                onReservationClick={setSelectedReservation}
                onCellClick={handleDateClick}
                blockedDates={blockedDates}
                onBlockClick={handleBlockClick}
              />
            )}
            {view === "day" && (
              <DayView 
                currentDate={currentDate}
                reservations={weekReservations} 
                onReservationClick={setSelectedReservation}
                onCellClick={handleDateClick}
                blockedDates={blockedDates}
                onBlockClick={handleBlockClick}
              />
            )}
          </CardContent>
        </Card>

        {/* Legend */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-3 text-sm bg-white dark:bg-slate-900 p-4 rounded-xl border border-border"
        >
          <span className="text-muted-foreground font-medium mr-2">Piattaforme:</span>
          {Object.entries(platformColors).filter(([key]) => key !== 'blocked').map(([key, config]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={cn("w-3 h-3 rounded-full", config.bg)} />
              <span className="text-muted-foreground text-xs">{config.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 ml-4 pl-4 border-l border-border">
            <div className="w-3 h-3 rounded bg-red-200 dark:bg-red-900/50 border border-red-400 border-dashed" />
            <span className="text-muted-foreground text-xs">Bloccato</span>
          </div>
          <div className="ml-auto flex items-center gap-4 text-muted-foreground">
            <span className="text-xs">💡 Seleziona 2 date per prenotare o bloccare</span>
            <span className="text-xs">🖱️ Trascina per spostare prenotazioni</span>
          </div>
        </motion.div>

        {/* Action Modal - Prenota o Blocca - DESIGN MIGLIORATO */}
        <Dialog open={showActionModal} onOpenChange={setShowActionModal}>
          <DialogContent className="max-w-md rounded-2xl p-0 overflow-hidden border-0">
            <div className="p-6 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
                  <CalendarCheck className="w-6 h-6" />
                  Cosa vuoi fare?
                </DialogTitle>
                <DialogDescription className="text-white/80">
                  {selectionRange && (
                    <span className="text-sm">
                      {format(selectionRange.start, "dd MMM", { locale: it })} → {format(selectionRange.end, "dd MMM yyyy", { locale: it })}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
            </div>
            
            <div className="p-6 grid grid-cols-2 gap-4">
              {/* Bottone Prenota */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { 
                  setShowActionModal(false); 
                  setIsCreatingBooking(true); 
                }}
                className="group relative overflow-hidden rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all p-6 text-left"
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-400/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150" />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/25">
                    <CalendarCheck className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-lg mb-1">Prenota</h3>
                  <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70">
                    Crea una prenotazione diretta per questo periodo
                  </p>
                </div>
              </motion.button>

              {/* Bottone Blocca */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { 
                  setShowActionModal(false); 
                  setShowBlockModal(true); 
                }}
                className="group relative overflow-hidden rounded-2xl bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-800 hover:border-red-400 dark:hover:border-red-600 transition-all p-6 text-left"
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-red-400/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150" />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center mb-4 shadow-lg shadow-red-500/25">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-red-700 dark:text-red-400 text-lg mb-1">Blocca</h3>
                  <p className="text-xs text-red-600/70 dark:text-red-400/70">
                    Rendi queste date non disponibili
                  </p>
                </div>
              </motion.button>
            </div>
            
            <div className="px-6 pb-4">
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => {
                  setShowActionModal(false);
                  setDateSelection({ start: null, end: null, propertyId: null });
                }}
              >
                Annulla
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Block Dates Modal */}
        <Dialog open={showBlockModal} onOpenChange={setShowBlockModal}>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-red-500" />
                Blocca Date
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2 text-red-600 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Le date bloccate non saranno prenotabili</span>
                </div>
                <p className="font-medium text-foreground">
                  {selectionRange?.start && format(selectionRange.start, "dd/MM/yyyy")} → {selectionRange?.end && format(selectionRange.end, "dd/MM/yyyy")}
                </p>
              </div>
              <form onSubmit={(e) => { 
                e.preventDefault(); 
                handleBlockDates((e.target as any).reason.value); 
              }}>
                <div>
                  <label className="text-sm font-medium">Motivo (opzionale)</label>
                  <input 
                    name="reason" 
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background" 
                    placeholder="Es. Manutenzione, uso personale..." 
                  />
                </div>
                <div className="flex gap-3 mt-6">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1 rounded-xl" 
                    onClick={() => {
                      setShowBlockModal(false);
                    }}
                  >
                    Annulla
                  </Button>
                  <Button type="submit" variant="destructive" className="flex-1 rounded-xl">
                    <Ban className="w-4 h-4 mr-2" />
                    Blocca Date
                  </Button>
                </div>
              </form>
            </div>
          </DialogContent>
        </Dialog>

        {/* View Block Modal - Dettaglio blocco con eliminazione */}
        <Dialog open={!!selectedBlock} onOpenChange={() => setSelectedBlock(null)}>
          <DialogContent className="max-w-sm rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-red-500" />
                </div>
                Periodo Bloccato
              </DialogTitle>
            </DialogHeader>
            {selectedBlock && (
              <div className="space-y-4 mt-4">
                <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-200 dark:border-red-800">
                  <p className="text-sm text-muted-foreground mb-1">Periodo</p>
                  <p className="font-semibold text-lg">
                    {format(new Date(selectedBlock.startDate), "dd MMM yyyy", { locale: it })} → {format(new Date(selectedBlock.endDate), "dd MMM yyyy", { locale: it })}
                  </p>
                  {selectedBlock.reason && (
                    <div className="mt-3 pt-3 border-t border-red-200 dark:border-red-800">
                      <p className="text-sm text-muted-foreground mb-1">Motivo</p>
                      <p className="text-sm">{selectedBlock.reason}</p>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1 rounded-xl"
                    onClick={() => setSelectedBlock(null)}
                  >
                    Chiudi
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="flex-1 rounded-xl"
                    onClick={() => handleDeleteBlock(selectedBlock.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Elimina Blocco
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Reservation Detail Dialog */}
        <Dialog open={!!selectedReservation} onOpenChange={() => setSelectedReservation(null)}>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">Dettaglio Prenotazione</DialogTitle>
            </DialogHeader>
            {selectedReservation && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${selectedReservation.color} 0%, ${selectedReservation.color}dd 100%)` }}
                  >
                    {selectedReservation.guestName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">{selectedReservation.guestName}</h3>
                    <p className="text-muted-foreground">{selectedReservation.guestEmail}</p>
                    <p className="text-xs text-muted-foreground mt-1">{selectedReservation.propertyName || `Proprietà #${selectedReservation.propertyId}`}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary p-4 rounded-xl">
                    <p className="text-xs text-muted-foreground uppercase font-medium">Check-in</p>
                    <p className="font-semibold text-foreground">{format(selectedReservation.checkIn, "dd/MM/yyyy")}</p>
                    <p className="text-sm text-muted-foreground">{format(selectedReservation.checkIn, "HH:mm")}</p>
                  </div>
                  <div className="bg-secondary p-4 rounded-xl">
                    <p className="text-xs text-muted-foreground uppercase font-medium">Check-out</p>
                    <p className="font-semibold text-foreground">{format(selectedReservation.checkOut, "dd/MM/yyyy")}</p>
                    <p className="text-sm text-muted-foreground">{format(selectedReservation.checkOut, "HH:mm")}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-muted-foreground">Proprietà</span>
                    <span className="font-medium">{selectedReservation.propertyName || `Proprietà #${selectedReservation.propertyId}`}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-muted-foreground">Ospiti</span>
                    <span className="font-medium">{selectedReservation.guests} persone</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-muted-foreground">Piattaforma</span>
                    <Badge 
                      className={cn(
                        "text-white border-0",
                        selectedReservation.channel === 'booking' && "bg-blue-600",
                        selectedReservation.channel === 'airbnb' && "bg-rose-500",
                        selectedReservation.channel === 'expedia' && "bg-amber-500",
                        selectedReservation.channel === 'vrbo' && "bg-cyan-600",
                        selectedReservation.channel === 'direct' && "bg-emerald-500",
                      )}
                    >
                      {platformColors[selectedReservation.channel as keyof typeof platformColors]?.label || selectedReservation.channel}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Totale</span>
                    <span className="font-bold text-xl text-foreground">€{selectedReservation.totalPrice}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setSelectedReservation(null)}>
                    Chiudi
                  </Button>
                </div>
              </motion.div>
            )}
          </DialogContent>
        </Dialog>

        {/* Create Booking Dialog */}
        <NewBookingDialog
          open={isCreatingBooking}
          onOpenChange={setIsCreatingBooking}
          onSave={(booking) => {
            const newReservation: Reservation = {
              id: Date.now().toString(),
              guestName: booking.guestName || "",
              guestEmail: booking.guestEmail || "",
              checkIn: booking.checkIn || new Date(),
              checkOut: booking.checkOut || new Date(),
              propertyId: booking.propertyId || selectionRange?.propertyId || "",
              propertyName: booking.propertyName || "",
              guests: booking.guests || 2,
              totalPrice: booking.totalPrice || 0,
              channel: "direct",
              status: "confirmed",
              color: platformColors.direct.hex,
            };
            setReservations(prev => [...prev, newReservation]);
            setSelectionRange(null);
            setDateSelection({ start: null, end: null, propertyId: null });
          }}
          initialData={selectionRange ? {
            checkIn: selectionRange.start,
            checkOut: selectionRange.end,
            propertyId: selectionRange.propertyId,
            propertyName: mockProperties.find(p => p.id === selectionRange.propertyId)?.name,
          } : undefined}
          properties={mockProperties.map(p => ({ id: p.id, name: p.name, pricePerNight: p.pricePerNight, maxGuests: p.maxGuests }))}
        />
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {draggedReservation ? (
          <div 
            className="px-6 py-3 rounded-xl text-white shadow-2xl text-base font-bold whitespace-nowrap transform rotate-1"
            style={{ 
              background: `linear-gradient(135deg, ${draggedReservation.color} 0%, ${draggedReservation.color}dd 100%)`,
              boxShadow: `
                0 25px 50px -12px ${draggedReservation.color}60,
                0 0 0 1px rgba(255,255,255,0.2) inset,
                0 -2px 0 rgba(0,0,0,0.2) inset
              `,
              textShadow: '0 1px 2px rgba(0,0,0,0.3)'
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                {draggedReservation.guestName.charAt(0)}
              </div>
              <div>
                <p>{draggedReservation.guestName}</p>
                <p className="text-xs text-white/70 font-normal">
                  {format(draggedReservation.checkIn, 'dd/MM')} → {format(draggedReservation.checkOut, 'dd/MM')}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
