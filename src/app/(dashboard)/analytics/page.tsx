"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  DollarSign,
  Star,
  Smartphone,
  Laptop,
  Globe,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  MousePointer,
  Clock,
  Percent,
  PieChart,
  BarChart3,
  LineChart,
  Activity,
  Target,
  MapPin,
  Building,
  Share2,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart as ReLineChart,
  Line,
  Area,
  AreaChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

// Channel data with colors for dark mode support
const channelData = [
  { name: "Direct", value: 45, revenue: 42500, color: "#8b5cf6", colorClass: "bg-violet-500" },
  { name: "Booking.com", value: 32, revenue: 31200, color: "#3b82f6", colorClass: "bg-blue-500" },
  { name: "Airbnb", value: 28, revenue: 28400, color: "#f43f5e", colorClass: "bg-rose-500" },
  { name: "Expedia", value: 12, revenue: 11500, color: "#f59e0b", colorClass: "bg-amber-500" },
  { name: "Altro", value: 8, revenue: 6800, color: "#64748b", colorClass: "bg-slate-500" },
];

const deviceData = [
  { name: "Mobile", value: 58, fill: "#3b82f6" },
  { name: "Desktop", value: 35, fill: "#8b5cf6" },
  { name: "Tablet", value: 7, fill: "#f59e0b" },
];

const geoData = [
  { country: "Italia", visitors: 2450, bookings: 89, flag: "🇮🇹", conversion: 3.6 },
  { country: "Germania", visitors: 890, bookings: 34, flag: "🇩🇪", conversion: 3.8 },
  { country: "Francia", visitors: 650, bookings: 21, flag: "🇫🇷", conversion: 3.2 },
  { country: "UK", visitors: 520, bookings: 18, flag: "🇬🇧", conversion: 3.5 },
  { country: "USA", visitors: 340, bookings: 8, flag: "🇺🇸", conversion: 2.4 },
  { country: "Altro", visitors: 450, bookings: 12, flag: "🌍", conversion: 2.7 },
];

const monthlyData = [
  { month: "Gen", revenue: 12500, bookings: 18, occupancy: 65 },
  { month: "Feb", revenue: 15200, bookings: 22, occupancy: 72 },
  { month: "Mar", revenue: 18900, bookings: 28, occupancy: 78 },
  { month: "Apr", revenue: 22400, bookings: 34, occupancy: 82 },
  { month: "Mag", revenue: 26800, bookings: 41, occupancy: 85 },
  { month: "Giu", revenue: 31200, bookings: 48, occupancy: 88 },
  { month: "Lug", revenue: 38500, bookings: 56, occupancy: 94 },
  { month: "Ago", revenue: 42100, bookings: 62, occupancy: 98 },
  { month: "Set", revenue: 35800, bookings: 52, occupancy: 91 },
  { month: "Ott", revenue: 28400, bookings: 42, occupancy: 84 },
  { month: "Nov", revenue: 19800, bookings: 29, occupancy: 76 },
  { month: "Dic", revenue: 16500, bookings: 24, occupancy: 71 },
];

const propertyData = [
  { id: "all", name: "Tutte le proprietà" },
  { id: "prop-1", name: "Villa Bella Vista" },
  { id: "prop-2", name: "Casa sul Lago" },
  { id: "prop-3", name: "Appartamento Centro" },
];

