"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NewBookingDialog } from "@/components/booking/NewBookingDialog";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { 
  Calendar, 
  Users, 
  ArrowRight, 
  MoreHorizontal,
  Plus,
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  Home,
  Euro,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { Reservation } from "@/types";

const mockProperties = [
  { id: "1", name: "Villa sul Mare", pricePerNight: 250, maxGuests: 8 },
  { id: "2", name: "Appartamento Centro Storico", pricePerNight: 120, maxGuests: 4 },
  { id: "3", name: "Loft Design", pricePerNight: 180, maxGuests: 2 },
  { id: "4", name: "Chalet Montagna", pricePerNight: 320, maxGuests: 6 },
  { id: "5", name: "B&B Il Girasole", pricePerNight: 95, maxGuests: 10 },
];

const initialBookings = [
  { id: "1", guest: "Marco Rossi", email: "marco@email.com", phone: "+39 333 1234567", property: "Villa sul Mare", checkIn: new Date(2026, 1, 1), checkOut: new Date(2026, 1, 4), status: "confirmed", amount: 1000, guests: 4, channel: "booking", nights: 3 },
  { id: "2", guest: "Giulia Neri", email: "giulia@email.com", phone: "+39 333 7654321", property: "Villa sul Mare", checkIn: new Date(2026, 1, 2), checkOut: new Date(2026, 1, 5), status: "confirmed", amount: 1200, guests: 3, channel: "airbnb", nights: 3 },
  { id: "3", guest: "Anna Bianchi", email: "anna@email.com", phone: "+39 333 9876543", property: "Appartamento Centro", checkIn: new Date(2026, 1, 3), checkOut: new Date(2026, 1, 6), status: "pending", amount: 360, guests: 2, channel: "airbnb", nights: 3 },
  { id: "4", guest: "Sofia Russo", email: "sofia@email.com", phone: "+39 333 4567890", property: "Loft Design", checkIn: new Date(2026, 1, 3), checkOut: new Date(2026, 1, 5), status: "confirmed", amount: 540, guests: 2, channel: "booking", nights: 2 },
  { id: "5", guest: "Martina Rosa", email: "martina@email.com", phone: "+39 333 1122334", property: "Chalet Montagna", checkIn: new Date(2026, 1, 2), checkOut: new Date(2026, 1, 5), status: "confirmed", amount: 1600, guests: 5, channel: "airbnb", nights: 3 },
  { id: "6", guest: "Chiara Arancio", email: "chiara@email.com", phone: "+39 333 5566778", property: "B&B Il Girasole", checkIn: new Date(2026, 1, 4), checkOut: new Date(2026, 1, 6), status: "confirmed", amount: 190, guests: 2, channel: "direct", nights: 2 },
];

const platformConfig: Record<string, { 
  gradient: string; 
  label: string; 
  icon: string;
}> = {
  booking: { 
    gradient: "from-blue-600 via-blue-700 to-blue-800", 
    label: "Booking.com",
    icon: "B"
  },
  airbnb: { 
    gradient: "from-rose-500 via-rose-600 to-rose-700", 
    label: "Airbnb",
    icon: "A"
  },
  direct: { 
    gradient: "from-emerald-500 via-emerald-600 to-emerald-700", 
    label: "Diretta",
    icon: "D"
  }
};

