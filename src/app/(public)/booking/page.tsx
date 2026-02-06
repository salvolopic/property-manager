"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  MapPin,
  Users,
  Wifi,
  Car,
  Waves,
  Flame,
  Coffee,
  Check,
  Calendar,
  ArrowRight,
  Shield,
  Clock,
  Heart,
  MessageCircle,
  X,
  Search,
  CheckCircle,
  Sparkles,
  Quote
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, addDays, isWithinInterval, parseISO } from "date-fns";
import { it } from "date-fns/locale";
import Link from "next/link";

// Mock properties data with availability
const properties = [
  {
    id: "1",
    name: "Villa sul Mare",
    location: "Lecce, Puglia",
    description: "Splendida villa con vista mare, piscina privata e accesso diretto alla spiaggia. Perfetta per famiglie o gruppi di amici.",
    pricePerNight: 250,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 3,
    rating: 4.9,
    reviews: 127,
    images: ["/villa1.jpg", "/villa2.jpg", "/villa3.jpg"],
    amenities: ["wifi", "pool", "parking", "ac", "beach", "kitchen", "tv", "washer"],
    featured: true,
    // Mock booked dates
    bookedDates: [
      { start: "2026-02-10", end: "2026-02-15" },
      { start: "2026-02-20", end: "2026-02-25" },
    ],
  },
  {
    id: "2",
    name: "Appartamento Centro Storico",
    location: "Lecce, Puglia",
    description: "Elegante appartamento nel cuore del barocco leccese. A pochi passi dalla Basilica di Santa Croce.",
    pricePerNight: 120,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    rating: 4.8,
    reviews: 89,
    images: ["/apt1.jpg", "/apt2.jpg"],
    amenities: ["wifi", "ac", "kitchen", "tv", "washer"],
    featured: false,
    bookedDates: [
      { start: "2026-02-05", end: "2026-02-08" },
    ],
  },
  {
    id: "3",
    name: "Loft Design",
    location: "Milano, Lombardia",
    description: "Moderno loft nel quartiere Navigli. Design contemporaneo con tutti i comfort.",
    pricePerNight: 180,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    rating: 4.7,
    reviews: 56,
    images: ["/loft1.jpg", "/loft2.jpg"],
    amenities: ["wifi", "ac", "gym", "parking", "kitchen", "tv"],
    featured: false,
    bookedDates: [],
  },
  {
    id: "4",
    name: "Chalet Montagna",
    location: "Courmayeur, Valle d'Aosta",
    description: "Accogliente chalet con vista sul Monte Bianco. Camino, sauna privata e accesso diretto alle piste.",
    pricePerNight: 320,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    rating: 5.0,
    reviews: 43,
    images: ["/chalet1.jpg", "/chalet2.jpg"],
    amenities: ["wifi", "fireplace", "ski", "parking", "kitchen", "tv", "sauna"],
    featured: true,
    bookedDates: [
      { start: "2026-02-12", end: "2026-02-18" },
    ],
  },
];

// Mock reviews
const reviews = [
  {
    id: 1,
    guest: "Marco R.",
    property: "Villa sul Mare",
    rating: 5,
    date: "Gennaio 2026",
    text: "Esperienza fantastica! La villa è ancora più bella che nelle foto. Piscina perfetta e vista mare incredibile. Torneremo sicuramente!",
    avatar: "M",
  },
  {
    id: 2,
    guest: "Giulia B.",
    property: "Chalet Montagna",
    rating: 5,
    date: "Dicembre 2025",
    text: "Chalet meraviglioso con vista sul Monte Bianco. Sauna privata top! Accesso diretto alle piste comodissimo.",
    avatar: "G",
  },
  {
    id: 3,
    guest: "Anna P.",
    property: "Appartamento Centro Storico",
    rating: 5,
    date: "Gennaio 2026",
    text: "Posizione perfetta nel cuore di Lecce. Appartamento pulitissimo e host disponibilissimo. Consigliatissimo!",
    avatar: "A",
  },
  {
    id: 4,
    guest: "Luca M.",
    property: "Loft Design",
    rating: 4,
    date: "Dicembre 2025",
    text: "Loft molto stylish, perfetto per un weekend a Milano. Zona Navigli comodissima per uscire la sera.",
    avatar: "L",
  },
];

const amenityIcons: Record<string, { icon: typeof Wifi; label: string }> = {
  wifi: { icon: Wifi, label: "WiFi" },
  pool: { icon: Waves, label: "Piscina" },
  parking: { icon: Car, label: "Parcheggio" },
  ac: { icon: Users, label: "Aria Condizionata" },
  fireplace: { icon: Flame, label: "Camino" },
  beach: { icon: Waves, label: "Spiaggia" },
  kitchen: { icon: Coffee, label: "Cucina" },
  gym: { icon: Users, label: "Palestra" },
  ski: { icon: Users, label: "Accesso piste" },
  tv: { icon: Check, label: "TV" },
  washer: { icon: Check, label: "Lavatrice" },
  sauna: { icon: Check, label: "Sauna" },
};

