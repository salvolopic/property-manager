"use client";

import type { Reservation } from "@/types";
import { format, isSameDay } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DraggableBooking } from "./DraggableBooking";
import { motion } from "framer-motion";
import { CalendarDays, Lock, AlertCircle } from "lucide-react";

interface BlockedDate {
  id: string;
  propertyId: string;
  startDate: Date;
  endDate: Date;
  reason?: string;
}

interface DayViewProps {
  currentDate: Date;
  reservations: Reservation[];
  onReservationClick: (reservation: Reservation) => void;
  onCellClick?: (date: Date, propertyId?: string) => void;
  blockedDates?: BlockedDate[];
  onBlockClick?: (block: BlockedDate) => void;
}

const hours = Array.from({ length: 14 }, (_, i) => i + 8);

export function DayView({ currentDate, reservations, onReservationClick, onCellClick, blockedDates = [], onBlockClick }: DayViewProps) {
  // Verifica se il giorno è bloccato
  const dayBlock = blockedDates.find(b => 
    currentDate >= new Date(b.startDate) && 
    currentDate <= new Date(b.endDate)
  );
  const isBlocked = !!dayBlock;
  
  const dayReservations = reservations.filter(reservation => 
    isSameDay(reservation.checkIn, currentDate) || 
    isSameDay(reservation.checkOut, currentDate) ||
    (currentDate > reservation.checkIn && currentDate < reservation.checkOut)
  );

  const getReservationsForHour = (hour: number) => {
    return dayReservations.filter(reservation => {
      const checkInHour = reservation.checkIn.getHours();
      return checkInHour === hour || (currentDate > reservation.checkIn && hour === 8);
    });
  };

  return (
    <div className="p-4">
      {/* Day Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white px-6 py-3 rounded-2xl shadow-lg shadow-violet-500/25">
          <CalendarDays className="w-5 h-5" />
          <h3 className="text-xl font-bold capitalize">
            {format(currentDate, 'EEEE d MMMM yyyy', { locale: it })}
          </h3>
        </div>
        
        {isBlocked ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-xl cursor-pointer hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
            onClick={() => dayBlock && onBlockClick?.(dayBlock)}
          >
            <Lock className="w-4 h-4 text-red-500" />
            <span className="text-red-600 dark:text-red-400 font-semibold">GIORNO BLOCCATO</span>
            {dayBlock?.reason && (
              <span className="text-red-500/70 text-sm ml-2">- {dayBlock.reason}</span>
            )}
            <AlertCircle className="w-4 h-4 text-red-400 ml-2" />
          </motion.div>
        ) : (
          <p className="text-muted-foreground mt-3 font-medium">
            {dayReservations.length} prenotazioni
          </p>
        )}
      </motion.div>

      {/* Hours */}
      <div className="space-y-2">
        {hours.map((hour, index) => {
          const hourReservations = getReservationsForHour(hour);
          
          return (
            <motion.div 
              key={hour} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="flex gap-4"
            >
              <div className="w-20 text-right text-sm text-muted-foreground pt-4 font-semibold">
                {hour}:00
              </div>
              <div 
                className={cn(
                  "flex-1 min-h-[100px] border-l-2 rounded-r-xl p-4 transition-colors relative",
                  isBlocked 
                    ? "bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700 cursor-pointer hover:bg-red-200 dark:hover:bg-red-900/30" 
                    : "bg-secondary/50 hover:bg-violet-50/30 border-border cursor-pointer"
                )}
                onClick={() => isBlocked ? dayBlock && onBlockClick?.(dayBlock) : onCellClick?.(currentDate, "1")}
              >
                {isBlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-50/50 dark:bg-red-900/10 rounded-r-xl pointer-events-none">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-red-200 dark:bg-red-800 rounded-lg">
                      <Lock className="w-4 h-4 text-red-600 dark:text-red-300" />
                      <span className="text-sm font-bold text-red-600 dark:text-red-300">BLOCCATO</span>
                    </div>
                  </div>
                )}
                {hourReservations.length > 0 && !isBlocked ? (
                  <div className="space-y-2">
                    {hourReservations.map((reservation) => (
                      <DraggableBooking 
                        key={reservation.id} 
                        reservation={reservation} 
                        onClick={onReservationClick}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground/50 text-sm">
                    <span className={cn(
                      "px-4 py-2 rounded-lg",
                      isBlocked ? "opacity-0" : "bg-secondary"
                    )}>
                      Nessuna prenotazione
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
