"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardCheck, 
  Clock, 
  CheckCircle2, 
  FileText, 
  Upload, 
  Link2, 
  Send,
  User,
  Calendar,
  Home,
  Copy,
  Check,
  AlertCircle,
  FileUp
} from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface CheckInItem {
  id: string;
  guestName: string;
  propertyName: string;
  checkInDate: Date;
  checkOutDate: Date;
  status: "todo" | "in_progress" | "completed";
  documents: {
    idCard: boolean;
    contract: boolean;
    selfie?: boolean;
  };
  linkSent: boolean;
  linkUrl?: string;
}

const mockCheckIns: CheckInItem[] = [
  {
    id: "1",
    guestName: "Marco Rossi",
    propertyName: "Villa sul Mare",
    checkInDate: new Date(2026, 1, 15),
    checkOutDate: new Date(2026, 1, 18),
    status: "todo",
    documents: { idCard: false, contract: false },
    linkSent: false,
  },
  {
    id: "2",
    guestName: "Anna Bianchi",
    propertyName: "Appartamento Centro Storico",
    checkInDate: new Date(2026, 1, 12),
    checkOutDate: new Date(2026, 1, 15),
    status: "in_progress",
    documents: { idCard: true, contract: false },
    linkSent: true,
    linkUrl: "https://checkin.propmanager.it/g/anna-123",
  },
  {
    id: "3",
    guestName: "Giulia Neri",
    propertyName: "Villa sul Mare",
    checkInDate: new Date(2026, 1, 10),
    checkOutDate: new Date(2026, 1, 14),
    status: "completed",
    documents: { idCard: true, contract: true, selfie: true },
    linkSent: true,
    linkUrl: "https://checkin.propmanager.it/g/giulia-456",
  },
  {
    id: "4",
    guestName: "Luca Verdi",
    propertyName: "Loft Design",
    checkInDate: new Date(2026, 1, 18),
    checkOutDate: new Date(2026, 1, 20),
    status: "todo",
    documents: { idCard: false, contract: false },
    linkSent: false,
  },
];

const statusConfig = {
  todo: { 
    label: "Da fare", 
    color: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    icon: Clock,
    bgColor: "bg-amber-500"
  },
  in_progress: { 
    label: "In corso", 
    color: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    icon: ClipboardCheck,
    bgColor: "bg-blue-500"
  },
  completed: { 
    label: "Completato", 
    color: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: CheckCircle2,
    bgColor: "bg-emerald-500"
  },
};

