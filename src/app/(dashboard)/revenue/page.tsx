"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  TrendingUp, Calendar, AlertCircle, Plus, Trash2, Edit3, 
  Sparkles, Zap, Globe, PartyPopper, Trophy, Info,
  ChevronUp, ChevronDown, Target, BarChart3
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameMonth, isToday } from "date-fns";
import { it } from "date-fns/locale";

// Tipi
interface PricingEvent {
  id: string;
  name: string;
  type: "holiday" | "local_festival" | "sports" | "concert" | "custom";
  startDate: string;
  endDate: string;
  impact: "low" | "medium" | "high" | "extreme";
  priceMultiplier: number;
  isRecurring: boolean;
  description?: string;
  source?: string;
}

interface Property {
  id: string;
  name: string;
  basePrice: number;
  location: string;
}

// Dati mock proprietà
const properties: Property[] = [
  { id: "1", name: "Villa Bella Vista", basePrice: 150, location: "Firenze" },
  { id: "2", name: "Casa sul Lago", basePrice: 120, location: "Como" },
  { id: "3", name: "Appartamento Centro", basePrice: 90, location: "Roma" },
];

// Eventi di default con fonti esterne
const defaultEvents: PricingEvent[] = [
  {
    id: "1",
    name: "Capodanno",
    type: "holiday",
    startDate: "2025-01-01",
    endDate: "2025-01-02",
    impact: "extreme",
    priceMultiplier: 2.0,
    isRecurring: true,
    description: "Festa di Capodanno - Picco di domanda nazionale",
    source: "Calendario Nazionale",
  },
  {
    id: "2",
    name: "Carnevale di Viareggio",
    type: "local_festival",
    startDate: "2025-02-15",
    endDate: "2025-03-05",
    impact: "high",
    priceMultiplier: 1.6,
    isRecurring: true,
    description: "Famoso carnevale toscano con sfilate dei carri allegorici",
    source: "Comune di Viareggio",
  },
  {
    id: "3",
    name: "Pasqua",
    type: "holiday",
    startDate: "2025-04-18",
    endDate: "2025-04-21",
    impact: "high",
    priceMultiplier: 1.5,
    isRecurring: true,
    description: "Weekend di Pasqua - Aumento viaggi familiari",
    source: "Calendario Nazionale",
  },
  {
    id: "4",
    name: "Ferragosto",
    type: "holiday",
    startDate: "2025-08-10",
    endDate: "2025-08-20",
    impact: "extreme",
    priceMultiplier: 1.8,
    isRecurring: true,
    description: "Ferragosto - Picco assoluto alta stagione estiva",
    source: "Calendario Nazionale",
  },
  {
    id: "5",
    name: "Concerto Coldplay - Milano",
    type: "concert",
    startDate: "2025-06-15",
    endDate: "2025-06-16",
    impact: "medium",
    priceMultiplier: 1.3,
    isRecurring: false,
    description: "Concerto allo Stadio San Siro - Aumento domanda hotel",
    source: "TicketOne / Viagogo",
  },
  {
    id: "6",
    name: "Gran Premio F1 Monza",
    type: "sports",
    startDate: "2025-09-05",
    endDate: "2025-09-07",
    impact: "high",
    priceMultiplier: 1.7,
    isRecurring: true,
    description: "Gran Premio d'Italia - Invasione turistica internazionale",
    source: "Formula1.com",
  },
  {
    id: "7",
    name: "Salone del Mobile Milano",
    type: "local_festival",
    startDate: "2025-04-08",
    endDate: "2025-04-13",
    impact: "medium",
    priceMultiplier: 1.4,
    isRecurring: true,
    description: "Evento internazionale del design - Business travel",
    source: "Salonemilano.it",
  },
  {
    id: "8",
    name: "Lucca Comics & Games",
    type: "local_festival",
    startDate: "2025-10-30",
    endDate: "2025-11-02",
    impact: "high",
    priceMultiplier: 1.5,
    isRecurring: true,
    description: "Più grande fiera fumetto d'Europa - 200k+ visitatori",
    source: "Luccacomicsandgames.com",
  },
];

