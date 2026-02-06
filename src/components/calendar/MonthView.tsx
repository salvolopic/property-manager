"use client";

import type { Reservation } from "@/types";
import { format, isSameDay, isToday, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isWeekend } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DraggableBooking } from "./DraggableBooking";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, ChevronRight, Lock } from "lucide-react";

interface BlockedDate {
  id: string;
  propertyId: string;
  startDate: Date;
  endDate: Date;
  reason?: string;
}

interface MonthViewProps {
  currentDate: Date;
  reservations: Reservation[];
  onReservationClick: (reservation: Reservation) => void;
  onCellClick?: (date: Date, propertyId?: string) => void;
  blockedDates?: BlockedDate[];
  onBlockClick?: (block: BlockedDate) => void;
}

export function MonthView({ currentDate, reservations, onReservationClick, onCellClick, blockedDates = [], onBlockClick }: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = getDay(monthStart);
  const paddingDays = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

  const getReservationsForDay = (day: Date) => {
    return reservations.filter(reservation =>
      isSameDay(reservation.checkIn, day) ||
      isSameDay(reservation.checkOut, day) ||
      (day > reservation.checkIn && day < reservation.checkOut)
    );
  };

  const weekDays = [
    { short: 'Lun', full: 'Lunedì' },
    { short: 'Mar', full: 'Martedì' },
    { short: 'Mer', full: 'Mercoledì' },
    { short: 'Gio', full: 'Giovedì' },
    { short: 'Ven', full: 'Venerdì' },
    { short: 'Sab', full: 'Sabato' },
    { short: 'Dom', full: 'Domenica' }
  ];

  const totalReservations = reservations.length;
  const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length;

  return (
    <div className="p-6">
      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-6 mb-6 p-4 bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 dark:from-violet-500/20 dark:to-fuchsia-500/20 rounded-2xl border border-violet-200/50 dark:border-violet-700/30"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{totalReservations}</p>
            <p className="text-xs text-violet-600/70 dark:text-violet-400/70 font-medium">Prenotazioni</p>
          </div>
        </div>
        <div className="h-10 w-px bg-border" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm text-emerald-600/80 dark:text-emerald-400/80">
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{confirmedReservations}</span> confermate
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-sm text-amber-600/80 dark:text-amber-400/80">
            <span className="font-bold text-amber-600 dark:text-amber-400">{totalReservations - confirmedReservations}</span> in attesa
          </span>
        </div>
      </motion.div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-3 mb-4">
        {weekDays.map((day, index) => (
          <motion.div
            key={day.short}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "text-center py-3 rounded-xl",
              index >= 5
                ? "bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 dark:from-violet-500/20 dark:to-fuchsia-500/20 border border-violet-200/30 dark:border-violet-700/20"
                : "bg-secondary/50 border border-border/50"
            )}
          >
            <p className={cn(
              "text-xs font-bold uppercase tracking-wider",
              index >= 5 ? "text-violet-600 dark:text-violet-400" : "text-muted-foreground"
            )}>
              {day.short}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-3">
        {/* Padding days */}
        {Array.from({ length: paddingDays }).map((_, i) => (
          <motion.div
            key={`padding-${i}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-[140px] bg-secondary/20 rounded-2xl border border-dashed border-border/30"
          />
        ))}

        {/* Actual days */}
        {days.map((day, index) => {
          const dayReservations = getReservationsForDay(day);
          const isWeekendDay = isWeekend(day);
          const hasReservations = dayReservations.length > 0;
          
          // Verifica se ci sono date bloccate (per proprietà di default "1")
          const dayBlock = blockedDates.find(b => 
            day >= new Date(b.startDate) && 
            day <= new Date(b.endDate)
          );
          const isBlocked = !!dayBlock;

          return (
            <motion.div
              key={day.toISOString()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.01, type: "spring", stiffness: 300 }}
              whileHover={{ scale: 1.02, zIndex: 10 }}
              className="relative"
              onClick={() => isBlocked ? onBlockClick?.(dayBlock) : onCellClick?.(day, "1")}
            >
              <div
                className={cn(
                  "min-h-[140px] p-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer",
                  "group overflow-hidden relative",
                  isToday(day)
                    ? "bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-background border-violet-400/50 shadow-lg shadow-violet-500/10 ring-2 ring-violet-400/30 ring-offset-2 ring-offset-background"
                    : isBlocked
                      ? "bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700 border-dashed hover:bg-red-200 dark:hover:bg-red-900/50"
                      : isWeekendDay
                        ? "bg-gradient-to-br from-violet-500/5 to-background border-border hover:border-violet-300/50 hover:shadow-md"
                        : "bg-card border-border hover:border-violet-300/50 hover:shadow-md"
                )}
                style={hasReservations && !isToday(day) && !isBlocked ? { borderLeftWidth: '4px', borderLeftColor: dayReservations[0]?.color } : undefined}
              >
                {/* Badge Bloccato */}
                {isBlocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="flex items-center gap-1 px-2 py-1 bg-red-200 dark:bg-red-800 rounded-lg">
                      <Lock className="w-3 h-3 text-red-600 dark:text-red-300" />
                      <span className="text-[10px] font-bold text-red-600 dark:text-red-300 uppercase">Bloccato</span>
                    </div>
                    {dayBlock.reason && (
                      <span className="text-[9px] text-red-500/70 mt-1 text-center px-2 truncate max-w-full">
                        {dayBlock.reason}
                      </span>
                    )}
                  </div>
                )}
                {/* Day number */}
                <div className="flex items-start justify-between mb-2">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                      "transition-all duration-200",
                      isToday(day)
                        ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/30"
                        : isWeekendDay
                          ? "text-violet-600 dark:text-violet-400 group-hover:bg-violet-500/10"
                          : "text-foreground group-hover:bg-secondary"
                    )}
                  >
                    {format(day, 'd')}
                  </motion.div>

                  {hasReservations && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                        dayReservations.length > 2
                          ? "bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30"
                          : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                      )}
                    >
                      {dayReservations.length}
                    </motion.div>
                  )}
                </div>

                {/* Reservations */}
                <AnimatePresence>
                  <div className="space-y-1.5">
                    {dayReservations.slice(0, 2).map((reservation, idx) => (
                      <motion.div
                        key={reservation.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onReservationClick(reservation);
                        }}
                      >
                        <div
                          className="px-2 py-1 rounded-md text-[10px] font-medium truncate cursor-pointer hover:opacity-90 transition-all border border-white/20 dark:border-white/10 shadow-sm"
                          style={{ 
                            backgroundColor: reservation.color + '20',
                            borderLeft: `3px solid ${reservation.color}`,
                            color: reservation.color
                          }}
                        >
                          {reservation.guestName.split(' ')[0]}
                        </div>
                      </motion.div>
                    ))}

                    {dayReservations.length > 2 && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        whileHover={{ scale: 1.02, x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCellClick?.(day);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between",
                          "text-[11px] font-semibold text-violet-600 dark:text-violet-400",
                          "px-2 py-1 rounded-lg",
                          "bg-violet-500/10 hover:bg-violet-500/20 dark:bg-violet-500/20 dark:hover:bg-violet-500/30 border border-violet-500/20",
                          "transition-all duration-200"
                        )}
                      >
                        <span>+{dayReservations.length - 2} altre</span>
                        <ChevronRight className="w-3 h-3" />
                      </motion.button>
                    )}
                  </div>
                </AnimatePresence>

                {/* Empty state */}
                {!hasReservations && (
                  <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-muted-foreground font-medium">Disponibile</span>
                  </div>
                )}

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 flex items-center justify-center gap-6 text-xs text-muted-foreground"
      >
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600" />
          <span>Oggi</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/30" />
          <span>Disponibile</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500/20 border border-red-500/30" />
          <span>Alta occupazione</span>
        </div>
      </motion.div>
    </div>
  );
}
