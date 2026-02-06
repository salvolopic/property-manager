"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Reservation } from "@/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface DraggableBookingProps {
  reservation: Reservation;
  onClick: (reservation: Reservation) => void;
  compact?: boolean;
  isStart?: boolean;
  isEnd?: boolean;
}

export function DraggableBooking({ 
  reservation, 
  onClick, 
  compact = false,
  isStart = true,
  isEnd = true
}: DraggableBookingProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: reservation.id,
    data: { 
      reservation,
      type: 'booking'
    },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  if (compact) {
    return (
      <motion.div
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        onClick={(e) => {
          e.stopPropagation();
          onClick(reservation);
        }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "relative text-xs font-medium truncate cursor-grab active:cursor-grabbing transition-all",
          isDragging && "opacity-50 cursor-grabbing z-50 scale-105 shadow-2xl"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-1.5 px-2 py-1.5 shadow-sm",
            isStart && "rounded-l-md",
            isEnd && "rounded-r-md",
            !isStart && !isEnd && "rounded-none"
          )}
          style={{
            background: `linear-gradient(135deg, ${reservation.color} 0%, ${reservation.color}dd 100%)`,
          }}
        >
          {/* Indicatore inizio */}
          {isStart && (
            <div className="w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" />
          )}
          
          <span className="text-white truncate flex-1">
            {reservation.guestName.split(' ')[0]}
          </span>
          
          {/* Indicatore fine */}
          {isEnd && (
            <div className="w-1 h-1 rounded-full bg-white/60 shrink-0" />
          )}
        </div>

        {/* Tooltip con info */}
        <div className="absolute bottom-full left-0 mb-1 hidden group-hover:block z-50">
          <div className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap">
            {reservation.guestName} - €{reservation.totalPrice}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onClick(reservation);
      }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        "p-3 rounded-xl cursor-grab active:cursor-grabbing border-l-4 shadow-sm hover:shadow-lg transition-all",
        isDragging && "opacity-50 cursor-grabbing z-50 shadow-2xl"
      )}
      style={{
        background: `linear-gradient(135deg, ${reservation.color}15 0%, ${reservation.color}08 100%)`,
        borderLeftColor: reservation.color,
        ...style,
      }}
    >
      <div className="flex items-start gap-3">
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-medium text-sm"
          style={{ background: `linear-gradient(135deg, ${reservation.color} 0%, ${reservation.color}dd 100%)` }}
        >
          {reservation.guestName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">{reservation.guestName}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{reservation.guests} ospiti</p>
          <p className="text-sm font-semibold text-foreground mt-1">€{reservation.totalPrice}</p>
        </div>
      </div>
    </motion.div>
  );
}
