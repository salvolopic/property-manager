"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Phone, Video, MoreVertical, Search, Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { it } from "date-fns/locale";

type Message = {
  id: string;
  content: string;
  timestamp: Date;
  sender: "host" | "guest";
  read: boolean;
};

type Guest = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  avatar?: string;
  unreadCount: number;
  messages: Message[];
};

const initialGuests: Guest[] = [
  {
    id: "1",
    firstName: "Marco",
    lastName: "Rossi",
    email: "marco@email.com",
    phone: "+39 333 1234567",
    nationality: "Italia",
    unreadCount: 1,
    messages: [
      { id: "1", content: "Buongiorno, vorrei sapere l'orario di check-in", timestamp: new Date(Date.now() - 3600000), sender: "guest", read: true },
      { id: "2", content: "Buongiorno! Il check-in è dalle 15:00 alle 20:00. Se avete bisogno di orari diversi fatemi sapere!", timestamp: new Date(Date.now() - 3000000), sender: "host", read: true },
      { id: "3", content: "Perfetto, arriveremo verso le 16:00. Grazie!", timestamp: new Date(Date.now() - 1800000), sender: "guest", read: false },
    ]
  },
  {
    id: "2",
    firstName: "Anna",
    lastName: "Bianchi",
    email: "anna@email.com",
    phone: "+39 333 7654321",
    nationality: "Francia",
    unreadCount: 0,
    messages: [
      { id: "1", content: "Grazie per l'ospitalità!", timestamp: new Date(Date.now() - 86400000), sender: "guest", read: true },
      { id: "2", content: "È stato un piacere ospitarvi! A presto!", timestamp: new Date(Date.now() - 85000000), sender: "host", read: true },
    ]
  },
  {
    id: "3",
    firstName: "Giulia",
    lastName: "Neri",
    email: "giulia@email.com",
    phone: "+39 333 2345678",
    nationality: "Italia",
    unreadCount: 1,
    messages: [
      { id: "1", content: "È possibile avere un late check-out?", timestamp: new Date(Date.now() - 172800000), sender: "guest", read: false },
    ]
  },
  {
    id: "4",
    firstName: "Luca",
    lastName: "Verdi",
    email: "luca@email.com",
    phone: "+39 333 9876543",
    nationality: "Germania",
    unreadCount: 0,
    messages: [
      { id: "1", content: "Ciao! L'appartamento è disponibile per il weekend del 15?", timestamp: new Date(Date.now() - 259200000), sender: "guest", read: true },
      { id: "2", content: "Ciao Luca! Sì, è disponibile. Vuoi procedere con la prenotazione?", timestamp: new Date(Date.now() - 250000000), sender: "host", read: true },
    ]
  }
];

