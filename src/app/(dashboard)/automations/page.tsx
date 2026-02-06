"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Mail,
  Clock,
  Send,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  AlertCircle,
  MessageSquare,
  Calendar,
  Key,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Settings,
  Eye,
  Play,
  X,
  CheckCircle,
  XCircle,
  Clock3,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Template {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: "booking" | "checkin" | "checkout" | "general";
  variables: string[];
  isDefault?: boolean;
}

interface Automation {
  id: string;
  name: string;
  description: string;
  templateId: string;
  trigger: "booking_confirmed" | "checkin_reminder" | "checkout_reminder" | "payment_received" | "manual";
  delay: number;
  delayType: "before" | "after";
  active: boolean;
  lastRun?: Date;
}

const defaultTemplates: Template[] = [
  {
    id: "tpl-1",
    name: "Conferma Prenotazione",
    subject: "Conferma prenotazione - {{propertyName}}",
    body: `Ciao {{guestName}},

Grazie per aver prenotato {{propertyName}}!

Dettagli della tua prenotazione:
📅 Check-in: {{checkInDate}}
📅 Check-out: {{checkOutDate}}
👥 Ospiti: {{guests}}
💰 Totale: €{{totalAmount}}

Indirizzo: {{propertyAddress}}

Per qualsiasi domanda, rispondi a questa email.

A presto!
Il team di Property Manager`,
    category: "booking",
    variables: ["guestName", "propertyName", "checkInDate", "checkOutDate", "guests", "totalAmount", "propertyAddress"],
    isDefault: true,
  },
  {
    id: "tpl-2",
    name: "Reminder Check-in",
    subject: "Check-in domani - {{propertyName}}",
    body: `Ciao {{guestName}},

Ti ricordiamo che domani è il tuo check-in presso {{propertyName}}!

📍 Indirizzo: {{propertyAddress}}
🕒 Orario check-in: 15:00 - 20:00
📱 Telefono di contatto: +39 333 1234567

Istruzioni per il check-in:
- Suona il campanello "B"
- Il portone si apre con il codice: 1234
- Le chiavi sono nella cassetta sicura accanto alla porta

Buon viaggio!

Property Manager`,
    category: "checkin",
    variables: ["guestName", "propertyName", "propertyAddress"],
  },
  {
    id: "tpl-3",
    name: "Grazie per il soggiorno",
    subject: "Grazie per aver soggiornato con noi!",
    body: `Ciao {{guestName}},

Speriamo che il tuo soggiorno presso {{propertyName}} sia stato piacevole!

Ti chiediamo gentilmente di:
- Lasciare le chiavi sulla scrivania
- Chiudere porte e finestre
- Spegnere luci e aria condizionata

Potresti lasciare una recensione? Ci aiuta molto!
🔗 {{reviewLink}}

Grazie ancora e a presto!

Property Manager`,
    category: "checkout",
    variables: ["guestName", "propertyName", "reviewLink"],
  },
  {
    id: "tpl-4",
    name: "Richiesta Recensione",
    subject: "Com'era il tuo soggiorno?",
    body: `Ciao {{guestName}},

Speriamo tu abbia trascorso un ottimo soggiorno presso {{propertyName}}.

La tua opinione è importante per noi! Potresti dedicare un minuto per lasciare una recensione?

👉 {{reviewLink}}

Grazie mille!

Property Manager`,
    category: "general",
    variables: ["guestName", "propertyName", "reviewLink"],
  },
];

const defaultAutomations: Automation[] = [
  {
    id: "auto-1",
    name: "Conferma immediata",
    description: "Invia conferma prenotazione appena ricevuta",
    templateId: "tpl-1",
    trigger: "booking_confirmed",
    delay: 0,
    delayType: "after",
    active: true,
    lastRun: new Date(2026, 1, 1),
  },
  {
    id: "auto-2",
    name: "Reminder check-in",
    description: "Ricorda il check-in 24h prima",
    templateId: "tpl-2",
    trigger: "checkin_reminder",
    delay: 24,
    delayType: "before",
    active: true,
  },
  {
    id: "auto-3",
    name: "Grazie post-soggiorno",
    description: "Ringrazia l'ospite dopo il checkout",
    templateId: "tpl-3",
    trigger: "checkout_reminder",
    delay: 2,
    delayType: "after",
    active: false,
  },
];

