"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, MapPin, Calendar, Euro } from "lucide-react";

const guests = [
  { id: "1", name: "Marco Rossi", email: "marco@email.com", phone: "+39 333 1234567", nationality: "Italia", bookings: 1, totalSpent: 1000, lastVisit: "2026-02-01" },
  { id: "2", name: "Giulia Neri", email: "giulia@email.com", phone: "+39 333 2345678", nationality: "Italia", bookings: 1, totalSpent: 1200, lastVisit: "2026-02-02" },
  { id: "3", name: "Luca Verdi", email: "luca@email.com", phone: "+39 333 3456789", nationality: "Italia", bookings: 1, totalSpent: 1800, lastVisit: "2026-02-06" },
  { id: "4", name: "Anna Bianchi", email: "anna@email.com", phone: "+39 333 4567890", nationality: "Francia", bookings: 1, totalSpent: 360, lastVisit: "2026-02-03" },
  { id: "5", name: "Paolo Gialli", email: "paolo@email.com", phone: "+39 333 5678901", nationality: "Germania", bookings: 1, totalSpent: 420, lastVisit: "2026-02-04" },
  { id: "6", name: "Sofia Russo", email: "sofia@email.com", phone: "+39 333 6789012", nationality: "Spagna", bookings: 1, totalSpent: 540, lastVisit: "2026-02-03" },
];

export default function GuestsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Ospiti</h1>
          <p className="text-muted-foreground mt-1">Gestisci i tuoi ospiti</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-2xl font-bold text-foreground">{guests.length}</p>
            <p className="text-sm text-muted-foreground">Ospiti totali</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-violet-600">€{guests.reduce((acc, g) => acc + g.totalSpent, 0).toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Spesa totale</p>
          </div>
        </div>
      </motion.div>

      {/* Grid ospiti */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guests.map((guest, index) => (
          <motion.div
            key={guest.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all overflow-hidden group">
              <CardContent className="p-0">
                {/* Header con gradiente */}
                <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-14 h-14 border-2 border-white">
                      <AvatarFallback className="bg-background text-violet-600 text-xl font-bold">
                        {guest.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-bold text-white text-lg">{guest.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-3 h-3 text-white/70" />
                        <span className="text-sm text-white/80">{guest.nationality}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{guest.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{guest.phone}</span>
                  </div>
                  
                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{guest.bookings} prenotazioni</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Euro className="w-4 h-4 text-emerald-500" />
                      <span className="font-bold text-emerald-600">{guest.totalSpent}</span>
                    </div>
                  </div>

                  {/* Badge ultima visita */}
                  <Badge variant="outline" className="w-full justify-center bg-secondary text-muted-foreground border-border">
                    Ultima visita: {guest.lastVisit}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
