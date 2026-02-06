"use client";

import type { Reservation, Property } from "@/types";
import { format, isSameDay, isToday, addDays } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useState, useCallback, useEffect, useRef } from "react";
import { User, Euro, GripVertical, Lock } from "lucide-react";
import { useDraggable, useDndMonitor } from "@dnd-kit/core";

interface BlockedDate {
  id: string;
  propertyId: string;
  startDate: Date;
  endDate: Date;
  reason?: string;
}

interface WeekViewProps {
  days: Date[];
  properties: Property[];
  reservations: Reservation[];
  onReservationClick: (reservation: Reservation) => void;
  onCellClick?: (date: Date, propertyId: string) => void;
  onRangeSelect?: (start: Date, end: Date, propertyId: string) => void;
  onReservationUpdate?: (reservation: Reservation, newStart: Date, newEnd: Date, newPropertyId?: string) => void;
  blockedDates?: BlockedDate[];
  onBlockClick?: (block: BlockedDate) => void;
}

// Componente Booking Bar 3D con Drag & Resize
function BookingBar3D({
  reservation,
  left,
  width,
  onClick,
  index,
  days,
  onUpdate,
}: {
  reservation: Reservation;
  left: number;
  width: number;
  onClick: () => void;
  index: number;
  days: Date[];
  onUpdate?: (reservation: Reservation, newStart: Date, newEnd: Date) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [resizeMode, setResizeMode] = useState<"move" | "resize-left" | "resize-right" | null>(null);
  const [tempLeft, setTempLeft] = useState(left);
  const [tempWidth, setTempWidth] = useState(width);
  const containerRef = useRef<HTMLDivElement>(null);

  // Colori piattaforme con gradiente
  const getGradient = (color: string) => {
    const gradients: Record<string, string> = {
      // Booking.com - Blu
      "#2563EB": "from-blue-600 via-blue-700 to-blue-800",
      "#003580": "from-blue-600 via-blue-700 to-blue-800",
      // Airbnb - Rosa/Rosso
      "#F43F5E": "from-rose-500 via-rose-600 to-rose-700",
      "#FF5A5F": "from-rose-500 via-rose-600 to-rose-700",
      // Expedia - Giallo/Arancione
      "#F59E0B": "from-amber-500 via-amber-600 to-amber-700",
      // VRBO - Ciano
      "#0891B2": "from-cyan-600 via-cyan-700 to-cyan-800",
      // Diretta - Verde Smeraldo
      "#10B981": "from-emerald-500 via-emerald-600 to-emerald-700",
      // Fallback
      "#8B5CF6": "from-violet-500 via-violet-600 to-violet-700",
      "#3B82F6": "from-blue-500 via-blue-600 to-blue-700",
      "#EF4444": "from-rose-500 via-rose-600 to-rose-700",
      "#6366F1": "from-indigo-500 via-indigo-600 to-indigo-700",
      "#14B8A6": "from-teal-500 via-teal-600 to-teal-700",
    };
    return gradients[color] || "from-violet-500 via-violet-600 to-violet-700";
  };

  const gradient = getGradient(reservation.color || "#8B5CF6");

  // Gestione drag manuale per resize
  const handleMouseDown = (e: React.MouseEvent, mode: "move" | "resize-left" | "resize-right") => {
    e.stopPropagation();
    e.preventDefault();
    setResizeMode(mode);
    setIsDragging(true);
    
    const startX = e.clientX;
    const startLeft = tempLeft;
    const startWidth = tempWidth;
    const cellWidth = containerRef.current?.parentElement?.clientWidth ? 
      containerRef.current.parentElement.clientWidth / 7 : 100;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaDays = Math.round(deltaX / cellWidth);

      if (mode === "move") {
        const newLeft = Math.max(0, Math.min(100 - startWidth, startLeft + (deltaX / containerRef.current!.parentElement!.clientWidth) * 100));
        setTempLeft(newLeft);
      } else if (mode === "resize-left") {
        const newLeft = Math.max(0, startLeft + (deltaX / containerRef.current!.parentElement!.clientWidth) * 100);
        const newWidth = Math.max(10, startWidth - (deltaX / containerRef.current!.parentElement!.clientWidth) * 100);
        if (newWidth > 5) {
          setTempLeft(newLeft);
          setTempWidth(newWidth);
        }
      } else if (mode === "resize-right") {
        const newWidth = Math.max(10, Math.min(100 - startLeft, startWidth + (deltaX / containerRef.current!.parentElement!.clientWidth) * 100));
        setTempWidth(newWidth);
      }
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      setIsDragging(false);
      setResizeMode(null);
      
      // Calcola i nuovi giorni in base alla posizione finale
      const containerWidth = containerRef.current?.parentElement?.clientWidth || 1;
      const dayWidth = containerWidth / 7;
      
      const startDayIndex = Math.round((tempLeft / 100) * 7);
      const durationDays = Math.max(1, Math.round((tempWidth / 100) * 7));
      const endDayIndex = startDayIndex + durationDays - 1;
      
      const newStart = days[Math.max(0, Math.min(6, startDayIndex))];
      const newEnd = days[Math.max(0, Math.min(6, endDayIndex))];
      
      if (newStart && newEnd && onUpdate) {
        onUpdate(reservation, newStart, newEnd);
      }
      
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // Reset temp values quando cambiano le props
  useEffect(() => {
    if (!isDragging) {
      setTempLeft(left);
      setTempWidth(width);
    }
  }, [left, width, isDragging]);

  return (
    <motion.div
      ref={containerRef}
      key={reservation.id}
      data-booking
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.08,
        type: "spring",
        stiffness: 300,
        damping: 20,
      }}
      className={cn(
        "absolute top-1/2 -translate-y-1/2 select-none group",
        "rounded-xl overflow-hidden",
        isDragging ? "cursor-grabbing z-50" : "cursor-pointer"
      )}
      style={{
        left: `${tempLeft}%`,
        width: `calc(${tempWidth}% - 12px)`,
        margin: "0 6px",
        height: "44px",
        zIndex: isHovered || isDragging ? 50 : 10,
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {/* Resize handle sinistro */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-4 z-20 cursor-w-resize flex items-center justify-center",
          "opacity-0 group-hover:opacity-100 transition-opacity",
          isDragging && resizeMode === "resize-left" && "opacity-100"
        )}
        onMouseDown={(e) => handleMouseDown(e, "resize-left")}
      >
        <div className="w-1 h-6 bg-white/50 rounded-full" />
      </div>

      {/* Resize handle destro */}
      <div
        className={cn(
          "absolute right-0 top-0 bottom-0 w-4 z-20 cursor-e-resize flex items-center justify-center",
          "opacity-0 group-hover:opacity-100 transition-opacity",
          isDragging && resizeMode === "resize-right" && "opacity-100"
        )}
        onMouseDown={(e) => handleMouseDown(e, "resize-right")}
      >
        <div className="w-1 h-6 bg-white/50 rounded-full" />
      </div>

      {/* Area centrale per spostare */}
      <div
        className={cn(
          "absolute inset-x-4 top-0 bottom-0 z-10",
          isDragging && resizeMode === "move" ? "cursor-grabbing" : "cursor-grab"
        )}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            handleMouseDown(e, "move");
          }
        }}
        onClick={(e) => {
          if (!isDragging) onClick();
        }}
      >
        {/* Ombra 3D esterna */}
        <div
          className="absolute inset-0 rounded-xl -z-10"
          style={{
            boxShadow: `
              0 4px 6px -1px ${reservation.color}40,
              0 10px 20px -3px ${reservation.color}30,
              0 20px 40px -5px ${reservation.color}20,
              inset 0 1px 0 rgba(255,255,255,0.4),
              inset 0 -1px 0 rgba(0,0,0,0.2)
            `,
            transform: "translateY(2px)",
          }}
        />

        {/* Background principale con gradiente */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-b rounded-xl",
            gradient
          )}
        />

        {/* Highlight superiore (luce 3D) */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <div className="absolute inset-x-2 top-[2px] h-[1px] bg-white/30 rounded-full" />

        {/* Shine effect animato */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 rounded-xl"
          initial={{ x: "-200%" }}
          animate={isHovered ? { x: "200%" } : { x: "-200%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />

        {/* Pattern texture sottile */}
        <div
          className="absolute inset-0 opacity-10 rounded-xl"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(255,255,255,0.1) 10px,
              rgba(255,255,255,0.1) 20px
            )`,
          }}
        />

        {/* Contenuto */}
        <div className="relative h-full flex items-center px-3 gap-2">
          {/* Avatar/Icona */}
          <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-inner flex-shrink-0">
            <User className="w-3.5 h-3.5 text-white" />
          </div>

          {/* Info testo */}
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-xs truncate drop-shadow-md">
              {reservation.guestName}
            </p>
            <p className="text-white/80 text-[10px] truncate flex items-center gap-1">
              <Euro className="w-3 h-3" />
              {reservation.totalPrice || "--"}
            </p>
          </div>

          {/* Indicator stato - pallino verde se confirmed */}
          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] flex-shrink-0" />
        </div>

        {/* Bordo inferiore scuro per effetto 3D */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-black/20 via-black/30 to-black/20 rounded-b-xl" />
      </div>

      {/* Glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        animate={
          isHovered || isDragging
            ? {
                boxShadow: `
                0 0 20px ${reservation.color}60,
                0 0 40px ${reservation.color}40,
                0 0 60px ${reservation.color}20
              `,
              }
            : { boxShadow: "none" }
        }
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  );
}

export function WeekView({
  days,
  properties,
  reservations,
  onReservationClick,
  onCellClick,
  onRangeSelect,
  onReservationUpdate,
  blockedDates = [],
  onBlockClick,
}: WeekViewProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<{
    date: Date;
    propertyId: string;
    dayIndex: number;
  } | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    date: Date;
    propertyId: string;
    dayIndex: number;
  } | null>(null);

  const getReservationsForProperty = (propertyId: string) => {
    return reservations.filter((r) => r.propertyId === propertyId);
  };

  const isInSelection = useCallback(
    (dayIndex: number, propertyId: string): boolean => {
      if (!isSelecting || !selectionStart || !hoveredCell) return false;
      if (selectionStart.propertyId !== propertyId) return false;
      const minIdx = Math.min(selectionStart.dayIndex, hoveredCell.dayIndex);
      const maxIdx = Math.max(selectionStart.dayIndex, hoveredCell.dayIndex);
      return dayIndex >= minIdx && dayIndex <= maxIdx;
    },
    [isSelecting, selectionStart, hoveredCell]
  );

  const handleMouseDown = (
    date: Date,
    propertyId: string,
    dayIndex: number,
    e: React.MouseEvent
  ) => {
    if ((e.target as HTMLElement).closest("[data-booking]")) return;
    e.preventDefault();
    setIsSelecting(true);
    setSelectionStart({ date, propertyId, dayIndex });
    setHoveredCell({ date, propertyId, dayIndex });
  };

  const handleMouseEnter = (
    date: Date,
    propertyId: string,
    dayIndex: number
  ) => {
    if (isSelecting && selectionStart?.propertyId === propertyId) {
      setHoveredCell({ date, propertyId, dayIndex });
    }
  };

  const handleMouseUp = useCallback(() => {
    if (isSelecting && selectionStart && hoveredCell) {
      const minIdx = Math.min(selectionStart.dayIndex, hoveredCell.dayIndex);
      const maxIdx = Math.max(selectionStart.dayIndex, hoveredCell.dayIndex);
      onRangeSelect?.(days[minIdx], days[maxIdx], selectionStart.propertyId);
    }
    setIsSelecting(false);
    setSelectionStart(null);
    setHoveredCell(null);
  }, [isSelecting, selectionStart, hoveredCell, days, onRangeSelect]);

  useEffect(() => {
    if (isSelecting) {
      document.addEventListener("mouseup", handleMouseUp);
      return () => document.removeEventListener("mouseup", handleMouseUp);
    }
  }, [isSelecting, handleMouseUp]);

  return (
    <div className="bg-background rounded-2xl shadow-lg border border-border overflow-hidden">
      {/* Header giorni */}
      <div className="grid grid-cols-[220px_1fr] border-b border-border/60 bg-secondary/50">
        <div className="p-4 flex items-center border-r border-border/60">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Proprietà
          </span>
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, index) => (
            <motion.div
              key={day.toISOString()}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={cn(
                "py-4 px-2 text-center border-l border-border/40 first:border-l-0",
                isToday(day) && "bg-violet-100/50 dark:bg-violet-900/20"
              )}
            >
              <p
                className={cn(
                  "text-xs font-medium uppercase tracking-wide",
                  isToday(day) ? "text-violet-600" : "text-muted-foreground"
                )}
              >
                {format(day, "EEE", { locale: it })}
              </p>
              <p
                className={cn(
                  "text-xl font-bold mt-1",
                  isToday(day) ? "text-violet-600" : "text-foreground"
                )}
              >
                {format(day, "d")}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Righe proprietà */}
      <div className="divide-y divide-border">
        {properties.map((property, propIndex) => {
          const propertyReservations = getReservationsForProperty(property.id);
          return (
            <motion.div
              key={property.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: propIndex * 0.05 }}
              className="grid grid-cols-[220px_1fr] hover:bg-secondary/50 transition-colors"
            >
              {/* Nome proprietà */}
              <div className="p-4 border-r border-border/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-muted flex items-center justify-center shadow-inner">
                  <span className="text-lg font-bold text-foreground">
                    {property.name.charAt(0)}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground text-sm truncate">
                    {property.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {propertyReservations.length} prenotazioni
                  </p>
                </div>
              </div>

              {/* Cella griglia con prenotazioni */}
              <div className="grid grid-cols-7 relative h-24">
                {days.map((day, dayIndex) => {
                  const isSelected = isInSelection(dayIndex, property.id);
                  
                  // Verifica se la data è bloccata (solo per disabilitare click)
                  const isBlocked = blockedDates.some(b => 
                    b.propertyId === property.id &&
                    day >= new Date(b.startDate) && 
                    day <= new Date(b.endDate)
                  );
                  
                  return (
                    <div
                      key={day.toISOString()}
                      className={cn(
                        "border-l border-border first:border-l-0 transition-colors relative",
                        isSelected && "bg-violet-100 dark:bg-violet-900/30"
                      )}
                      onMouseDown={(e) =>
                        !isBlocked && handleMouseDown(day, property.id, dayIndex, e)
                      }
                      onMouseEnter={() =>
                        handleMouseEnter(day, property.id, dayIndex)
                      }
                    />
                  );
                })}

                {/* Blocchi */}
                {blockedDates
                  .filter(b => b.propertyId === property.id)
                  .map((block, idx) => {
                    const startIdx = days.findIndex((d) =>
                      isSameDay(d, new Date(block.startDate))
                    );
                    const endIdx = days.findIndex((d) =>
                      isSameDay(d, new Date(block.endDate))
                    );
                    
                    // Se il blocco è fuori dalla vista settimanale, skip
                    if (startIdx === -1 && endIdx === -1) {
                      // Controlla se il blocco copre l'intera settimana
                      const blockStart = new Date(block.startDate);
                      const blockEnd = new Date(block.endDate);
                      const weekStart = days[0];
                      const weekEnd = days[6];
                      
                      if (!(blockStart <= weekEnd && blockEnd >= weekStart)) {
                        return null;
                      }
                    }
                    
                    const effectiveStartIdx = startIdx === -1 ? 0 : startIdx;
                    const effectiveEndIdx = endIdx === -1 ? 6 : endIdx;
                    const left = (effectiveStartIdx / 7) * 100;
                    const width = ((effectiveEndIdx - effectiveStartIdx + 1) / 7) * 100;
                    
                    return (
                      <motion.div
                        key={block.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute top-1/2 -translate-y-1/2 cursor-pointer group"
                        style={{
                          left: `${left}%`,
                          width: `calc(${width}% - 12px)`,
                          margin: "0 6px",
                          height: "40px",
                          zIndex: 20,
                        }}
                        onClick={() => onBlockClick?.(block)}
                      >
                        <div className="w-full h-full rounded-xl bg-red-200/60 dark:bg-red-900/40 border-2 border-red-400 border-dashed flex items-center justify-center hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors">
                          <Lock className="w-4 h-4 text-red-500" />
                          <span className="ml-1 text-[10px] font-medium text-red-600 dark:text-red-400 hidden sm:inline">Bloccato</span>
                        </div>
                      </motion.div>
                    );
                  })}

                {/* Prenotazioni 3D */}
                {propertyReservations.map((reservation, idx) => {
                  const startIdx = days.findIndex((d) =>
                    isSameDay(d, reservation.checkIn)
                  );
                  const endIdx = days.findIndex((d) =>
                    isSameDay(d, reservation.checkOut)
                  );
                  const left =
                    ((startIdx === -1 ? 0 : startIdx) / 7) * 100;
                  const width =
                    (((endIdx === -1 ? 6 : endIdx) -
                      (startIdx === -1 ? 0 : startIdx) +
                      1) /
                      7) *
                    100;

                  return (
                    <BookingBar3D
                      key={reservation.id}
                      reservation={reservation}
                      left={left}
                      width={width}
                      index={idx}
                      days={days}
                      onClick={() => onReservationClick(reservation)}
                      onUpdate={onReservationUpdate}
                    />
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
