"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const mockProperties = [
  { id: "1", name: "Villa sul Mare" },
  { id: "2", name: "Appartamento Centro Storico" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Sidebar 
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <div className={cn(
        "transition-all duration-300",
        sidebarCollapsed ? "ml-[100px]" : "ml-[280px]"
      )}>
        <Header 
          selectedProperty={selectedProperty}
          onPropertyChange={setSelectedProperty}
          onAddNew={() => setIsAddDialogOpen(true)}
          properties={mockProperties}
        />
        
        <main className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Add Reservation Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Nuova Prenotazione</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Proprietà</Label>
              <Select>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Seleziona proprietà" />
                </SelectTrigger>
                <SelectContent>
                  {mockProperties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nome Ospite</Label>
              <Input placeholder="Nome e cognome" className="rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Check-in</Label>
                <Input type="datetime-local" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Check-out</Label>
                <Input type="datetime-local" className="rounded-xl" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Numero ospiti</Label>
              <Input type="number" min="1" placeholder="2" className="rounded-xl" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="rounded-xl">Annulla</Button>
              <Button 
                onClick={() => setIsAddDialogOpen(false)} 
                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 rounded-xl"
              >
                Salva Prenotazione
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