// Check if property is available for given dates
function isPropertyAvailable(property: typeof properties[0], checkIn: string, checkOut: string) {
  const checkInDate = parseISO(checkIn);
  const checkOutDate = parseISO(checkOut);
  
  return !property.bookedDates.some(booked => {
    const bookedStart = parseISO(booked.start);
    const bookedEnd = parseISO(booked.end);
    
    return (
      isWithinInterval(checkInDate, { start: bookedStart, end: bookedEnd }) ||
      isWithinInterval(checkOutDate, { start: bookedStart, end: bookedEnd }) ||
      (checkInDate <= bookedStart && checkOutDate >= bookedEnd)
    );
  });
}

export default function DirectBookingPage() {
  const [checkIn, setCheckIn] = useState(format(new Date(), "yyyy-MM-dd"));
  const [checkOut, setCheckOut] = useState(format(addDays(new Date(), 2), "yyyy-MM-dd"));
  const [guests, setGuests] = useState(2);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { sender: "bot", text: "Ciao! 👋 Come posso aiutarti con la tua prenotazione?" },
  ]);

  // Filter available properties
  const availableProperties = useMemo(() => {
    return properties.filter(p => isPropertyAvailable(p, checkIn, checkOut));
  }, [checkIn, checkOut]);

  const unavailableProperties = useMemo(() => {
    return properties.filter(p => !isPropertyAvailable(p, checkIn, checkOut));
  }, [checkIn, checkOut]);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    setChatMessages(prev => [...prev, { sender: "user", text: chatMessage }]);
    setChatMessage("");
    
    // Simulate bot response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        sender: "bot", 
        text: "Grazie per il tuo messaggio! Un operatore ti risponderà a breve. Nel frattempo, puoi consultare le nostre FAQ o procedere con la prenotazione online." 
      }]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/booking" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-xl text-foreground">StayDirect</span>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                Prenota diretto, risparmia il 15%
              </span>
              <Button variant="outline" size="sm" className="rounded-full">
                Accedi
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-violet-500/5 to-background">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-4 bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20">
              <Shield className="w-3 h-3 mr-1" />
              Prenotazione Sicura
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Prenota diretto,{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                risparmia di più
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Evita le commissioni delle OTA. Prenota direttamente con noi e ottieni il
              miglior prezzo garantito, check-in flessibile e supporto personalizzato.
            </p>

            {/* Search Box */}
            <div className="bg-card border border-border rounded-2xl p-4 shadow-xl max-w-3xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="text-left">
                  <label className="text-xs font-medium text-muted-foreground uppercase">
                    Check-in
                  </label>
                  <Input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="mt-1 border-0 bg-transparent p-0 text-lg font-semibold"
                  />
                </div>
                <div className="text-left sm:border-l sm:border-border sm:pl-4">
                  <label className="text-xs font-medium text-muted-foreground uppercase">
                    Check-out
                  </label>
                  <Input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-1 border-0 bg-transparent p-0 text-lg font-semibold"
                  />
                </div>
                <div className="text-left sm:border-l sm:border-border sm:pl-4">
                  <label className="text-xs font-medium text-muted-foreground uppercase">
                    Ospiti
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="mt-1 w-full bg-transparent text-lg font-semibold outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} ospite{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <Button className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl h-12">
                    <Search className="w-4 h-4 mr-2" />
                    Cerca
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, label: "Pagamento Sicuro", desc: "SSL 256-bit" },
              { icon: Clock, label: "Check-in Flessibile", desc: "Orari personalizzati" },
              { icon: Heart, label: "Supporto 24/7", desc: "Assistenza prioritaria" },
              { icon: Star, label: "Miglior Prezzo", desc: "Garanzia di risparmio" },
            ].map((benefit, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mx-auto mb-3">
                  <benefit.icon className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                </div>
                <p className="font-semibold text-foreground">{benefit.label}</p>
                <p className="text-sm text-muted-foreground">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Available Properties */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Strutture disponibili</h2>
              <p className="text-muted-foreground">
                {availableProperties.length} strutture disponibili per le date selezionate
                {unavailableProperties.length > 0 && (
                  <span className="text-amber-600"> • {unavailableProperties.length} occupate</span>
                )}
              </p>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
              <CheckCircle className="w-3 h-3 mr-1" />
              Verifica in tempo reale
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {properties.map((property, index) => {
              const isAvailable = isPropertyAvailable(property, checkIn, checkOut);
              
              return (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn("group", !isAvailable && "opacity-60")}
                >
                  <div className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 relative">
                    {!isAvailable && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
                        <Badge className="bg-red-500 text-white px-4 py-2 text-sm">
                          Non disponibile per queste date
                        </Badge>
                      </div>
                    )}
                    
                    {/* Image Placeholder */}
                    <div className="relative h-64 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Heart className="w-16 h-16 text-violet-500/30" />
                      </div>
                      {property.featured && (
                        <Badge className="absolute top-4 left-4 bg-violet-600 text-white">
                          <Star className="w-3 h-3 mr-1" />
                          In Evidenza
                        </Badge>
                      )}
                      {isAvailable && (
                        <Badge className="absolute top-4 right-4 bg-emerald-500 text-white">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Disponibile
                        </Badge>
                      )}
                      <button className="absolute top-4 right-16 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors">
                        <Heart className="w-5 h-5 text-slate-600" />
                      </button>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-bold text-foreground">{property.name}</h3>
                          <p className="text-muted-foreground flex items-center gap-1 text-sm">
                            <MapPin className="w-4 h-4" />
                            {property.location}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                            <span className="font-bold text-foreground">{property.rating}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{property.reviews} recensioni</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span>{property.bedrooms} camere</span>
                        <span>•</span>
                        <span>{property.bathrooms} bagni</span>
                        <span>•</span>
                        <span>Max {property.maxGuests} ospiti</span>
                      </div>

                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {property.description}
                      </p>

                      {/* Amenities */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {property.amenities.slice(0, 5).map((amenity) => {
                          const config = amenityIcons[amenity];
                          if (!config) return null;
                          return (
                            <div
                              key={amenity}
                              className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-lg"
                            >
                              <config.icon className="w-3 h-3" />
                              {config.label}
                            </div>
                          );
                        })}
                        {property.amenities.length > 5 && (
                          <div className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-lg">
                            +{property.amenities.length - 5} altri
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div>
                          <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                            €{property.pricePerNight}
                          </span>
                          <span className="text-muted-foreground text-sm"> /notte</span>
                        </div>
                        <Link href={`/booking/property/${property.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}>
                          <Button
                            disabled={!isAvailable}
                            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl disabled:opacity-50"
                          >
                            {isAvailable ? "Prenota" : "Non disponibile"}
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-violet-500/5 to-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20">
              <Sparkles className="w-3 h-3 mr-1" />
              Cosa dicono di noi
            </Badge>
            <h2 className="text-3xl font-bold text-foreground mb-4">Recensioni degli ospiti</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Oltre 300 recensioni a 5 stelle. La soddisfazione dei nostri ospiti è la nostra priorità.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.map((review, idx) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="bg-card border border-border rounded-2xl p-6 h-full hover:shadow-lg transition-shadow">
                  <Quote className="w-8 h-8 text-violet-500/20 mb-4" />
                  <p className="text-foreground mb-4 line-clamp-4">{review.text}</p>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "w-4 h-4",
                          i < review.rating
                            ? "text-amber-500 fill-amber-500"
                            : "text-slate-200"
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
                      {review.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{review.guest}</p>
                      <p className="text-xs text-muted-foreground">{review.property}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-secondary/30">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="font-bold text-foreground mb-6">Perché prenotare diretto?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-card p-6 rounded-2xl border border-border">
              <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-2">15%</p>
              <p className="text-sm text-muted-foreground">Di risparmio medio sulle commissioni</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border">
              <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-2">24h</p>
              <p className="text-sm text-muted-foreground">Di check-in flessibile incluso</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border">
              <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-2">100%</p>
              <p className="text-sm text-muted-foreground">Di assistenza personalizzata</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-muted-foreground text-sm">
            © 2026 Property Manager. Prenota diretto, soggiorna meglio.
          </p>
        </div>
      </footer>

      {/* Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="mb-4 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Assistenza</p>
                    <p className="text-xs text-white/70">Online</p>
                  </div>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  className="text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="h-80 overflow-y-auto p-4 space-y-3 bg-secondary/30">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "max-w-[80%] p-3 rounded-2xl text-sm",
                      msg.sender === "bot"
                        ? "bg-card rounded-tl-none border border-border"
                        : "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-tr-none ml-auto"
                    )}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleChatSubmit} className="p-3 border-t border-border bg-card">
                <div className="flex gap-2">
                  <Input
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Scrivi un messaggio..."
                    className="flex-1 rounded-full"
                  />
                  <Button type="submit" size="icon" className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setChatOpen(!chatOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30"
        >
          {chatOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <MessageCircle className="w-6 h-6 text-white" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
