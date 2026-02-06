"use client";

import { useState, useMemo, useCallback } from "react";
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  addDays,
  subDays,
  isSameDay,
  isWithinInterval,
} from "date-fns";
import type { Reservation, CalendarViewType } from "@/types";

interface UseCalendarProps {
  reservations: Reservation[];
  initialDate?: Date;
  initialView?: CalendarViewType;
}

interface UseCalendarReturn {
  currentDate: Date;
  view: CalendarViewType;
  setView: (view: CalendarViewType) => void;
  selectedReservation: Reservation | null;
  setSelectedReservation: (reservation: Reservation | null) => void;
  navigateDate: (direction: "prev" | "next") => void;
  goToToday: () => void;
  weekDays: Date[];
  monthDays: Date[];
  getReservationsForDay: (date: Date) => Reservation[];
  getReservationsForWeek: () => Reservation[];
  getReservationsForMonth: () => Reservation[];
}

export function useCalendar({
  reservations,
  initialDate = new Date(),
  initialView = "week",
}: UseCalendarProps): UseCalendarReturn {
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [view, setView] = useState<CalendarViewType>(initialView);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const monthDays = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const navigateDate = useCallback(
    (direction: "prev" | "next") => {
      setCurrentDate((prev) => {
        switch (view) {
          case "day":
            return direction === "next" ? addDays(prev, 1) : subDays(prev, 1);
          case "week":
            return direction === "next" ? addWeeks(prev, 1) : subWeeks(prev, 1);
          case "month":
            return direction === "next" ? addMonths(prev, 1) : subMonths(prev, 1);
          default:
            return prev;
        }
      });
    },
    [view]
  );

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  const getReservationsForDay = useCallback(
    (date: Date): Reservation[] => {
      return reservations.filter((reservation) => {
        return isWithinInterval(date, {
          start: reservation.checkIn,
          end: reservation.checkOut,
        }) || isSameDay(date, reservation.checkIn) || isSameDay(date, reservation.checkOut);
      });
    },
    [reservations]
  );

  const getReservationsForWeek = useCallback((): Reservation[] => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });

    return reservations.filter((reservation) => {
      const checkIn = new Date(reservation.checkIn);
      const checkOut = new Date(reservation.checkOut);

      return (
        isWithinInterval(checkIn, { start, end }) ||
        isWithinInterval(checkOut, { start, end }) ||
        (checkIn <= start && checkOut >= end)
      );
    });
  }, [currentDate, reservations]);

  const getReservationsForMonth = useCallback((): Reservation[] => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);

    return reservations.filter((reservation) => {
      const checkIn = new Date(reservation.checkIn);
      const checkOut = new Date(reservation.checkOut);

      return (
        isWithinInterval(checkIn, { start, end }) ||
        isWithinInterval(checkOut, { start, end }) ||
        (checkIn <= start && checkOut >= end)
      );
    });
  }, [currentDate, reservations]);

  return {
    currentDate,
    view,
    setView,
    selectedReservation,
    setSelectedReservation,
    navigateDate,
    goToToday,
    weekDays,
    monthDays,
    getReservationsForDay,
    getReservationsForWeek,
    getReservationsForMonth,
  };
}