const impactConfig = {
  low: { label: "Basso", color: "bg-blue-500", light: "bg-blue-500/10", text: "text-blue-600", multiplierRange: "1.1x - 1.2x" },
  medium: { label: "Medio", color: "bg-yellow-500", light: "bg-yellow-500/10", text: "text-yellow-600", multiplierRange: "1.2x - 1.4x" },
  high: { label: "Alto", color: "bg-orange-500", light: "bg-orange-500/10", text: "text-orange-600", multiplierRange: "1.4x - 1.7x" },
  extreme: { label: "Estremo", color: "bg-red-500", light: "bg-red-500/10", text: "text-red-600", multiplierRange: "1.7x - 2.5x" },
};

const typeConfig = {
  holiday: { label: "Festività", icon: Calendar, color: "bg-violet-500" },
  local_festival: { label: "Festival Locale", icon: PartyPopper, color: "bg-pink-500" },
  sports: { label: "Evento Sportivo", icon: Trophy, color: "bg-emerald-500" },
  concert: { label: "Concerto", icon: Sparkles, color: "bg-amber-500" },
  custom: { label: "Custom", icon: Zap, color: "bg-cyan-500" },
};

export default function RevenuePage() {
  const [selectedProperty, setSelectedProperty] = useState<Property>(properties[0]);
  const [currentMonth, setCurrentMonth] = useState(new Date(2025, 0));
  const [events, setEvents] = useState<PricingEvent[]>(defaultEvents);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<PricingEvent | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Calcolo statistiche
  const stats = useMemo(() => {
    const totalEvents = events.length;
    const extremeEvents = events.filter(e => e.impact === "extreme").length;
    const highEvents = events.filter(e => e.impact === "high").length;
    const avgMultiplier = events.reduce((sum, e) => sum + e.priceMultiplier, 0) / events.length;
    const recurringEvents = events.filter(e => e.isRecurring).length;
    
    // Stima revenue aumentata per il mese corrente
    const daysInMonth = eachDayOfInterval({
      start: startOfMonth(currentMonth),
      end: endOfMonth(currentMonth),
    });
    
    let totalBaseRevenue = 0;
    let totalAdjustedRevenue = 0;
    
    daysInMonth.forEach(day => {
      const dayEvents = events.filter(e => {
        const start = new Date(e.startDate);
        const end = new Date(e.endDate);
        return day >= start && day <= end;
      });
      
      const multiplier = dayEvents.length > 0 ? Math.max(...dayEvents.map(e => e.priceMultiplier)) : 1;
      totalBaseRevenue += selectedProperty.basePrice;
      totalAdjustedRevenue += selectedProperty.basePrice * multiplier;
    });
    
    return {
      totalEvents,
      extremeEvents,
      highEvents,
      avgMultiplier: avgMultiplier.toFixed(2),
      recurringEvents,
      potentialIncrease: totalAdjustedRevenue - totalBaseRevenue,
      potentialIncreasePercent: ((totalAdjustedRevenue - totalBaseRevenue) / totalBaseRevenue * 100).toFixed(0),
    };
  }, [events, currentMonth, selectedProperty]);

  // Eventi del mese corrente
  const monthEvents = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    
    return events.filter(e => {
      const eventStart = new Date(e.startDate);
      const eventEnd = new Date(e.endDate);
      return (eventStart >= start && eventStart <= end) || 
             (eventEnd >= start && eventEnd <= end) ||
             (eventStart <= start && eventEnd >= end);
    }).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [events, currentMonth]);

  // Giorni del calendario con prezzi
  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getDayPrice = (date: Date) => {
    const dayEvents = events.filter(e => {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      return date >= start && date <= end;
    });
    
    if (dayEvents.length === 0) return { price: selectedProperty.basePrice, multiplier: 1, events: [] };
    
    const maxMultiplier = Math.max(...dayEvents.map(e => e.priceMultiplier));
    return {
      price: Math.round(selectedProperty.basePrice * maxMultiplier),
      multiplier: maxMultiplier,
      events: dayEvents,
    };
  };

  const handleSaveEvent = (eventData: Partial<PricingEvent>) => {
    if (editingEvent) {
      setEvents(events.map(e => e.id === editingEvent.id ? { ...e, ...eventData } as PricingEvent : e));
    } else {
      const newEvent: PricingEvent = {
        id: Date.now().toString(),
        name: eventData.name || "Nuovo Evento",
        type: eventData.type || "custom",
        startDate: eventData.startDate || new Date().toISOString().split("T")[0],
        endDate: eventData.endDate || new Date().toISOString().split("T")[0],
        impact: eventData.impact || "medium",
        priceMultiplier: eventData.priceMultiplier || 1.2,
        isRecurring: eventData.isRecurring || false,
        description: eventData.description,
        source: eventData.source || "Manuale",
      };
      setEvents([...events, newEvent]);
    }
    setShowAddModal(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-violet-600" />
            Revenue Intelligence
          </h1>
          <p className="text-muted-foreground mt-1">
            Ottimizzazione prezzi basata su eventi esterni e analisi mercato
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select 
            value={selectedProperty.id} 
            onValueChange={(id) => setSelectedProperty(properties.find(p => p.id === id) || properties[0])}
          >
            <SelectTrigger className="w-[250px] rounded-xl">
              <Globe className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {properties.map(p => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name} - €{p.basePrice}/notte
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setShowAddModal(true)} className="rounded-xl bg-violet-600 hover:bg-violet-700">
            <Plus className="w-4 h-4 mr-2" />
            Aggiungi Evento
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-500/10 to-purple-500/5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Eventi Totali</p>
                <p className="text-3xl font-bold mt-1">{stats.totalEvents}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500/10 to-orange-500/5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Alto Impatto</p>
                <p className="text-3xl font-bold mt-1">{stats.extremeEvents + stats.highEvents}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Moltiplicatore Medio</p>
                <p className="text-3xl font-bold mt-1">{stats.avgMultiplier}x</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500/10 to-yellow-500/5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Potenziale +{stats.potentialIncreasePercent}%</p>
                <p className="text-2xl font-bold mt-1">+€{stats.potentialIncrease.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">questo mese</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Panoramica</TabsTrigger>
          <TabsTrigger value="calendar" className="rounded-lg">Calendario Prezzi</TabsTrigger>
          <TabsTrigger value="events" className="rounded-lg">Gestione Eventi</TabsTrigger>
        </TabsList>

        {/* Tab Panoramica */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Prossimi Eventi */}
            <Card className="lg:col-span-2 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-violet-600" />
                  Prossimi Eventi ad Alto Impatto
                </CardTitle>
                <CardDescription>Eventi che influenzeranno i prezzi nei prossimi mesi</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {events
                    .filter(e => new Date(e.startDate) >= new Date())
                    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                    .slice(0, 5)
                    .map(event => {
                      const TypeIcon = typeConfig[event.type].icon;
                      return (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                        >
                          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", typeConfig[event.type].color.replace("bg-", "bg-opacity-20 bg-"))}>
                            <TypeIcon className={cn("w-6 h-6", typeConfig[event.type].color.replace("bg-", "text-"))} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{event.name}</span>
                              <Badge className={cn(impactConfig[event.impact].light, impactConfig[event.impact].text)}>
                                {impactConfig[event.impact].label}
                              </Badge>
                              {event.isRecurring && (
                                <Badge variant="outline" className="text-xs">Ricorrente</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(event.startDate), "dd MMM", { locale: it })} - {format(new Date(event.endDate), "dd MMM yyyy", { locale: it })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-violet-600">{event.priceMultiplier}x</p>
                            <p className="text-xs text-muted-foreground">moltiplicatore</p>
                          </div>
                        </motion.div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>

            {/* Distribuzione Impatti */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Distribuzione Impatti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(impactConfig).map(([key, config]) => {
                  const count = events.filter(e => e.impact === key).length;
                  const percentage = (count / events.length) * 100;
                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{config.label}</span>
                        <span className="text-sm text-muted-foreground">{count} eventi</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full transition-all", config.color)} 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Fonti Dati */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-violet-600" />
                Fonti Dati Esterne
              </CardTitle>
              <CardDescription>
                Prossimamente: integrazione automatica con fonti esterne per il rilevamento eventi
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: "Calendario Festività", status: "active", icon: Calendar },
                  { name: "Eventi Sportivi", status: "active", icon: Trophy },
                  { name: "Concerti & Show", status: "pending", icon: Sparkles },
                  { name: "Festival Locali", status: "pending", icon: PartyPopper },
                ].map((source, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-secondary/50 flex items-center gap-3">
                    <source.icon className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{source.name}</p>
                      <Badge variant={source.status === "active" ? "default" : "secondary"} className="text-xs">
                        {source.status === "active" ? "Attivo" : "In arrivo"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Calendario Prezzi */}
        <TabsContent value="calendar">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Calendario Prezzi Dinamici</CardTitle>
                  <CardDescription>
                    Prezzi raccomandati per {selectedProperty.name} - Base: €{selectedProperty.basePrice}/notte
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <span className="text-lg font-semibold min-w-[150px] text-center capitalize">
                    {format(currentMonth, "MMMM yyyy", { locale: it })}
                  </span>
                  <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Legenda */}
              <div className="flex flex-wrap gap-4 mb-6 p-4 bg-secondary/50 rounded-xl">
                <span className="text-sm font-medium">Legenda prezzi:</span>
                {Object.entries(impactConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className={cn("w-3 h-3 rounded-full", config.color)} />
                    <span className="text-sm text-muted-foreground">{config.label} ({config.multiplierRange})</span>
                  </div>
                ))}
              </div>

              {/* Griglia Calendario */}
              <div className="grid grid-cols-7 gap-2">
                {["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"].map(day => (
                  <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
                    {day}
                  </div>
                ))}
                {calendarDays.map((date, idx) => {
                  const { price, multiplier, events: dayEvents } = getDayPrice(date);
                  const hasEvent = dayEvents.length > 0;
                  const impact = hasEvent ? dayEvents[0].impact : null;
                  
                  return (
                    <motion.div
                      key={date.toISOString()}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.01 }}
                      className={cn(
                        "aspect-square p-2 rounded-xl border-2 transition-all cursor-pointer",
                        hasEvent 
                          ? impactConfig[impact!].light + " border-transparent"
                          : "bg-secondary/30 border-border",
                        isToday(date) && "ring-2 ring-violet-600"
                      )}
                    >
                      <div className="flex justify-between items-start">
                        <span className={cn(
                          "text-sm font-medium",
                          date.getDay() === 0 || date.getDay() === 6 ? "text-violet-600" : ""
                        )}>
                          {format(date, "d")}
                        </span>
                        {hasEvent && (
                          <div className={cn("w-2 h-2 rounded-full", impactConfig[impact!].color)} />
                        )}
                      </div>
                      <div className="mt-2">
                        <p className={cn(
                          "text-lg font-bold",
                          hasEvent ? "text-violet-600" : "text-foreground"
                        )}>
                          €{price}
                        </p>
                        {hasEvent && (
                          <p className="text-xs text-muted-foreground">{multiplier}x</p>
                        )}
                      </div>
                      {dayEvents.length > 1 && (
                        <div className="absolute bottom-1 right-1 flex -space-x-1">
                          {dayEvents.slice(0, 3).map((_, i) => (
                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Gestione Eventi */}
        <TabsContent value="events">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Tutti gli Eventi</CardTitle>
              <CardDescription>Gestisci gli eventi che influenzano i prezzi</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {events.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()).map(event => {
                  const TypeIcon = typeConfig[event.type].icon;
                  return (
                    <motion.div
                      key={event.id}
                      layout
                      className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors group"
                    >
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", typeConfig[event.type].color)}>
                        <TypeIcon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-lg">{event.name}</span>
                          <Badge className={cn(impactConfig[event.impact].light, impactConfig[event.impact].text)}>
                            {impactConfig[event.impact].label}
                          </Badge>
                          {event.isRecurring && (
                            <Badge variant="outline">Ricorrente</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(event.startDate), "dd MMM yyyy", { locale: it })} - {format(new Date(event.endDate), "dd MMM yyyy", { locale: it })}
                        </p>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                        )}
                        {event.source && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Globe className="w-3 h-3" /> Fonte: {event.source}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-violet-600">{event.priceMultiplier}x</p>
                        <p className="text-xs text-muted-foreground">moltiplicatore</p>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => { setEditingEvent(event); setShowAddModal(true); }}
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal Aggiungi/Modifica Evento */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingEvent ? "Modifica Evento" : "Aggiungi Nuovo Evento"}</DialogTitle>
            <DialogDescription>
              Definisci un evento che influenzerà i prezzi della proprietà
            </DialogDescription>
          </DialogHeader>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleSaveEvent({
                name: formData.get("name") as string,
                type: formData.get("type") as PricingEvent["type"],
                startDate: formData.get("startDate") as string,
                endDate: formData.get("endDate") as string,
                impact: formData.get("impact") as PricingEvent["impact"],
                priceMultiplier: parseFloat(formData.get("priceMultiplier") as string),
                isRecurring: formData.get("isRecurring") === "on",
                description: formData.get("description") as string,
                source: formData.get("source") as string,
              });
            }}
            className="space-y-4 mt-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nome Evento</Label>
                <Input name="name" defaultValue={editingEvent?.name} placeholder="Es. Festival di Sanremo" required />
              </div>
              <div>
                <Label>Tipo</Label>
                <Select name="type" defaultValue={editingEvent?.type || "custom"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="holiday">Festività</SelectItem>
                    <SelectItem value="local_festival">Festival Locale</SelectItem>
                    <SelectItem value="sports">Evento Sportivo</SelectItem>
                    <SelectItem value="concert">Concerto</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Impatto</Label>
                <Select name="impact" defaultValue={editingEvent?.impact || "medium"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Basso (1.1-1.2x)</SelectItem>
                    <SelectItem value="medium">Medio (1.2-1.4x)</SelectItem>
                    <SelectItem value="high">Alto (1.4-1.7x)</SelectItem>
                    <SelectItem value="extreme">Estremo (1.7-2.5x)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Data Inizio</Label>
                <Input name="startDate" type="date" defaultValue={editingEvent?.startDate} required />
              </div>
              <div>
                <Label>Data Fine</Label>
                <Input name="endDate" type="date" defaultValue={editingEvent?.endDate} required />
              </div>
              <div>
                <Label>Moltiplicatore Prezzo</Label>
                <Input 
                  name="priceMultiplier" 
                  type="number" 
                  step="0.1" 
                  min="1" 
                  max="5"
                  defaultValue={editingEvent?.priceMultiplier || 1.2} 
                  required 
                />
              </div>
              <div>
                <Label>Fonte</Label>
                <Input name="source" defaultValue={editingEvent?.source || "Manuale"} placeholder="Es. TicketOne" />
              </div>
              <div className="col-span-2">
                <Label>Descrizione</Label>
                <Input name="description" defaultValue={editingEvent?.description} placeholder="Descrizione dell'evento..." />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <Switch name="isRecurring" defaultChecked={editingEvent?.isRecurring} />
                <Label className="!mt-0">Evento ricorrente (ogni anno)</Label>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => { setShowAddModal(false); setEditingEvent(null); }}
              >
                Annulla
              </Button>
              <Button type="submit" className="flex-1 bg-violet-600 hover:bg-violet-700">
                {editingEvent ? "Salva Modifiche" : "Aggiungi Evento"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
