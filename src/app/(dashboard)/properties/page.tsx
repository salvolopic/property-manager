"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Home, 
  MapPin, 
  Users, 
  BedDouble, 
  Wifi, 
  Car, 
  Waves,
  Flame,
  Coffee,
  Plus,
  X,
  Check,
  Building2
} from "lucide-react";
import { cn } from "@/lib/utils";

type PropertyType = "villa" | "apartment" | "house" | "bnb";

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  type: PropertyType;
  rooms: number;
  beds: number;
  maxGuests: number;
  pricePerNight: number;
  status: "active" | "inactive";
  amenities: string[];
  bookings: number;
  revenue: number;
}

const initialProperties: Property[] = [
  {
    id: "1",
    name: "Villa sul Mare",
    address: "Via della Spiaggia 123",
    city: "Lecce",
    type: "villa",
    rooms: 4,
    beds: 6,
    maxGuests: 8,
    pricePerNight: 250,
    status: "active",
    amenities: ["wifi", "pool", "parking"],
    bookings: 3,
    revenue: 4000
  },
  {
    id: "2",
    name: "Appartamento Centro Storico",
    address: "Piazza Duomo 1",
    city: "Lecce",
    type: "apartment",
    rooms: 2,
    beds: 2,
    maxGuests: 4,
    pricePerNight: 120,
    status: "active",
    amenities: ["wifi", "ac"],
    bookings: 2,
    revenue: 780
  },
  {
    id: "3",
    name: "Loft Design",
    address: "Via Roma 45",
    city: "Milano",
    type: "apartment",
    rooms: 1,
    beds: 1,
    maxGuests: 2,
    pricePerNight: 180,
    status: "active",
    amenities: ["wifi", "ac", "gym"],
    bookings: 2,
    revenue: 900
  },
  {
    id: "4",
    name: "Chalet Montagna",
    address: "Via delle Alpi 12",
    city: "Courmayeur",
    type: "house",
    rooms: 3,
    beds: 4,
    maxGuests: 6,
    pricePerNight: 320,
    status: "active",
    amenities: ["wifi", "fireplace", "parking"],
    bookings: 2,
    revenue: 2800
  },
  {
    id: "5",
    name: "B&B Il Girasole",
    address: "Via del Sole 88",
    city: "Firenze",
    type: "bnb",
    rooms: 5,
    beds: 5,
    maxGuests: 10,
    pricePerNight: 95,
    status: "active",
    amenities: ["wifi", "breakfast", "garden"],
    bookings: 2,
    revenue: 475
  }
];

const amenityIcons: Record<string, any> = {
  wifi: Wifi,
  pool: Waves,
  parking: Car,
  ac: Users,
  fireplace: Flame,
  breakfast: Coffee,
  gym: Users,
  garden: Home
};

const availableAmenities = [
  { key: "wifi", label: "WiFi" },
  { key: "pool", label: "Piscina" },
  { key: "parking", label: "Parcheggio" },
  { key: "ac", label: "Aria Condizionata" },
  { key: "fireplace", label: "Camino" },
  { key: "breakfast", label: "Colazione" },
  { key: "gym", label: "Palestra" },
  { key: "garden", label: "Giardino" },
];

