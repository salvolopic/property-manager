"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
  ArrowLeft,
  Heart,
  Share,
  Calendar,
  Home,
  CheckCircle,
  XCircle,
  Shield,
  Clock,
  Sparkles,
  Quote,
  ChevronRight,
  MessageCircle,
  BedDouble,
  Bath,
  Maximize,
  Wind,
  Tv,
  UtensilsCrossed,
  Shirt,
  Sun,
  Mountain,
  Trees
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, differenceInDays, parseISO } from "date-fns";
import { it } from "date-fns/locale";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Extended properties data
const properties = [
  {
    id: "1",
    name: "Villa sul Mare",
    location: "Lecce, Puglia",
    address: "Via della Spiaggia 123, 73100 Lecce",
    description: "Splendida villa con vista mare, piscina privata e accesso diretto alla spiaggia. Perfetta per famiglie o gruppi di amici. La villa è stata recentemente ristrutturata con finiture di pregio e offre tutti i comfort per una vacanza indimenticabile.",
    longDescription: `Questa magnifica villa fronte mare offre:
    
• Vista panoramica sul mare
• Piscina privata con solarium
• Accesso diretto alla spiaggia
• Giardino curato con barbecue
• Parcheggio privato per 3 auto
• Aria condizionata in tutte le stanze
• WiFi ad alta velocità
• Smart TV in ogni camera`,
    pricePerNight: 250,
    maxGuests: 8,
    bedrooms: 4,
    beds: 6,
    bathrooms: 3,
    sqm: 280,
    rating: 4.9,
    images: [
      "/villa1.jpg",
      "/villa2.jpg", 
      "/villa3.jpg",
      "/villa4.jpg",
      "/villa5.jpg"
    ],
    amenities: {
      essential: ["wifi", "kitchen", "washer", "ac", "heating"],
      features: ["pool", "beach", "parking", "garden", "bbq"],
      safety: ["smoke_alarm", "co_alarm", "first_aid"],
    },
    houseRules: {
      checkIn: "15:00 - 20:00",
      checkOut: "10:00",
      noSmoking: true,
      noPets: false,
      noParties: true,
    },
    host: {
      name: "Marco",
      image: "M",
      since: "2019",
      responseRate: "98%",
      responseTime: "Entro un'ora",
      isSuperhost: true,
    },
    reviews: [
      { id: 1, guest: "Alessandro", rating: 5, date: "Gennaio 2026", text: "Villa meravigliosa, vista mozzafiato! Marco è stato super disponibile." },
      { id: 2, guest: "Francesca", rating: 5, date: "Dicembre 2025", text: "Perfetta per il nostro gruppo di amici. Piscina stupenda!" },
      { id: 3, guest: "Roberto", rating: 5, date: "Novembre 2025", text: "Posizione incredibile, accesso diretto al mare. Da tornare!" },
    ],
    bookedDates: [
      { start: "2026-02-10", end: "2026-02-15" },
      { start: "2026-02-20", end: "2026-02-25" },
    ],
  },
  {
    id: "2",
    name: "Appartamento Centro Storico",
    location: "Lecce, Puglia",
    address: "Piazza Duomo 1, 73100 Lecce",
    description: "Elegante appartamento nel cuore del barocco leccese.",
    pricePerNight: 120,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    sqm: 85,
    rating: 4.8,
    images: ["/apt1.jpg", "/apt2.jpg"],
    amenities: {
      essential: ["wifi", "kitchen", "ac", "heating"],
      features: ["parking"],
      safety: ["smoke_alarm"],
    },
    houseRules: {
      checkIn: "14:00 - 19:00",
      checkOut: "11:00",
      noSmoking: true,
      noPets: true,
      noParties: true,
    },
    host: {
      name: "Anna",
      image: "A",
      since: "2020",
      responseRate: "95%",
      responseTime: "Entro 2 ore",
      isSuperhost: false,
    },
    reviews: [
      { id: 1, guest: "Maria", rating: 5, date: "Gennaio 2026", text: "Posizione perfetta per visitare Lecce!" },
    ],
    bookedDates: [{ start: "2026-02-05", end: "2026-02-08" }],
  },
  {
    id: "3",
    name: "Loft Design",
    location: "Milano, Lombardia",
    address: "Via Naviglio 45, 20144 Milano",
    description: "Moderno loft nel quartiere Navigli.",
    pricePerNight: 180,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    sqm: 65,
    rating: 4.7,
    images: ["/loft1.jpg", "/loft2.jpg"],
    amenities: {
      essential: ["wifi", "kitchen", "ac", "heating"],
      features: ["gym", "parking"],
      safety: ["smoke_alarm"],
    },
    houseRules: {
      checkIn: "15:00 - 22:00",
      checkOut: "11:00",
      noSmoking: true,
      noPets: false,
      noParties: false,
    },
    host: {
      name: "Giulia",
      image: "G",
      since: "2021",
      responseRate: "100%",
      responseTime: "Entro un'ora",
      isSuperhost: true,
    },
    reviews: [],
    bookedDates: [],
  },
  {
    id: "4",
    name: "Chalet Montagna",
    location: "Courmayeur, Valle d'Aosta",
    address: "Via delle Alpi 12, 11013 Courmayeur",
    description: "Accogliente chalet con vista sul Monte Bianco.",
    pricePerNight: 320,
    maxGuests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    sqm: 150,
    rating: 5.0,
    images: ["/chalet1.jpg", "/chalet2.jpg"],
    amenities: {
      essential: ["wifi", "kitchen", "washer", "heating"],
      features: ["fireplace", "ski", "parking", "sauna"],
      safety: ["smoke_alarm", "first_aid"],
    },
    houseRules: {
      checkIn: "16:00 - 20:00",
      checkOut: "10:00",
      noSmoking: false,
      noPets: true,
      noParties: false,
    },
    host: {
      name: "Paolo",
      image: "P",
      since: "2018",
      responseRate: "97%",
      responseTime: "Entro 3 ore",
      isSuperhost: true,
    },
    reviews: [
      { id: 1, guest: "Luca", rating: 5, date: "Dicembre 2025", text: "Vista incredibile sul Monte Bianco! Sauna perfetta dopo sci." },
    ],
    bookedDates: [{ start: "2026-02-12", end: "2026-02-18" }],
  },
];