export default function CommunicationsPage() {
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const selectedGuest = guests.find(g => g.id === selectedGuestId);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedGuest?.messages]);

  // Mark messages as read when selecting a guest
  useEffect(() => {
    if (selectedGuestId) {
      setGuests(prev => prev.map(g => 
        g.id === selectedGuestId 
          ? { ...g, unreadCount: 0, messages: g.messages.map(m => ({ ...m, read: true })) }
          : g
      ));
    }
  }, [selectedGuestId]);

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !selectedGuestId) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      timestamp: new Date(),
      sender: "host",
      read: true,
    };

    setGuests(prev => prev.map(g => 
      g.id === selectedGuestId 
        ? { 
            ...g, 
            messages: [...g.messages, newMessage],
            lastMessage: newMessage.content,
            lastMessageTime: newMessage.timestamp
          }
        : g
    ));

    setInputMessage("");

    // Simulate guest reply after 2 seconds
    setTimeout(() => {
      const replies = [
        "Grazie per la risposta!",
        "Perfetto, ho capito.",
        "Ottimo, grazie mille!",
        "Va bene, ci sentiamo presto.",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      
      setGuests(prev => prev.map(g => 
        g.id === selectedGuestId 
          ? { 
              ...g, 
              messages: [...g.messages, {
                id: Date.now().toString(),
                content: randomReply,
                timestamp: new Date(),
                sender: "guest",
                read: true,
              }],
            }
          : g
      ));
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredGuests = guests.filter(g => 
    g.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { date: string; messages: Message[] }[] = [];
    
    messages.forEach(message => {
      const date = format(message.timestamp, "d MMMM yyyy", { locale: it });
      const existingGroup = groups.find(g => g.date === date);
      
      if (existingGroup) {
        existingGroup.messages.push(message);
      } else {
        groups.push({ date, messages: [message] });
      }
    });
    
    return groups;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-foreground">Comunicazioni</h1>
        <p className="text-muted-foreground mt-1">Gestisci i messaggi con gli ospiti</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[700px]">
        {/* Chat List */}
        <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cerca ospite..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-xl"
              />
            </div>
          </div>
          
          {/* Guests List */}
          <div className="flex-1 overflow-y-auto">
            {filteredGuests.map((guest) => (
              <button
                key={guest.id}
                onClick={() => setSelectedGuestId(guest.id)}
                className={cn(
                  "w-full p-4 flex items-center gap-3 hover:bg-secondary/50 transition-colors border-b border-border last:border-b-0",
                  selectedGuestId === guest.id && "bg-secondary"
                )}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
                    {guest.firstName.charAt(0)}
                  </div>
                  {guest.unreadCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-rose-500 text-white text-xs">
                      {guest.unreadCount}
                    </Badge>
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {guest.firstName} {guest.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {guest.messages.length > 0 
                      ? guest.messages[guest.messages.length - 1].content 
                      : "Nessun messaggio"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {guest.messages.length > 0 && format(
                      guest.messages[guest.messages.length - 1].timestamp, 
                      "HH:mm"
                    )}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Window */}
        <div className="md:col-span-2 h-full min-h-0">
          {selectedGuest ? (
            <div className="h-full min-h-0 bg-card rounded-2xl shadow-lg border border-border overflow-hidden flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-violet-600 to-fuchsia-600">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                    {selectedGuest.firstName?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-white">{selectedGuest.firstName} {selectedGuest.lastName}</p>
                    <p className="text-xs text-white/70 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      Online
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="text-white/80 hover:text-white hover:bg-white/20 rounded-full">
                    <Phone className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-white/80 hover:text-white hover:bg-white/20 rounded-full">
                    <Video className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-white/80 hover:text-white hover:bg-white/20 rounded-full">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-secondary/30">
                <AnimatePresence>
                  {groupMessagesByDate(selectedGuest.messages).map((group, groupIndex) => (
                    <div key={groupIndex} className="space-y-3">
                      {/* Date Divider */}
                      <div className="flex justify-center">
                        <span className="text-xs text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          {group.date}
                        </span>
                      </div>
                      
                      {/* Messages */}
                      {group.messages.map((message, index) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className={cn(
                            "flex",
                            message.sender === "host" ? "justify-end" : "justify-start"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm",
                              message.sender === "host"
                                ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-br-md shadow-lg shadow-violet-500/20"
                                : "bg-card text-foreground rounded-bl-md shadow-sm border border-border"
                            )}
                          >
                            <p>{message.content}</p>
                            <div className={cn(
                              "flex items-center gap-1 mt-1 text-[10px]",
                              message.sender === "host" ? "text-white/70 justify-end" : "text-muted-foreground"
                            )}>
                              <span>{format(message.timestamp, "HH:mm")}</span>
                              {message.sender === "host" && (
                                message.read 
                                  ? <CheckCheck className="w-3 h-3" />
                                  : <Check className="w-3 h-3" />
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border bg-card">
                <div className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Scrivi un messaggio..."
                    className="flex-1 rounded-xl"
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim()}
                    className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl hover:opacity-90 transition-opacity"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-secondary/50 rounded-2xl border border-border border-dashed">
              <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground font-medium">Seleziona una chat per iniziare</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Comunica con i tuoi ospiti</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