const statusConfig: Record<string, { 
  label: string; 
  className: string;
  icon: typeof TrendingUp;
}> = {
  confirmed: { 
    label: "Confermata", 
    className: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: TrendingUp
  },
  pending: { 
    label: "In attesa", 
    className: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    icon: TrendingDown
  },
  cancelled: { 
    label: "Cancellata", 
    className: "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: TrendingDown
  }
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.guest.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         booking.property.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus ? booking.status === selectedStatus : true;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    pending: bookings.filter(b => b.status === "pending").length,
    revenue: bookings.reduce((acc, b) => acc + b.amount, 0),
    growth: 12.5
  };

  const handleNewBooking = (booking: Partial<Reservation>) => {
    const nights = Math.ceil((booking.checkOut!.getTime() - booking.checkIn!.getTime()) / (1000 * 60 * 60 * 24));
    
    const newBooking = {
      id: Date.now().toString(),
      guest: booking.guestName || "",
      email: booking.guestEmail || "",
      phone: booking.guestPhone || "",
      property: booking.propertyName || "",
      checkIn: booking.checkIn!,
      checkOut: booking.checkOut!,
      status: booking.status || "confirmed",
      amount: booking.totalPrice || 0,
      guests: booking.guests || 1,
      channel: booking.channel || "direct",
      nights,
    };
    
    setBookings(prev => [newBooking, ...prev]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Prenotazioni</h1>
          <p className="text-muted-foreground mt-1">Gestisci tutte le prenotazioni</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 rounded-xl">
            <Download className="w-4 h-4" />
            Esporta
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2 rounded-xl shadow-lg shadow-violet-500/25"
          >
            <Plus className="w-4 h-4" />
            Nuova Prenotazione
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Totale", value: stats.total, icon: Calendar, color: "from-violet-500 to-purple-500", bgColor: "bg-violet-50", textColor: "text-violet-600 dark:text-violet-400" },
          { label: "Confermate", value: stats.confirmed, icon: TrendingUp, color: "from-emerald-500 to-teal-500", bgColor: "bg-emerald-50", textColor: "text-emerald-600 dark:text-emerald-400" },
          { label: "In Attesa", value: stats.pending, icon: TrendingDown, color: "from-amber-500 to-orange-500", bgColor: "bg-amber-50", textColor: "text-amber-600 dark:text-amber-400" },
          { label: "Revenue", value: `€${stats.revenue.toLocaleString()}`, icon: Euro, color: "from-blue-500 to-cyan-500", bgColor: "bg-blue-50", textColor: "text-blue-600 dark:text-blue-400" },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-0 shadow-md overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${stat.color}`} />
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className={cn("text-2xl font-bold", stat.textColor)}>{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-4"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cerca per ospite o proprietà..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-xl"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {["confirmed", "pending", "cancelled"].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(selectedStatus === status ? null : status)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                selectedStatus === status
                  ? statusConfig[status].className
                  : "bg-secondary text-muted-foreground hover:bg-muted"
              )}
            >
              {statusConfig[status].label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Lista prenotazioni */}
      <div className="space-y-4">
        {filteredBookings.map((booking, index) => {
          const status = statusConfig[booking.status];
          const platform = platformConfig[booking.channel];
          const StatusIcon = status.icon;
          
          return (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <CardContent className="p-0">
                  <div className="flex">
                    {/* Colore piattaforma con gradiente 3D */}
                    <div className={`w-3 bg-gradient-to-b ${platform.gradient} relative`}>
                      <div className="absolute inset-0 bg-gradient-to-r from-background/20 to-transparent" />
                    </div>
                    
                    <div className="flex-1 p-5">
                      <div className="flex items-center gap-6">
                        {/* Avatar 3D */}
                        <div className="relative">
                          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${platform.gradient} flex items-center justify-center text-white font-bold text-xl shadow-lg transform group-hover:scale-105 transition-transform`}>
                            {booking.guest.charAt(0)}
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-background rounded-full flex items-center justify-center text-xs font-bold shadow-md"
                                 style={{ color: booking.channel === 'booking' ? '#003580' : booking.channel === 'airbnb' ? '#FF5A5F' : '#10B981' }}>
                              {platform.icon}
                            </div>
                          </div>
                        </div>

                        {/* Info ospite */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-foreground text-lg">{booking.guest}</h3>
                            <Badge className={`${status.className} text-xs border`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {status.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Home className="w-3.5 h-3.5" />
                              {booking.property}
                            </span>
                            <span className="flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5" />
                              {booking.email}
                            </span>
                          </div>
                        </div>

                        {/* Date Card 3D */}
                        <div className="flex items-center gap-3 bg-secondary px-5 py-3 rounded-2xl border border-border group-hover:border-muted group-hover:shadow-md transition-all">
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Check-in</p>
                            <p className="font-bold text-foreground">{format(booking.checkIn, "dd/MM")}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Check-out</p>
                            <p className="font-bold text-foreground">{format(booking.checkOut, "dd/MM")}</p>
                          </div>
                        </div>

                        {/* Prezzo */}
                        <div className="text-right min-w-[120px]">
                          <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">€{booking.amount}</p>
                          <p className="text-xs text-muted-foreground">{booking.nights} notti • {booking.guests} ospiti</p>
                        </div>

                        {/* Actions */}
                        <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
        
        {filteredBookings.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">Nessuna prenotazione trovata</p>
            <p className="text-sm">Prova a modificare i filtri o aggiungi una nuova prenotazione</p>
            <Button 
              onClick={() => setIsDialogOpen(true)}
              className="mt-4 bg-gradient-to-r from-violet-600 to-fuchsia-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nuova Prenotazione
            </Button>
          </div>
        )}
      </div>

      {/* New Booking Dialog */}
      <NewBookingDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleNewBooking}
        properties={mockProperties}
      />
    </div>
  );
}