const amenityDetails: Record<string, { icon: typeof Wifi; label: string; category: string }> = {
  wifi: { icon: Wifi, label: "WiFi veloce", category: "essential" },
  kitchen: { icon: UtensilsCrossed, label: "Cucina attrezzata", category: "essential" },
  washer: { icon: Shirt, label: "Lavatrice", category: "essential" },
  ac: { icon: Wind, label: "Aria condizionata", category: "essential" },
  heating: { icon: Sun, label: "Riscaldamento", category: "essential" },
  pool: { icon: Waves, label: "Piscina privata", category: "features" },
  beach: { icon: Waves, label: "Accesso spiaggia", category: "features" },
  parking: { icon: Car, label: "Parcheggio privato", category: "features" },
  garden: { icon: Trees, label: "Giardino", category: "features" },
  bbq: { icon: Flame, label: "Barbecue", category: "features" },
  gym: { icon: Users, label: "Palestra", category: "features" },
  fireplace: { icon: Flame, label: "Camino", category: "features" },
  ski: { icon: Mountain, label: "Accesso piste", category: "features" },
  sauna: { icon: Sun, label: "Sauna", category: "features" },
  smoke_alarm: { icon: CheckCircle, label: "Rilevatore fumo", category: "safety" },
  co_alarm: { icon: CheckCircle, label: "Rilevatore CO", category: "safety" },
  first_aid: { icon: CheckCircle, label: "Kit primo soccorso", category: "safety" },
};