const triggerLabels: Record<string, { label: string; icon: typeof Calendar }> = {
  booking_confirmed: { label: "Prenotazione confermata", icon: Check },
  checkin_reminder: { label: "Check-in", icon: Key },
  checkout_reminder: { label: "Check-out", icon: Calendar },
  payment_received: { label: "Pagamento ricevuto", icon: Check },
  manual: { label: "Manuale", icon: Settings },
};

const categoryLabels: Record<string, { label: string; color: string }> = {
  booking: { label: "Prenotazione", color: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  checkin: { label: "Check-in", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  checkout: { label: "Check-out", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  general: { label: "Generale", color: "bg-slate-500/10 text-slate-600 dark:text-slate-400" },
};

export default function AutomationsPage() {
  const [templates, setTemplates] = useState<Template[]>(defaultTemplates);
  const [automations, setAutomations] = useState<Automation[]>(defaultAutomations);
  const [activeTab, setActiveTab] = useState<"templates" | "automations">("automations");
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [editingAutomation, setEditingAutomation] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [testEmailDialog, setTestEmailDialog] = useState<{ open: boolean; templateId: string | null }>({ open: false, templateId: null });
  const [testEmail, setTestEmail] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showActivateAllConfirm, setShowActivateAllConfirm] = useState(false);
  
  const [newTemplate, setNewTemplate] = useState<Partial<Template>>({
    category: "general",
    body: "",
  });

  const [editForm, setEditForm] = useState<Partial<Template>>({});
  const [editAutomationForm, setEditAutomationForm] = useState<Partial<Automation>>({});

  // Stats
  const stats = {
    sentToday: 24,
    activeAutomations: automations.filter((a) => a.active).length,
    timeSaved: "12h/sett",
  };

  const handleToggleAutomation = (id: string) => {
    setAutomations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const handleActivateAll = () => {
    setAutomations((prev) => prev.map((a) => ({ ...a, active: true })));
    setShowActivateAllConfirm(false);
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.name || !newTemplate.subject || !newTemplate.body) return;

    const template: Template = {
      id: `tpl-${Date.now()}`,
      name: newTemplate.name,
      subject: newTemplate.subject,
      body: newTemplate.body,
      category: newTemplate.category as Template["category"],
      variables: ["guestName", "propertyName", "checkInDate", "checkOutDate"],
    };

    setTemplates((prev) => [...prev, template]);
    setIsCreating(false);
    setNewTemplate({ category: "general", body: "" });
  };

  const handleUpdateTemplate = () => {
    if (!editingTemplate || !editForm.name || !editForm.subject || !editForm.body) return;
    
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === editingTemplate
          ? { ...t, name: editForm.name!, subject: editForm.subject!, body: editForm.body!, category: editForm.category as Template["category"] }
          : t
      )
    );
    setEditingTemplate(null);
    setEditForm({});
  };

  const handleUpdateAutomation = () => {
    if (!editingAutomation) return;
    
    setAutomations((prev) =>
      prev.map((a) =>
        a.id === editingAutomation
          ? { ...a, ...editAutomationForm }
          : a
      )
    );
    setEditingAutomation(null);
    setEditAutomationForm({});
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCopyTemplate = (template: Template) => {
    const newTpl: Template = {
      ...template,
      id: `tpl-${Date.now()}`,
      name: `${template.name} (Copia)`,
      isDefault: false,
    };
    setTemplates((prev) => [...prev, newTpl]);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendTestEmail = () => {
    if (!testEmailDialog.templateId || !testEmail) return;
    // Simula invio
    setTimeout(() => {
      setTestEmailDialog({ open: false, templateId: null });
      setTestEmail("");
    }, 1000);
  };

  const startEditingTemplate = (template: Template) => {
    setEditingTemplate(template.id);
    setEditForm({
      name: template.name,
      subject: template.subject,
      body: template.body,
      category: template.category,
    });
  };

  const startEditingAutomation = (automation: Automation) => {
    setEditingAutomation(automation.id);
    setEditAutomationForm({ ...automation });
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
          <h1 className="text-3xl font-bold text-foreground">Automazioni</h1>
          <p className="text-muted-foreground mt-1">
            Template email e messaggi automatici
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={activeTab === "automations" ? "default" : "outline"}
            className="rounded-xl"
            onClick={() => setActiveTab("automations")}
          >
            <Zap className="w-4 h-4 mr-2" />
            Automazioni
          </Button>
          <Button
            variant={activeTab === "templates" ? "default" : "outline"}
            className="rounded-xl"
            onClick={() => setActiveTab("templates")}
          >
            <Mail className="w-4 h-4 mr-2" />
            Template
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <Send className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Inviati oggi</p>
                <p className="text-2xl font-bold text-foreground">{stats.sentToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Automazioni attive</p>
                <p className="text-2xl font-bold text-foreground">{stats.activeAutomations}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risparmio tempo</p>
                <p className="text-2xl font-bold text-foreground">{stats.timeSaved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {activeTab === "automations" ? (
        <>
          {/* Automations List */}
          <div className="space-y-4">
            {automations.map((automation, index) => {
              const template = templates.find((t) => t.id === automation.templateId);
              const trigger = triggerLabels[automation.trigger];
              const isEditing = editingAutomation === automation.id;

              return (
                <motion.div
                  key={automation.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className={cn(
                      "border-0 shadow-md transition-all",
                      automation.active && "border-l-4 border-l-violet-500"
                    )}
                  >
                    <CardContent className="p-6">
                      {isEditing ? (
                        // Edit Mode
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Nome</label>
                            <Input
                              value={editAutomationForm.name || ""}
                              onChange={(e) => setEditAutomationForm({ ...editAutomationForm, name: e.target.value })}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Descrizione</label>
                            <Input
                              value={editAutomationForm.description || ""}
                              onChange={(e) => setEditAutomationForm({ ...editAutomationForm, description: e.target.value })}
                              className="mt-1"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Template</label>
                              <select
                                value={editAutomationForm.templateId}
                                onChange={(e) => setEditAutomationForm({ ...editAutomationForm, templateId: e.target.value })}
                                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                              >
                                {templates.map((t) => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Trigger</label>
                              <select
                                value={editAutomationForm.trigger}
                                onChange={(e) => setEditAutomationForm({ ...editAutomationForm, trigger: e.target.value as Automation["trigger"] })}
                                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                              >
                                {Object.entries(triggerLabels).map(([key, { label }]) => (
                                  <option key={key} value={key}>{label}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Delay (ore)</label>
                              <Input
                                type="number"
                                value={editAutomationForm.delay || 0}
                                onChange={(e) => setEditAutomationForm({ ...editAutomationForm, delay: parseInt(e.target.value) })}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Tipo</label>
                              <select
                                value={editAutomationForm.delayType}
                                onChange={(e) => setEditAutomationForm({ ...editAutomationForm, delayType: e.target.value as "before" | "after" })}
                                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                              >
                                <option value="before">Prima</option>
                                <option value="after">Dopo</option>
                              </select>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setEditingAutomation(null)}>
                              Annulla
                            </Button>
                            <Button className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl" onClick={handleUpdateAutomation}>
                              <Check className="w-4 h-4 mr-2" />
                              Salva
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                "w-12 h-12 rounded-xl flex items-center justify-center",
                                automation.active
                                  ? "bg-violet-500/10"
                                  : "bg-secondary"
                              )}
                            >
                              <trigger.icon
                                className={cn(
                                  "w-6 h-6",
                                  automation.active
                                    ? "text-violet-600 dark:text-violet-400"
                                    : "text-muted-foreground"
                                )}
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold text-foreground">
                                  {automation.name}
                                </h3>
                                {automation.active && (
                                  <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                                    <Zap className="w-3 h-3 mr-1" />
                                    Attiva
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {automation.description}
                              </p>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span>Template: {template?.name}</span>
                                <span>•</span>
                                <span>
                                  {automation.delay === 0
                                    ? "Immediato"
                                    : `${automation.delay}h ${automation.delayType === "before" ? "prima" : "dopo"}`}
                                </span>
                                {automation.lastRun && (
                                  <>
                                    <span>•</span>
                                    <span>
                                      Ultimo invio: {automation.lastRun.toLocaleDateString()}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={automation.active}
                              onCheckedChange={() => handleToggleAutomation(automation.id)}
                            />
                            <Button variant="ghost" size="icon" className="rounded-lg" onClick={() => startEditingAutomation(automation)}>
                              <Edit3 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Setup */}
          <Card className="border-0 shadow-md bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-500 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">
                      Configurazione Rapida
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Attiva tutte le automazioni consigliate in un click
                    </p>
                  </div>
                </div>
                <Button 
                  className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
                  onClick={() => setShowActivateAllConfirm(true)}
                >
                  Attiva Tutte
                  <Zap className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Templates List */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-foreground">Template Email</h2>
            <Button
              onClick={() => setIsCreating(true)}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nuovo Template
            </Button>
          </div>

          {/* Create Template Form */}
          {isCreating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Crea Nuovo Template</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Nome Template
                      </label>
                      <Input
                        value={newTemplate.name || ""}
                        onChange={(e) =>
                          setNewTemplate({ ...newTemplate, name: e.target.value })
                        }
                        placeholder="Es. Benvenuto"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Categoria
                      </label>
                      <select
                        value={newTemplate.category}
                        onChange={(e) =>
                          setNewTemplate({
                            ...newTemplate,
                            category: e.target.value as Template["category"],
                          })
                        }
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                      >
                        <option value="booking">Prenotazione</option>
                        <option value="checkin">Check-in</option>
                        <option value="checkout">Check-out</option>
                        <option value="general">Generale</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Oggetto
                    </label>
                    <Input
                      value={newTemplate.subject || ""}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, subject: e.target.value })
                      }
                      placeholder="Oggetto dell'email..."
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Corpo Email
                    </label>
                    <div className="text-xs text-muted-foreground mb-1">
                      Variabili disponibili: {"{{guestName}}"}, {"{{propertyName}}"},{" "}
                      {"{{checkInDate}}"}, {"{{checkOutDate}}"}
                    </div>
                    <Textarea
                      value={newTemplate.body || ""}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, body: e.target.value })
                      }
                      placeholder="Scrivi il contenuto dell'email..."
                      className="mt-1 min-h-[200px]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 rounded-xl"
                      onClick={() => setIsCreating(false)}
                    >
                      Annulla
                    </Button>
                    <Button
                      className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
                      onClick={handleCreateTemplate}
                      disabled={
                        !newTemplate.name || !newTemplate.subject || !newTemplate.body
                      }
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Crea Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Templates List */}
          <div className="space-y-4">
            {templates.map((template, index) => {
              const category = categoryLabels[template.category];
              const isExpanded = expandedTemplate === template.id;
              const isEditing = editingTemplate === template.id;

              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-0 shadow-md">
                    <CardContent className="p-6">
                      {isEditing ? (
                        // Edit Mode
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Nome</label>
                              <Input
                                value={editForm.name || ""}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Categoria</label>
                              <select
                                value={editForm.category}
                                onChange={(e) => setEditForm({ ...editForm, category: e.target.value as Template["category"] })}
                                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                              >
                                <option value="booking">Prenotazione</option>
                                <option value="checkin">Check-in</option>
                                <option value="checkout">Check-out</option>
                                <option value="general">Generale</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Oggetto</label>
                            <Input
                              value={editForm.subject || ""}
                              onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-muted-foreground">Corpo Email</label>
                            <Textarea
                              value={editForm.body || ""}
                              onChange={(e) => setEditForm({ ...editForm, body: e.target.value })}
                              className="mt-1 min-h-[200px]"
                            />
                          </div>
                          <div className="flex gap-3">
                            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setEditingTemplate(null)}>
                              Annulla
                            </Button>
                            <Button className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl" onClick={handleUpdateTemplate}>
                              <Check className="w-4 h-4 mr-2" />
                              Salva Modifiche
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold text-foreground">
                                  {template.name}
                                </h3>
                                <Badge className={category.color}>{category.label}</Badge>
                                {template.isDefault && (
                                  <Badge variant="outline">Default</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Oggetto: {template.subject}
                              </p>
                              <div className="flex gap-1 mt-2">
                                {template.variables.map((v) => (
                                  <code
                                    key={v}
                                    className="text-xs bg-secondary px-2 py-0.5 rounded"
                                  >
                                    {"{{"}
                                    {v}
                                    {"}}"}
                                  </code>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-lg"
                                onClick={() =>
                                  setExpandedTemplate(isExpanded ? null : template.id)
                                }
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="rounded-lg"
                                onClick={() => handleCopyToClipboard(template.body, template.id)}
                              >
                                {copiedId === template.id ? (
                                  <Check className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="rounded-lg"
                                onClick={() => startEditingTemplate(template)}
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                              {!template.isDefault && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="rounded-lg text-red-600"
                                  onClick={() => handleDeleteTemplate(template.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>

                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 pt-4 border-t border-border"
                              >
                                <pre className="text-sm text-muted-foreground bg-secondary p-4 rounded-xl whitespace-pre-wrap font-mono">
                                  {template.body}
                                </pre>
                                <div className="flex gap-2 mt-4">
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="rounded-lg"
                                    onClick={() => setTestEmailDialog({ open: true, templateId: template.id })}
                                  >
                                    <Send className="w-4 h-4 mr-2" />
                                    Test Email
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="rounded-lg"
                                    onClick={() => setPreviewTemplate(template)}
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    Anteprima
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="rounded-lg"
                                    onClick={() => handleCopyTemplate(template)}
                                  >
                                    {copiedId === `${template.id}-copy` ? (
                                      <>
                                        <Check className="w-4 h-4 mr-2 text-emerald-500" />
                                        Copiato!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-4 h-4 mr-2" />
                                        Duplica
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {/* Dialog: Activate All Confirmation */}
      <Dialog open={showActivateAllConfirm} onOpenChange={setShowActivateAllConfirm}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-violet-500" />
              Attiva tutte le automazioni?
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-muted-foreground">
              Verranno attivate <strong>{automations.filter(a => !a.active).length}</strong> automazioni disattivate. 
              Le email verranno inviate automaticamente in base ai trigger configurati.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowActivateAllConfirm(false)}>
                Annulla
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl" onClick={handleActivateAll}>
                <Zap className="w-4 h-4 mr-2" />
                Attiva Tutte
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Test Email */}
      <Dialog open={testEmailDialog.open} onOpenChange={(open) => setTestEmailDialog({ open, templateId: null })}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-violet-500" />
              Invia Test Email
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Inserisci l'indirizzo email a cui inviare il test del template selezionato.
            </p>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <Input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="tua@email.com"
                className="mt-1"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setTestEmailDialog({ open: false, templateId: null })}>
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl" 
                onClick={handleSendTestEmail}
                disabled={!testEmail}
              >
                <Send className="w-4 h-4 mr-2" />
                Invia Test
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Preview Template */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-violet-500" />
              Anteprima Template
            </DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="mt-4 space-y-4">
              <div className="bg-secondary/50 p-4 rounded-xl">
                <p className="text-sm text-muted-foreground mb-1">Oggetto:</p>
                <p className="font-medium">{previewTemplate.subject}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-border rounded-xl p-6">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <pre className="whitespace-pre-wrap font-sans text-foreground">
                    {previewTemplate.body}
                  </pre>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 rounded-xl"
                  onClick={() => handleCopyToClipboard(previewTemplate.body, `preview-${previewTemplate.id}`)}
                >
                  {copiedId === `preview-${previewTemplate.id}` ? (
                    <>
                      <Check className="w-4 h-4 mr-2 text-emerald-500" />
                      Copiato!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copia Testo
                    </>
                  )}
                </Button>
                <Button 
                  className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
                  onClick={() => {
                    setPreviewTemplate(null);
                    setTestEmailDialog({ open: true, templateId: previewTemplate.id });
                  }}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Invia Test
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
