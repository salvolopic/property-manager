"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Mail, Phone, Users, Home, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import { it } from "date-fns/locale";
import type { Reservation } from "@/types";

interface NewBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (booking: Partial<Reservation>) => void;
  initialData?: {
    checkIn?: Date;
    checkOut?: Date;
    propertyId?: string;
    propertyName?: string;
  };
  properties: { id: string; name: string; pricePerNight: number; maxGuests: number }[];
}

const platformColors: Record<string, string> = {
  booking: "#003580",
  airbnb: "#FF5A5F",
  direct: "#10B981",
  expedia: "#F59E0B",
};

const platformLabels: Record<string, string> = {
  booking: "Booking.com",
  airbnb: "Airbnb",
  direct: "Diretta",
  expedia: "Expedia",
};

export function NewBookingDialog({
  open,
  onOpenChange,
  onSave,
  initialData,
  properties,
}: NewBookingDialogProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    guests: 2,
    checkIn: format(new Date(), "yyyy-MM-dd"),
    checkOut: format(addDays(new Date(), 2), "yyyy-MM-dd"),
    propertyId: "",
    channel: "direct" as const,
    totalPrice: 0,
    notes: "",
  });

  // Reset form when dialog opens with initial data
  useEffect(() => {
    if (open) {
      setFormData({
        guestName: "",
        guestEmail: "",
        guestPhone: "",
        guests: 2,
        checkIn: initialData?.checkIn ? format(initialData.checkIn, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        checkOut: initialData?.checkOut ? format(initialData.checkOut, "yyyy-MM-dd") : format(addDays(new Date(), 2), "yyyy-MM-dd"),
        propertyId: initialData?.propertyId || properties[0]?.id || "",
        channel: "direct",
        totalPrice: 0,
        notes: "",
      });
      setStep(1);
    }
  }, [open, initialData, properties]);

  // Calculate total price when dates or property change
  useEffect(() => {
    const property = properties.find((p) => p.id === formData.propertyId);
    if (property && formData.checkIn && formData.checkOut) {
      const start = new Date(formData.checkIn);
      const end = new Date(formData.checkOut);
      const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      setFormData((prev) => ({ ...prev, totalPrice: nights * property.pricePerNight }));
    }
  }, [formData.checkIn, formData.checkOut, formData.propertyId, properties]);

  const selectedProperty = properties.find((p) => p.id === formData.propertyId);

  const handleSave = () => {
    const property = properties.find((p) => p.id === formData.propertyId);
    const color = platformColors[formData.channel] || "#10B981";
    
    onSave({
      guestName: formData.guestName,
      guestEmail: formData.guestEmail,
      guestPhone: formData.guestPhone,
      guests: formData.guests,
      checkIn: new Date(formData.checkIn),
      checkOut: new Date(formData.checkOut),
      propertyId: formData.propertyId,
      propertyName: property?.name || "",
      channel: formData.channel,
      totalPrice: formData.totalPrice,
      color,
      status: "confirmed",
    });
    onOpenChange(false);
  };

  const isStep1Valid = formData.guestName && formData.guestEmail;
  const isStep2Valid = formData.propertyId && formData.checkIn && formData.checkOut;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-5 h-5 text-violet-500" />
            Nuova Prenotazione
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                  step >= s
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                {s}
              </div>
              <div
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  step > s ? "bg-gradient-to-r from-violet-600 to-fuchsia-600" : "bg-secondary"
                )}
              />
            </div>
          ))}
        </div>

        {/* Step 1: Guest Info */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-foreground">Informazioni Ospite</h3>
            
            <div>
              <Label className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Nome e Cognome *
              </Label>
              <Input
                value={formData.guestName}
                onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                placeholder="Es. Marco Rossi"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email *
                </Label>
                <Input
                  type="email"
                  value={formData.guestEmail}
                  onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                  placeholder="marco@email.com"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefono
                </Label>
                <Input
                  type="tel"
                  value={formData.guestPhone}
                  onChange={(e) => setFormData({ ...formData, guestPhone: e.target.value })}
                  placeholder="+39 333 1234567"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Numero Ospiti
              </Label>
              <div className="flex items-center gap-3 mt-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setFormData({ ...formData, guests: Math.max(1, formData.guests - 1) })}
                >
                  <X className="w-4 h-4" />
                </Button>
                <span className="text-xl font-bold w-12 text-center">{formData.guests}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      guests: Math.min(selectedProperty?.maxGuests || 10, formData.guests + 1),
                    })
                  }
                >
                  <span className="text-lg">+</span>
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Dates & Property */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-foreground">Date e Proprietà</h3>

            {/* Property Selection */}
            <div>
              <Label className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                Proprietà *
              </Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {properties.map((property) => (
                  <button
                    key={property.id}
                    onClick={() => setFormData({ ...formData, propertyId: property.id })}
                    className={cn(
                      "p-3 rounded-xl border-2 text-left transition-all",
                      formData.propertyId === property.id
                        ? "border-violet-500 bg-violet-500/10 dark:bg-violet-500/20"
                        : "border-border hover:border-violet-300"
                    )}
                  >
                    <p className="font-medium text-foreground text-sm">{property.name}</p>
                    <p className="text-xs text-muted-foreground">€{property.pricePerNight}/notte</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Check-in</Label>
                <Input
                  type="date"
                  value={formData.checkIn}
                  onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Check-out</Label>
                <Input
                  type="date"
                  value={formData.checkOut}
                  onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Platform */}
            <div>
              <Label>Canale di Prenotazione</Label>
              <div className="flex gap-2 mt-2">
                {Object.entries(platformLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFormData({ ...formData, channel: key as any })}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all border-2",
                      formData.channel === key
                        ? "border-violet-500 bg-violet-500/10 dark:bg-violet-500/20 text-foreground"
                        : "border-border hover:border-violet-300 text-muted-foreground"
                    )}
                  >
                    <span
                      className="w-2 h-2 rounded-full inline-block mr-2"
                      style={{ backgroundColor: platformColors[key] }}
                    />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Summary */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-foreground">Riepilogo</h3>

            <div className="bg-secondary rounded-xl p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ospite</span>
                <span className="font-medium text-foreground">{formData.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium text-foreground">{formData.guestEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Proprietà</span>
                <span className="font-medium text-foreground">{selectedProperty?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-foreground">
                  {format(new Date(formData.checkIn), "dd/MM")} →{" "}
                  {format(new Date(formData.checkOut), "dd/MM")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ospiti</span>
                <span className="font-medium text-foreground">{formData.guests}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Canale</span>
                <Badge
                  variant="outline"
                  style={{
                    borderColor: platformColors[formData.channel],
                    color: platformColors[formData.channel],
                    backgroundColor: `${platformColors[formData.channel]}20`,
                  }}
                >
                  {platformLabels[formData.channel]}
                </Badge>
              </div>
              <div className="pt-3 border-t border-border flex justify-between items-center">
                <span className="font-semibold text-foreground">Totale</span>
                <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                  €{formData.totalPrice}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 pt-4 mt-4 border-t border-border">
          {step > 1 && (
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setStep(step - 1)}>
              Indietro
            </Button>
          )}
          {step < 3 ? (
            <Button
              className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
              onClick={() => setStep(step + 1)}
              disabled={step === 1 ? !isStep1Valid : !isStep2Valid}
            >
              Avanti
            </Button>
          ) : (
            <Button
              className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
              onClick={handleSave}
            >
              <Check className="w-4 h-4 mr-2" />
              Crea Prenotazione
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
