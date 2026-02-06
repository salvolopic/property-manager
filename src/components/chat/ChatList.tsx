"use client";

import { motion } from "framer-motion";
import { Search, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Guest } from "@/types";
import { format } from "date-fns";
import { it } from "date-fns/locale";

interface ChatListProps {
  guests: Guest[];
  selectedGuestId?: string;
  onSelectGuest: (guest: Guest) => void;
}

export function ChatList({ guests, selectedGuestId, onSelectGuest }: ChatListProps) {
  return (
    <div className="flex flex-col h-full bg-background rounded-2xl shadow-lg border border-border overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Messaggi</h3>
            <p className="text-xs text-muted-foreground">{guests.length} conversazioni</p>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Cerca ospite..." 
            className="pl-10 bg-secondary border-border"
          />
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        <div className="divide-y divide-border">
          {guests.map((guest, index) => (
            <motion.button
              key={guest.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectGuest(guest)}
              className={cn(
                "w-full flex items-center gap-3 p-4 text-left transition-all hover:bg-secondary",
                selectedGuestId === guest.id && "bg-violet-100 dark:bg-violet-900/20 hover:bg-violet-100 dark:hover:bg-violet-900/30 border-l-4 border-violet-600"
              )}
            >
              <div className="relative">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={guest.avatar} />
                  <AvatarFallback className="bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-700 dark:text-violet-300 font-semibold">
                    {guest.firstName?.charAt(0) || guest.email.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                {(guest.unreadCount || 0) > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {guest.unreadCount}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-foreground truncate">
                    {guest.firstName} {guest.lastName}
                  </p>
                  {guest.lastMessageTime && (
                    <span className="text-xs text-muted-foreground">
                      {format(guest.lastMessageTime, 'HH:mm')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground truncate mt-0.5">
                  {guest.lastMessage || "Nessun messaggio"}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
