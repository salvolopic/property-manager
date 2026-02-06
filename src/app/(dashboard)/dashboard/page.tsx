"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NewBookingDialog } from "@/components/booking/NewBookingDialog";
import { Plus } from "lucide-react";
import { 
  CalendarDays, 
  Users, 
  Home, 
  Euro,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import type { Reservation } from "@/types";

const mockProperties = [
  { id: "1", name: "Villa sul Mare", pricePerNight: 250, maxGuests: 8 },
  { id: "2", name: "Appartamento Centro Storico", pricePerNight: 120, maxGuests: 4 },
  { id: "3", name: "Loft Design", pricePerNight: 180, maxGuests: 2 },
  { id: "4", name: "Chalet Montagna", pricePerNight: 320, maxGuests: 6 },
  { id: "5", name: "B&B Il Girasole", pricePerNight: 95, maxGuests: 10 },
];

const initialStats = [
  { 
    title: "Prenotazioni", 
    value: "11", 
    change: "+2",
    trend: "up",
    icon: CalendarDays, 
    color: "from-violet-500 to-fuchsia-500",
    bgColor: "bg-violet-100 dark:bg-violet-500/20",
    textColor: "text-violet-600 dark:text-violet-400"
  },
  { 
    title: "Ospiti", 
    value: "34", 
    change: "+5",
    trend: "up",
    icon: Users, 
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-100 dark:bg-blue-500/20",
    textColor: "text-blue-600 dark:text-blue-400"
  },
  { 
    title: "Proprietà", 
    value: "5", 
    change: "0",
    trend: "neutral",
    icon: Home, 
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-100 dark:bg-emerald-500/20",
    textColor: "text-emerald-600 dark:text-emerald-400"
  },
  { 
    title: "Entrate", 
    value: "€8.955", 
    change: "+12%",
    trend: "up",
    icon: Euro, 
    color: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-100 dark:bg-amber-500/20",
    textColor: "text-amber-600 dark:text-amber-400"
  },
];

const initialBookings = [
  { guest: "Marco Rossi", property: "Villa sul Mare", dates: "01/02 - 04/02", amount: 1000, status: "confirmed" },
  { guest: "Anna Bianchi", property: "Appartamento Centro", dates: "03/02 - 06/02", amount: 360, status: "pending" },
  { guest: "Luca Verdi", property: "Villa sul Mare", dates: "06/02 - 09/02", amount: 1800, status: "confirmed" },
];

export default function DashboardPage() {
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  const [bookings, setBookings] = useState(initialBookings);
  const [stats, setStats] = useState(initialStats);

  const handleNewBooking = (booking: Partial<Reservation>) => {
    // Aggiungi la nuova prenotazione alla lista
    const newBooking = {
      guest: booking.guestName || "",
      property: booking.propertyName || "",
      dates: `${booking.checkIn?.toLocaleDateString("it-IT")} - ${booking.checkOut?.toLocaleDateString("it-IT")}`,
      amount: booking.totalPrice || 0,
      status: booking.status || "confirmed",
    };
    
    setBookings(prev => [newBooking, ...prev]);
    
    // Aggiorna stats
    setStats(prev => prev.map(stat => {
      if (stat.title === "Prenotazioni") {
        const currentValue = parseInt(stat.value);
        return { ...stat, value: (currentValue + 1).toString() };
      }
      if (stat.title === "Ospiti" && booking.guests) {
        const currentValue = parseInt(stat.value);
        return { ...stat, value: (currentValue + booking.guests).toString() };
      }
      if (stat.title === "Entrate" && booking.totalPrice) {
        const currentValue = parseInt(stat.value.replace(/[^0-9]/g, ""));
        const newValue = currentValue + booking.totalPrice;
        return { ...stat, value: `€${newValue.toLocaleString()}` };
      }
      return stat;
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Panoramica delle tue proprietà</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setIsBookingDialogOpen(true)}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2 rounded-xl shadow-lg shadow-violet-500/25"
          >
            <Plus className="w-4 h-4" />
            Nuova Prenotazione
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-stretch">
                  {/* Icona */}
                  <div className={`w-24 bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                  {/* Contenuto */}
                  <div className="flex-1 p-5">
                    <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
                    <div className="flex items-end gap-3 mt-2">
                      <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                      <div className={`flex items-center gap-1 text-xs font-medium mb-1 ${stat.textColor} ${stat.bgColor} px-2 py-1 rounded-full`}>
                        {stat.trend === "up" && <ArrowUpRight className="w-3 h-3" />}
                        {stat.trend === "down" && <ArrowDownRight className="w-3 h-3" />}
                        <span>{stat.change}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Sezione inferiore */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prenotazioni recenti */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-foreground">Prenotazioni Recenti</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setIsBookingDialogOpen(true)}
                  className="text-violet-600"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Aggiungi
                </Button>
              </div>
              <div className="space-y-4">
                {bookings.slice(0, 5).map((booking, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-4 bg-secondary rounded-xl hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
                        {booking.guest.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{booking.guest}</p>
                        <p className="text-sm text-muted-foreground">{booking.property}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground">€{booking.amount}</p>
                      <p className="text-xs text-muted-foreground">{booking.dates}</p>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarDays className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>Nessuna prenotazione recente</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold mb-4">Azioni Rapide</h2>
              <div className="space-y-3">
                <button 
                  onClick={() => setIsBookingDialogOpen(true)}
                  className="w-full flex items-center gap-3 p-4 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-left"
                >
                  <CalendarDays className="w-5 h-5" />
                  <span className="font-medium">Nuova Prenotazione</span>
                </button>
                <button 
                  className="w-full flex items-center gap-3 p-4 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-left"
                >
                  <Home className="w-5 h-5" />
                  <span className="font-medium">Aggiungi Proprietà</span>
                </button>
                <button 
                  className="w-full flex items-center gap-3 p-4 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-left"
                >
                  <Users className="w-5 h-5" />
                  <span className="font-medium">Gestisci Ospiti</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* New Booking Dialog */}
      <NewBookingDialog
        open={isBookingDialogOpen}
        onOpenChange={setIsBookingDialogOpen}
        onSave={handleNewBooking}
        properties={mockProperties}
      />
    </div>
  );
}