export default function CheckInPage() {
  const [checkIns, setCheckIns] = useState<CheckInItem[]>(mockCheckIns);
  const [selectedCheckIn, setSelectedCheckIn] = useState<CheckInItem | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [showGenerateLink, setShowGenerateLink] = useState(false);
  const [newLink, setNewLink] = useState("");

  const handleGenerateLink = (checkIn: CheckInItem) => {
    const link = `https://checkin.propmanager.it/g/${checkIn.guestName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substr(2, 6)}`;
    setNewLink(link);
    setShowGenerateLink(true);
    
    setCheckIns(prev => prev.map(c => 
      c.id === checkIn.id ? { ...c, linkSent: true, linkUrl: link } : c
    ));
  };

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedLink(link);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const updateStatus = (id: string, newStatus: CheckInItem["status"]) => {
    setCheckIns(prev => prev.map(c => 
      c.id === id ? { ...c, status: newStatus } : c
    ));
  };

  const stats = {
    todo: checkIns.filter(c => c.status === "todo").length,
    inProgress: checkIns.filter(c => c.status === "in_progress").length,
    completed: checkIns.filter(c => c.status === "completed").length,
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
          <h1 className="text-3xl font-bold text-foreground">Check-in</h1>
          <p className="text-muted-foreground mt-1">Gestisci i check-in degli ospiti</p>
        </div>
        <Button className="bg-gradient-to-r from-violet-600 to-fuchsia-600">
          <Send className="w-4 h-4 mr-2" />
          Invia link multipli
        </Button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-md bg-amber-100 dark:bg-amber-900/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.todo}</p>
              <p className="text-sm text-muted-foreground">Da fare</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md bg-blue-100 dark:bg-blue-900/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.inProgress}</p>
              <p className="text-sm text-muted-foreground">In corso</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md bg-emerald-100 dark:bg-emerald-900/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.completed}</p>
              <p className="text-sm text-muted-foreground">Completati</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista Check-in */}
      <div className="space-y-4">
        {checkIns.map((checkIn, index) => {
          const status = statusConfig[checkIn.status];
          const StatusIcon = status.icon;
          
          return (
            <motion.div
              key={checkIn.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex">
                    {/* Colore stato */}
                    <div className={`w-2 ${status.bgColor}`} />
                    
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between">
                        {/* Info ospite */}
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-lg">
                            {checkIn.guestName.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-foreground">{checkIn.guestName}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Home className="w-4 h-4" />
                              {checkIn.propertyName}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              {format(checkIn.checkInDate, "dd/MM")} - {format(checkIn.checkOutDate, "dd/MM")}
                            </div>
                          </div>
                        </div>

                        {/* Documenti */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className={`p-2 rounded-lg ${checkIn.documents.idCard ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-secondary text-muted-foreground'}`}>
                              <User className="w-4 h-4" />
                            </div>
                            <div className={`p-2 rounded-lg ${checkIn.documents.contract ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-secondary text-muted-foreground'}`}>
                              <FileText className="w-4 h-4" />
                            </div>
                          </div>

                          {/* Badge stato */}
                          <Badge className={`${status.color} font-medium`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </Badge>

                          {/* Azioni */}
                          <div className="flex items-center gap-2">
                            {checkIn.linkSent && checkIn.linkUrl ? (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => copyLink(checkIn.linkUrl!)}
                                className="gap-2"
                              >
                                {copiedLink === checkIn.linkUrl ? (
                                  <Check className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                                Copia link
                              </Button>
                            ) : (
                              <Button 
                                size="sm"
                                onClick={() => handleGenerateLink(checkIn)}
                                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2"
                              >
                                <Link2 className="w-4 h-4" />
                                Genera link
                              </Button>
                            )}
                            
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedCheckIn(checkIn)}
                              className="gap-2"
                            >
                              <Upload className="w-4 h-4" />
                              Documenti
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Dialog Documenti */}
      <Dialog open={!!selectedCheckIn} onOpenChange={() => setSelectedCheckIn(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Gestione Documenti - {selectedCheckIn?.guestName}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Stato corrente */}
            <div className="flex gap-2">
              {["todo", "in_progress", "completed"].map((s) => {
                const config = statusConfig[s as keyof typeof statusConfig];
                return (
                  <Button
                    key={s}
                    variant={selectedCheckIn?.status === s ? "default" : "outline"}
                    size="sm"
                    onClick={() => selectedCheckIn && updateStatus(selectedCheckIn.id, s as CheckInItem["status"])}
                    className={selectedCheckIn?.status === s ? "bg-gradient-to-r from-violet-600 to-fuchsia-600" : ""}
                  >
                    <config.icon className="w-4 h-4 mr-1" />
                    {config.label}
                  </Button>
                );
              })}
            </div>

            {/* Upload Documenti */}
            <div className="space-y-3">
              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-violet-400 transition-colors cursor-pointer">
                <User className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">Documento d'identità</p>
                <p className="text-xs text-muted-foreground">Trascina o clicca per caricare</p>
                {selectedCheckIn?.documents.idCard && (
                  <Badge className="mt-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Caricato
                  </Badge>
                )}
              </div>

              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-violet-400 transition-colors cursor-pointer">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">Contratto firmato</p>
                <p className="text-xs text-muted-foreground">Trascina o clicca per caricare</p>
                {selectedCheckIn?.documents.contract && (
                  <Badge className="mt-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Caricato
                  </Badge>
                )}
              </div>

              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-violet-400 transition-colors cursor-pointer">
                <FileUp className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">Selfie verifica</p>
                <p className="text-xs text-muted-foreground">Trascina o clicca per caricare</p>
                {selectedCheckIn?.documents.selfie && (
                  <Badge className="mt-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Caricato
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Genera Link */}
      <Dialog open={showGenerateLink} onOpenChange={setShowGenerateLink}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Check-in Generato</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="bg-secondary p-4 rounded-xl">
              <p className="text-sm text-muted-foreground mb-2">Invia questo link all&apos;ospite:</p>
              <div className="flex gap-2">
                <Input value={newLink} readOnly className="flex-1" />
                <Button onClick={() => copyLink(newLink)} variant="outline">
                  {copiedLink === newLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-muted-foreground bg-amber-100 dark:bg-amber-900/30 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <p>L&apos;ospite potrà caricare i documenti e firmare il contratto digitalmente tramite questo link.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
