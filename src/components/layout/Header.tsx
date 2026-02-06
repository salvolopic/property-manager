"use client";

import { useState, useEffect } from "react";
import { Search, Bell, ChevronDown, Building2, User, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

interface HeaderProps {
  selectedProperty: string;
  onPropertyChange: (property: string) => void;
  onAddNew?: () => void;
  properties: { id: string; name: string }[];
}

// Componente che si monta solo lato client per evitare hydration mismatch
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-11 w-32 bg-secondary rounded-xl animate-pulse" />;
  return <>{children}</>;
}

// Theme Toggle Button
function ThemeToggle() {
  const themeContext = useTheme();
  const resolvedTheme = themeContext?.resolvedTheme;
  const setTheme = themeContext?.setTheme;
  
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative rounded-xl h-10 w-10 hover:bg-secondary"
      onClick={() => setTheme?.(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="w-5 h-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute w-5 h-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

export function Header({ selectedProperty, onPropertyChange, properties }: HeaderProps) {
  const [notifications] = useState(3);
  const selectedPropertyName = properties.find(p => p.id === selectedProperty)?.name || "Tutte le proprietà";

  return (
    <header className="h-16 bg-background border-b border-border px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-6 flex-1">
        {/* Search */}
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Cerca..." 
            className="pl-10 bg-secondary border-border rounded-xl h-10 focus:bg-background transition-colors"
          />
        </div>

        {/* Property Selector - ClientOnly per evitare hydration mismatch */}
        <ClientOnly>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 min-w-[200px] rounded-xl h-10 border-border">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="truncate">{selectedPropertyName}</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-xl">
              <DropdownMenuItem onClick={() => onPropertyChange("all")}>
                Tutte le proprietà
              </DropdownMenuItem>
              {properties.map((property) => (
                <DropdownMenuItem key={property.id} onClick={() => onPropertyChange(property.id)}>
                  {property.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </ClientOnly>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <ClientOnly>
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative rounded-xl h-10 w-10 hover:bg-secondary">
                <Bell className="w-5 h-5 text-foreground" />
                {notifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-red-500 text-white text-[10px]">
                    {notifications}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-xl">
              <div className="p-4">
                <p className="font-semibold text-foreground">Notifiche</p>
                <p className="text-sm text-muted-foreground mt-1">Hai {notifications} notifiche non lette</p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 px-2 rounded-xl h-10 hover:bg-secondary">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-sm font-bold">
                    A
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-foreground hidden sm:block">Admin</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl">
              <DropdownMenuItem>Profilo</DropdownMenuItem>
              <DropdownMenuItem>Impostazioni</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ClientOnly>
      </div>
    </header>
  );
}