const typeLabels: Record<string, string> = {
  villa: "Villa",
  apartment: "Appartamento",
  house: "Casa",
  bnb: "B&B"
};

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    type: "apartment" as PropertyType,
    rooms: 1,
    beds: 1,
    maxGuests: 2,
    pricePerNight: 100,
    amenities: [] as string[],
  });

  const handleOpenDialog = (property?: Property) => {
    if (property) {
      setSelectedProperty(property);
      setFormData({
        name: property.name,
        address: property.address,
        city: property.city,
        type: property.type,
        rooms: property.rooms,
        beds: property.beds,
        maxGuests: property.maxGuests,
        pricePerNight: property.pricePerNight,
        amenities: property.amenities,
      });
    } else {
      setSelectedProperty(null);
      setFormData({
        name: "",
        address: "",
        city: "",
        type: "apartment",
        rooms: 1,
        beds: 1,
        maxGuests: 2,
        pricePerNight: 100,
        amenities: [],
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (selectedProperty) {
      // Edit existing
      setProperties(prev => prev.map(p => 
        p.id === selectedProperty.id 
          ? { ...p, ...formData }
          : p
      ));
    } else {
      // Add new
      const newProperty: Property = {
        id: Date.now().toString(),
        ...formData,
        status: "active",
        bookings: 0,
        revenue: 0,
      };
      setProperties(prev => [...prev, newProperty]);
    }
    setIsDialogOpen(false);
  };

  const toggleAmenity = (key: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(key)
        ? prev.amenities.filter(a => a !== key)
        : [...prev.amenities, key]
    }));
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
          <h1 className="text-3xl font-bold text-foreground">Proprietà</h1>
          <p className="text-muted-foreground mt-1">Gestisci le tue strutture</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{properties.length}</p>
            <p className="text-sm text-muted-foreground">Strutture</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">€{properties.reduce((acc, p) => acc + p.revenue, 0).toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Entrate totali</p>
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2 rounded-xl shadow-lg shadow-violet-500/25"
          >
            <Plus className="w-4 h-4" />
            Aggiungi Proprietà
          </Button>
        </div>
      </motion.div>

      {/* Grid proprietà */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {properties.map((property, index) => (
          <motion.div
            key={property.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card 
              className="border-0 shadow-lg hover:shadow-xl transition-all overflow-hidden group cursor-pointer"
              onClick={() => handleOpenDialog(property)}
            >
              <CardContent className="p-0">
                <div className="flex">
                  {/* Immagine placeholder con gradiente */}
                  <div className="w-32 bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                    <Home className="w-12 h-12 text-white/80" />
                  </div>
                  
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="text-xs font-medium">
                            {typeLabels[property.type]}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "text-xs",
                              property.status === "active" 
                                ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10" 
                                : "text-slate-500 border-slate-300 bg-slate-100"
                            )}
                          >
                            {property.status === "active" ? "Attiva" : "Inattiva"}
                          </Badge>
                        </div>
                        <h3 className="font-bold text-lg text-foreground">{property.name}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                          <MapPin className="w-4 h-4" />
                          <span>{property.address}, {property.city}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">€{property.pricePerNight}</p>
                        <p className="text-xs text-muted-foreground">/notte</p>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 mt-4 pt-4 border-t border-border">
                      <div className="flex items-center gap-2">
                        <BedDouble className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{property.rooms} camere</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Max {property.maxGuests}</span>
                      </div>
                      <div className="ml-auto flex gap-1">
                        {property.amenities.slice(0, 3).map((amenity) => {
                          const Icon = amenityIcons[amenity] || Home;
                          return (
                            <div 
                              key={amenity} 
                              className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center"
                              title={amenity}
                            >
                              <Icon className="w-4 h-4 text-muted-foreground" />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Revenue */}
                    <div className="mt-4 flex items-center justify-between bg-secondary rounded-lg p-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Prenotazioni</p>
                        <p className="font-bold text-foreground">{property.bookings}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Entrate</p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">€{property.revenue}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Dialog Aggiungi/Modifica Proprietà */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-violet-500" />
              {selectedProperty ? "Modifica Proprietà" : "Nuova Proprietà"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label>Nome Proprietà</Label>
              <Input 
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Es. Villa sul Mare"
                className="mt-1"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Indirizzo</Label>
                <Input 
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Via..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Città</Label>
                <Input 
                  value={formData.city}
                  onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="Es. Roma"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Tipo</Label>
              <div className="flex gap-2 mt-1">
                {(["villa", "apartment", "house", "bnb"] as PropertyType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFormData(prev => ({ ...prev, type }))}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      formData.type === type
                        ? "bg-violet-500 text-white shadow-lg shadow-violet-500/25"
                        : "bg-secondary text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {typeLabels[type]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>Camere</Label>
                <Input 
                  type="number"
                  min={1}
                  value={formData.rooms}
                  onChange={(e) => setFormData(prev => ({ ...prev, rooms: parseInt(e.target.value) || 1 }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Letti</Label>
                <Input 
                  type="number"
                  min={1}
                  value={formData.beds}
                  onChange={(e) => setFormData(prev => ({ ...prev, beds: parseInt(e.target.value) || 1 }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Ospiti</Label>
                <Input 
                  type="number"
                  min={1}
                  value={formData.maxGuests}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxGuests: parseInt(e.target.value) || 1 }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Prezzo/Notte</Label>
                <Input 
                  type="number"
                  min={1}
                  value={formData.pricePerNight}
                  onChange={(e) => setFormData(prev => ({ ...prev, pricePerNight: parseInt(e.target.value) || 1 }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Servizi</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {availableAmenities.map((amenity) => {
                  const isSelected = formData.amenities.includes(amenity.key);
                  const Icon = amenityIcons[amenity.key];
                  return (
                    <button
                      key={amenity.key}
                      onClick={() => toggleAmenity(amenity.key)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                        isSelected
                          ? "bg-violet-500 text-white shadow-lg shadow-violet-500/25"
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {amenity.label}
                      {isSelected && <Check className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1 rounded-xl"
                onClick={() => setIsDialogOpen(false)}
              >
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
                onClick={handleSave}
                disabled={!formData.name || !formData.address || !formData.city}
              >
                <Check className="w-4 h-4 mr-2" />
                {selectedProperty ? "Salva Modifiche" : "Aggiungi Proprietà"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
