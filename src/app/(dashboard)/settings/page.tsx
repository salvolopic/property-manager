"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import { 
  User, 
  Bell, 
  Shield, 
  Building2, 
  CreditCard, 
  Globe, 
  Palette,
  Mail,
  Smartphone,
  Moon,
  Sun,
  Monitor,
  CheckCircle2,
  Key,
  Eye,
  EyeOff,
  Save,
  AlertTriangle,
  FileText,
  Users,
  ChevronRight,
  Calendar
} from "lucide-react";

const sidebarItems = [
  { id: "profile", label: "Profilo", icon: User, description: "Informazioni personali" },
  { id: "property", label: "Proprietà", icon: Building2, description: "Impostazioni proprietà" },
  { id: "notifications", label: "Notifiche", icon: Bell, description: "Gestione alert" },
  { id: "security", label: "Sicurezza", icon: Shield, description: "Password e accesso" },
  { id: "billing", label: "Fatturazione", icon: CreditCard, description: "Pagamenti e abbonamento" },
  { id: "integrations", label: "Integrazioni", icon: Globe, description: "API e servizi" },
  { id: "appearance", label: "Aspetto", icon: Palette, description: "Tema e personalizzazione" },
];

const defaultNotifications = {
  emailNewBookings: true,
  emailCheckInOut: true,
  pushNotifications: false,
  weeklyReports: true,
  marketingUpdates: false,
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState(defaultNotifications);
  const themeContext = useTheme();
  const theme = themeContext?.theme;
  const setTheme = themeContext?.setTheme;
  const resolvedTheme = themeContext?.resolvedTheme;

  const handleNotificationChange = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-foreground">Impostazioni</h1>
        <p className="text-muted-foreground mt-1">Configura il tuo account e le preferenze</p>
      </motion.div>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-2"
        >
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-500/25"
                    : "hover:bg-muted text-muted-foreground"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  isActive ? "bg-white/20" : "bg-secondary"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("font-semibold", isActive ? "text-white" : "text-foreground")}>
                    {item.label}
                  </p>
                  <p className={cn("text-xs truncate", isActive ? "text-white/70" : "text-muted-foreground")}>
                    {item.description}
                  </p>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
              </button>
            );
          })}

          {/* Danger Zone */}
          <div className="pt-4 mt-4 border-t border-border">
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-900">Zona Pericolosa</p>
                    <p className="text-sm text-red-700 mt-1">Azioni irreversibili per il tuo account</p>
                    <Button variant="destructive" size="sm" className="mt-3 rounded-lg">
                      Elimina Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Avatar Section */}
                <Card className="border-0 shadow-lg overflow-hidden">
                  <div className="h-32 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
                  <CardContent className="p-6 relative">
                    <div className="absolute -top-12 left-6">
                      <div className="w-24 h-24 rounded-2xl bg-background p-1 shadow-xl">
                        <div className="w-full h-full rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-3xl font-bold">
                          A
                        </div>
                      </div>
                    </div>
                    <div className="pt-12">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-foreground">Admin User</h2>
                          <p className="text-muted-foreground">Property Manager</p>
                        </div>
                        <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2">
                          {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                          {saved ? "Salvato!" : "Salva Modifiche"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Form */}
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-violet-500" />
                      Informazioni Personali
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nome</Label>
                        <Input placeholder="Il tuo nome" defaultValue="Admin" className="rounded-xl bg-input" />
                      </div>
                      <div className="space-y-2">
                        <Label>Cognome</Label>
                        <Input placeholder="Il tuo cognome" defaultValue="User" className="rounded-xl bg-input" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="email" placeholder="email@example.com" defaultValue="admin@property.com" className="pl-10 rounded-xl bg-input" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Telefono</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="+39 333 1234567" className="pl-10 rounded-xl bg-input" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-amber-500" />
                      Preferenze Notifiche
                    </CardTitle>
                    <CardDescription>Scegli come e quando ricevere gli aggiornamenti</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { key: "emailNewBookings" as const, title: "Email Nuove Prenotazioni", desc: "Ricevi una mail per ogni nuova prenotazione", icon: Mail },
                      { key: "emailCheckInOut" as const, title: "Email Check-in/Out", desc: "Ricordi automatici per gli arrivi e partenze", icon: Calendar },
                      { key: "pushNotifications" as const, title: "Notifiche Push", desc: "Alert in tempo reale sul browser", icon: Smartphone },
                      { key: "weeklyReports" as const, title: "Report Settimanali", desc: "Riepilogo performance ogni lunedì", icon: FileText },
                      { key: "marketingUpdates" as const, title: "Notifiche Marketing", desc: "Aggiornamenti su nuove funzionalità", icon: Bell },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-secondary hover:bg-muted transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-background flex items-center justify-center shadow-sm border border-border">
                            <item.icon className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{item.title}</p>
                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                        <Switch 
                          checked={notifications[item.key]} 
                          onCheckedChange={() => handleNotificationChange(item.key)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "security" && (
              <motion.div
                key="security"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-emerald-500" />
                      Cambia Password
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Password Attuale</Label>
                      <div className="relative">
                        <Input type={showPassword ? "text" : "password"} className="pr-10 rounded-xl bg-input" />
                        <button 
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Nuova Password</Label>
                      <Input type="password" className="rounded-xl bg-input" />
                    </div>
                    <div className="space-y-2">
                      <Label>Conferma Nuova Password</Label>
                      <Input type="password" className="rounded-xl bg-input" />
                    </div>
                    <Button className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500">
                      Aggiorna Password
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-violet-500" />
                      Autenticazione a Due Fattori
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-secondary">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                          <Shield className="w-5 h-5 text-violet-500" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">2FA Disabilitata</p>
                          <p className="text-sm text-muted-foreground">Aggiungi un livello di sicurezza extra</p>
                        </div>
                      </div>
                      <Button variant="outline" className="rounded-xl">Abilita</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "appearance" && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="w-5 h-5 text-violet-500" />
                      Tema
                    </CardTitle>
                    <CardDescription>Scegli il tema che preferisci per l'applicazione</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { name: "Chiaro", icon: Sun, value: "light" as const },
                        { name: "Scuro", icon: Moon, value: "dark" as const },
                      ].map((t) => (
                        <button
                          key={t.name}
                          onClick={() => setTheme?.(t.value)}
                          className={cn(
                            "p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3",
                            theme === t.value
                              ? "border-violet-500 bg-violet-50 dark:bg-violet-500/20"
                              : "border-border hover:border-muted-foreground"
                          )}
                        >
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center",
                            theme === t.value ? "bg-violet-500 text-white" : "bg-secondary text-muted-foreground"
                          )}>
                            <t.icon className="w-6 h-6" />
                          </div>
                          <span className={cn("font-medium", theme === t.value ? "text-violet-700 dark:text-violet-300" : "text-foreground")}>
                            {t.name}
                          </span>
                          {theme === t.value && (
                            <div className="w-2 h-2 rounded-full bg-violet-500 mt-1" />
                          )}
                        </button>
                      ))}
                    </div>
                    
                    <div className="mt-6 p-4 rounded-xl bg-secondary">
                      <p className="text-sm text-muted-foreground">
                        Tema attuale: <span className="font-medium text-foreground">{theme === "light" ? "Chiaro" : "Scuro"}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Placeholder per altri tab */}
            {!["profile", "notifications", "security", "appearance"].includes(activeTab) && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Card className="border-0 shadow-lg">
                  <CardContent className="p-12 text-center">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-secondary flex items-center justify-center mb-4">
                      {(() => {
                        const item = sidebarItems.find(i => i.id === activeTab);
                        const Icon = item?.icon || Building2;
                        return <Icon className="w-10 h-10 text-muted-foreground" />;
                      })()}
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {sidebarItems.find(i => i.id === activeTab)?.label}
                    </h3>
                    <p className="text-muted-foreground mt-1">Sezione in sviluppo</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