export default function PropertyDetailPage({ params }: { params: { id: string } }) {
  const searchParams = useSearchParams();
  const checkIn = searchParams.get("checkIn") || format(new Date(), "yyyy-MM-dd");
  const checkOut = searchParams.get("checkOut") || format(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), "yyyy-MM-dd");
  const guests = Number(searchParams.get("guests")) || 2;

  const property = properties.find((p) => p.id === params.id);

  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  });

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Proprietà non trovata</p>
      </div>
    );
  }

  const nights = differenceInDays(parseISO(checkOut), parseISO(checkIn));
  const subtotal = nights * property.pricePerNight;
  const cleaningFee = 80;
  const serviceFee = Math.round(subtotal * 0.08);
  const total = subtotal + cleaningFee + serviceFee;

  const allAmenities = [
    ...property.amenities.essential,
    ...property.amenities.features,
    ...property.amenities.safety,
  ];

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
            <Button variant="outline" size="sm" className="rounded-full">
              Accedi
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-4">
          <Link href="/booking" className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Torna alla ricerca
          </Link>
        </div>

        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{property.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="font-semibold">{property.rating}</span>
                <span className="text-muted-foreground">({property.reviews.length} recensioni)</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {property.location}
              </div>
              {property.host.isSuperhost && (
                <Badge className="bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Superhost
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="rounded-lg">
              <Share className="w-4 h-4 mr-2" />
              Condividi
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart className={cn("w-4 h-4 mr-2", isFavorite && "fill-red-500 text-red-500")} />
              Salva
            </Button>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 rounded-2xl overflow-hidden">
          <div className="relative aspect-[4/3] md:aspect-auto bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20">
            <div className="absolute inset-0 flex items-center justify-center">
              <Home className="w-24 h-24 text-violet-500/30" />
            </div>
            <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
              Foto {selectedImage + 1} di {property.images.length}
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="relative aspect-square bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 rounded-xl overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(idx)}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <Home className="w-12 h-12 text-violet-500/20" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Info */}
            <div className="flex items-center gap-6 pb-6 border-b border-border">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{property.maxGuests} ospiti</span>
              </div>
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{property.bedrooms} camere</span>
              </div>
              <div className="flex items-center gap-2">
                <Bath className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{property.bathrooms} bagni</span>
              </div>
              <div className="flex items-center gap-2">
                <Maximize className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{property.sqm} m²</span>
              </div>
            </div>

            {/* Host */}
            <div className="flex items-center gap-4 pb-6 border-b border-border">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xl font-bold">
                {property.host.image}
              </div>
              <div>
                <p className="font-semibold text-lg">
                  Host: {property.host.name}
                  {property.host.isSuperhost && (
                    <Badge className="ml-2 bg-violet-500 text-white">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Superhost
                    </Badge>
                  )}
                </p>
                <p className="text-muted-foreground text-sm">
                  Membro dal {property.host.since} • Tasso risposta {property.host.responseRate}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="pb-6 border-b border-border">
              <h2 className="text-xl font-bold mb-4">Descrizione</h2>
              <p className="text-muted-foreground whitespace-pre-line">{property.longDescription || property.description}</p>
            </div>

            {/* Amenities */}
            <div className="pb-6 border-b border-border">
              <h2 className="text-xl font-bold mb-4">Cosa offre questo spazio</h2>
              <div className="grid grid-cols-2 gap-4">
                {allAmenities.slice(0, 10).map((amenity) => {
                  const config = amenityDetails[amenity];
                  if (!config) return null;
                  return (
                    <div key={amenity} className="flex items-center gap-3">
                      <config.icon className="w-5 h-5 text-muted-foreground" />
                      <span>{config.label}</span>
                    </div>
                  );
                })}
              </div>
              {allAmenities.length > 10 && (
                <Button variant="outline" className="mt-4 rounded-xl">
                  Mostra tutti i {allAmenities.length} servizi
                </Button>
              )}
            </div>

            {/* House Rules */}
            <div className="pb-6 border-b border-border">
              <h2 className="text-xl font-bold mb-4">Regole della casa</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Check-in</p>
                    <p className="text-sm text-muted-foreground">{property.houseRules.checkIn}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Check-out</p>
                    <p className="text-sm text-muted-foreground">{property.houseRules.checkOut}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {property.houseRules.noSmoking ? (
                    <XCircle className="w-5 h-5 text-red-500" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  )}
                  <span>{property.houseRules.noSmoking ? "Non fumatori" : "Fumatori ammessi"}</span>
                </div>
                <div className="flex items-center gap-3">
                  {property.houseRules.noPets ? (
                    <XCircle className="w-5 h-5 text-red-500" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  )}
                  <span>{property.houseRules.noPets ? "No animali" : "Animali ammessi"}</span>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-bold mb-4">
                <Star className="w-5 h-5 inline text-amber-500 fill-amber-500 mr-2" />
                {property.rating} · {property.reviews.length} recensioni
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {property.reviews.map((review) => (
                  <div key={review.id} className="bg-secondary/30 p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
                        {review.guest[0]}
                      </div>
                      <div>
                        <p className="font-semibold">{review.guest}</p>
                        <p className="text-xs text-muted-foreground">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-4 h-4",
                            i < review.rating ? "text-amber-500 fill-amber-500" : "text-slate-200"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-muted-foreground">{review.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="border-0 shadow-xl">
                <CardContent className="p-6">
                  {/* Price */}
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-bold text-foreground">€{property.pricePerNight}</span>
                    <span className="text-muted-foreground">/ notte</span>
                  </div>

                  {/* Dates & Guests */}
                  <div className="border border-border rounded-xl overflow-hidden mb-4">
                    <div className="grid grid-cols-2 border-b border-border">
                      <div className="p-3 border-r border-border">
                        <label className="text-xs font-bold uppercase text-foreground">CHECK-IN</label>
                        <p className="text-sm text-muted-foreground">{format(parseISO(checkIn), "dd/MM/yyyy")}</p>
                      </div>
                      <div className="p-3">
                        <label className="text-xs font-bold uppercase text-foreground">CHECK-OUT</label>
                        <p className="text-sm text-muted-foreground">{format(parseISO(checkOut), "dd/MM/yyyy")}</p>
                      </div>
                    </div>
                    <div className="p-3">
                      <label className="text-xs font-bold uppercase text-foreground">OSPITI</label>
                      <p className="text-sm text-muted-foreground">{guests} ospite{guests > 1 ? "s" : ""}</p>
                    </div>
                  </div>

                  {/* Guest Form */}
                  <div className="space-y-3 mb-4">
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Nome"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="rounded-lg"
                      />
                      <Input
                        placeholder="Cognome"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="rounded-lg"
                      />
                    </div>
                    <Input
                      type="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="rounded-lg"
                    />
                    <Input
                      type="tel"
                      placeholder="Telefono"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="rounded-lg"
                    />
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-2 pb-4 border-b border-border mb-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground underline">€{property.pricePerNight} x {nights} notti</span>
                      <span>€{subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground underline">Pulizia</span>
                      <span>€{cleaningFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground underline">Commissione servizio</span>
                      <span>€{serviceFee}</span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-bold text-lg">Totale</span>
                    <span className="font-bold text-lg">€{total}</span>
                  </div>

                  {/* Book Button */}
                  <Button 
                    className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl h-12 text-lg"
                    disabled={!formData.firstName || !formData.lastName || !formData.email}
                  >
                    Prenota ora
                  </Button>

                  <p className="text-center text-sm text-muted-foreground mt-3">
                    Non ti verrà addebitato nulla oggi
                  </p>

                  {/* Badges */}
                  <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Shield className="w-4 h-4" />
                      Pagamento sicuro
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CheckCircle className="w-4 h-4" />
                      Conferma immediata
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Host Card */}
              <Card className="border-0 shadow-lg mt-4">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-lg">
                      {property.host.image}
                    </div>
                    <div>
                      <p className="font-semibold">{property.host.name}</p>
                      <p className="text-sm text-muted-foreground">Risponde {property.host.responseTime.toLowerCase()}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-4 rounded-xl">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Contatta host
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