const kpiData = [
  { subject: "Occupazione", A: 85, fullMark: 100 },
  { subject: "Soddisfazione", A: 92, fullMark: 100 },
  { subject: "Conversione", A: 78, fullMark: 100 },
  { subject: "Recensioni", A: 88, fullMark: 100 },
  { subject: "Fidelizzazione", A: 82, fullMark: 100 },
  { subject: "Revenue", A: 90, fullMark: 100 },
];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("30");
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [activeMetric, setActiveMetric] = useState<string | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<{ open: boolean; title?: string; data?: any }>({ open: false });
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  const stats = {
    totalRevenue: 307600,
    revenueChange: 18.5,
    totalBookings: 376,
    bookingsChange: 12.3,
    avgOccupancy: 82,
    occupancyChange: 5.2,
    conversionRate: 3.8,
    conversionChange: -0.5,
    pageViews: 25850,
    avgRating: 4.8,
  };

  const handleExport = () => {
    const data = { dateRange, selectedProperty, channelData, monthlyData };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover text-popover-foreground p-3 rounded-lg border shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, idx: number) => (
            <p key={idx} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value?.toLocaleString()}
              {entry.name === "Revenue" ? "€" : entry.name === "Occupazione" ? "%" : ""}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Analisi performance e statistiche avanzate
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={selectedProperty} onValueChange={setSelectedProperty}>
            <SelectTrigger className="w-[200px] rounded-xl">
              <Building className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {propertyData.map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px] rounded-xl">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Ultimi 7 giorni</SelectItem>
              <SelectItem value="30">Ultimi 30 giorni</SelectItem>
              <SelectItem value="90">Ultimi 3 mesi</SelectItem>
              <SelectItem value="365">Ultimo anno</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="rounded-xl" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Esporta
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { 
            label: "Fatturato", 
            value: `€${stats.totalRevenue.toLocaleString()}`, 
            change: stats.revenueChange, 
            icon: DollarSign, 
            color: "emerald",
            onClick: () => setShowDetailModal({ open: true, title: "Dettaglio Fatturato", data: monthlyData })
          },
          { 
            label: "Prenotazioni", 
            value: stats.totalBookings.toString(), 
            change: stats.bookingsChange, 
            icon: Calendar, 
            color: "violet",
            onClick: () => setShowDetailModal({ open: true, title: "Dettaglio Prenotazioni", data: channelData })
          },
          { 
            label: "Occupazione", 
            value: `${stats.avgOccupancy}%`, 
            change: stats.occupancyChange, 
            icon: Percent, 
            color: "blue",
            onClick: () => setShowDetailModal({ open: true, title: "Dettaglio Occupazione", data: monthlyData })
          },
          { 
            label: "Conversione", 
            value: `${stats.conversionRate}%`, 
            change: stats.conversionChange, 
            icon: MousePointer, 
            color: "amber",
            onClick: () => setShowDetailModal({ open: true, title: "Dettaglio Conversione", data: geoData })
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card 
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]"
              onClick={stat.onClick}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                    <div className={cn(
                      "flex items-center gap-1 text-xs mt-2",
                      stat.change > 0 ? "text-emerald-600" : "text-red-600"
                    )}>
                      {stat.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      <span>{Math.abs(stat.change)}% vs prec.</span>
                    </div>
                  </div>
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    `bg-${stat.color}-500/10`
                  )}>
                    <stat.icon className={cn("w-5 h-5", `text-${stat.color}-600 dark:text-${stat.color}-400`)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Channel Distribution - Pie Chart */}
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-violet-500" />
              Distribuzione Canali
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowDetailModal({ open: true, title: "Canali Dettaglio", data: channelData })}>
              <Eye className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    onMouseEnter={(_, index) => setHoveredChannel(channelData[index].name)}
                    onMouseLeave={() => setHoveredChannel(null)}
                    onClick={(data) => setShowDetailModal({ open: true, title: `Canale: ${data.name}`, data })}
                  >
                    {channelData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color}
                        stroke={hoveredChannel === entry.name ? "#fff" : "transparent"}
                        strokeWidth={hoveredChannel === entry.name ? 3 : 0}
                        style={{ cursor: "pointer" }}
                      />
                    ))}
                  </Pie>
                  <ReTooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="middle" 
                    align="right" 
                    layout="vertical"
                    iconType="circle"
                    wrapperStyle={{ paddingLeft: "20px" }}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            {/* Summary below chart */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border">
              {channelData.slice(0, 3).map((ch) => (
                <div key={ch.name} className="text-center">
                  <p className="text-lg font-bold" style={{ color: ch.color }}>{ch.value}</p>
                  <p className="text-xs text-muted-foreground truncate">{ch.name}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Device Breakdown */}
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-500" />
              Dispositivi
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowDetailModal({ open: true, title: "Dispositivi Dettaglio", data: deviceData })}>
              <Eye className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {deviceData.map((device, idx) => (
                <motion.div
                  key={device.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: device.fill }}
                      >
                        {device.name === "Mobile" && <Smartphone className="w-5 h-5" />}
                        {device.name === "Desktop" && <Laptop className="w-5 h-5" />}
                        {device.name === "Tablet" && <Activity className="w-5 h-5" />}
                      </div>
                      <span className="font-medium">{device.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold">{device.value}%</span>
                    </div>
                  </div>
                  <div className="h-3 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${device.value}%` }}
                      transition={{ duration: 1, delay: idx * 0.2 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: device.fill }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
            
            {/* Mini bar chart */}
            <div className="h-32 mt-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deviceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.2} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" hide />
                  <ReTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geography & KPI Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Geography */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-500" />
              Geografia Visitatori
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowDetailModal({ open: true, title: "Geografia Dettaglio", data: geoData })}>
              <Eye className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {geoData.map((geo, idx) => (
                <motion.div
                  key={geo.country}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between p-3 hover:bg-secondary rounded-xl cursor-pointer transition-colors"
                  onClick={() => setShowDetailModal({ open: true, title: `Paese: ${geo.country}`, data: geo })}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{geo.flag}</span>
                    <div>
                      <p className="font-medium">{geo.country}</p>
                      <p className="text-xs text-muted-foreground">{geo.visitors.toLocaleString()} visitatori</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="font-medium">{geo.bookings} prenotazioni</p>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                        geo.conversion < 3 && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                      )}
                    >
                      {geo.conversion}%
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Radar */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-500" />
              Performance KPI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={kpiData}>
                  <PolarGrid stroke="#374151" opacity={0.3} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "currentColor", fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Performance"
                    dataKey="A"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="#8b5cf6"
                    fillOpacity={0.3}
                  />
                  <ReTooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-2">
              <p className="text-sm text-muted-foreground">Punteggio medio</p>
              <p className="text-2xl font-bold text-violet-600">85.8</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <Card className="border-0 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <LineChart className="w-5 h-5 text-violet-500" />
            Andamento Ricavi e Prenotazioni
          </CardTitle>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-violet-500/10 text-violet-600 dark:text-violet-400">
              Ricavi
            </Badge>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400">
              Prenotazioni
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "currentColor", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis 
                  yAxisId="left" 
                  tick={{ fill: "currentColor", fontSize: 12 }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(value) => `€${value/1000}k`}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  tick={{ fill: "currentColor", fontSize: 12 }} 
                  axisLine={false} 
                  tickLine={false}
                />
                <ReTooltip content={<CustomTooltip />} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="bookings"
                  name="Prenotazioni"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorBookings)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={showDetailModal.open} onOpenChange={(open) => !open && setShowDetailModal({ open: false })}>
        <DialogContent className="max-w-2xl rounded-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-500" />
              {showDetailModal.title}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {Array.isArray(showDetailModal.data) ? (
              <div className="space-y-2">
                {showDetailModal.data.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                    <div className="flex items-center gap-3">
                      {item.flag && <span className="text-xl">{item.flag}</span>}
                      {item.color && <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />}
                      <div>
                        <p className="font-medium">{item.name || item.country || item.month}</p>
                        {item.revenue && <p className="text-sm text-muted-foreground">€{item.revenue.toLocaleString()}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant="outline">
                        {item.value || item.bookings || item.visitors}
                        {item.value ? "%" : item.bookings ? " prenotazioni" : " visitatori"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : showDetailModal.data ? (
              <div className="space-y-3">
                {Object.entries(showDetailModal.data).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                    <span className="font-medium capitalize">{key}</span>
                    <span className="text-muted-foreground">
                      {typeof value === "number" ? value.toLocaleString() : String(value)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
