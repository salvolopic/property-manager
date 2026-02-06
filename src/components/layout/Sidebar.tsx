"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Building2, 
  ClipboardList, 
  MessageSquare, 
  BarChart3, 
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Home,
  LogIn,
  TrendingUp,
  CreditCard,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { id: "calendar", label: "Calendario", icon: Calendar, href: "/calendar" },
  { id: "bookings", label: "Prenotazioni", icon: Users, href: "/bookings" },
  { id: "checkin", label: "Check-in", icon: LogIn, href: "/checkin" },
  { id: "guests", label: "Ospiti", icon: MessageSquare, href: "/guests" },
  { id: "properties", label: "Proprietà", icon: Building2, href: "/properties" },
  { id: "tasks", label: "Task", icon: ClipboardList, href: "/tasks" },
  { id: "communications", label: "Comunicazioni", icon: MessageSquare, href: "/communications" },
  { id: "payments", label: "Pagamenti", icon: CreditCard, href: "/payments" },
  { id: "automations", label: "Automazioni", icon: Zap, href: "/automations" },
  { id: "revenue", label: "Revenue", icon: TrendingUp, href: "/revenue" },
  { id: "analytics", label: "Analytics", icon: BarChart3, href: "/analytics" },
  { id: "settings", label: "Impostazioni", icon: Settings, href: "/settings" },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // Reset hover quando cambia collapsed
  useEffect(() => {
    setHoveredItem(null);
  }, [collapsed]);

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside 
        initial={false}
        animate={{ 
          width: collapsed ? 80 : 260,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed left-4 top-4 bottom-4 z-50 flex flex-col"
      >
        {/* Container principale - supporta dark mode */}
        <div className="flex-1 bg-background/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-foreground/5 border border-border overflow-hidden flex flex-col">
          
          {/* Header / Logo */}
          <div className={cn(
            "flex items-center",
            collapsed ? "p-3 flex-col gap-3" : "p-4 justify-between"
          )}>
            {/* Logo - versione espansa */}
            <AnimatePresence mode="wait">
              {!collapsed ? (
                <motion.div 
                  key="expanded-logo"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                    <Home className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-base bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                    PropManager
                  </span>
                </motion.div>
              ) : (
                <motion.div 
                  key="collapsed-logo"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30"
                >
                  <Home className="w-5 h-5 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Toggle button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggle}
              className={cn(
                "h-8 w-8 flex items-center justify-center transition-colors rounded-lg bg-secondary hover:bg-muted",
                collapsed && "mt-1"
              )}
            >
              <motion.div
                animate={{ rotate: collapsed ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            </motion.button>
          </div>

          {/* Divider */}
          <div className={cn(
            "h-px bg-gradient-to-r from-transparent via-border to-transparent",
            collapsed ? "mx-3" : "mx-4"
          )} />

          {/* Navigation */}
          <nav className={cn(
            "flex-1 py-3 overflow-y-auto scrollbar-hide",
            collapsed ? "px-2" : "px-2"
          )}>
            <div className={cn(
              "flex flex-col",
              collapsed ? "gap-2 items-center" : "gap-1"
            )}>
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const isHovered = hoveredItem === item.id;
                
                return (
                  <Tooltip key={item.id} delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        onMouseEnter={() => setHoveredItem(item.id)}
                        onMouseLeave={() => setHoveredItem(null)}
                        className={cn(
                          "relative flex items-center justify-center rounded-xl transition-all duration-200",
                          collapsed 
                            ? "w-14 h-14" 
                            : "gap-3 px-3 py-3",
                          isActive 
                            ? "text-white shadow-lg shadow-violet-500/25 bg-gradient-to-r from-violet-600 to-fuchsia-600" 
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                        )}
                      >
                        {/* Active indicator solo espanso */}
                        {isActive && !collapsed && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full shadow-lg"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        )}

                        {/* Icona centrata */}
                        <div className="relative z-10 flex items-center justify-center">
                          <Icon className={cn(
                            "flex-shrink-0 transition-colors",
                            collapsed ? "w-6 h-6" : "w-5 h-5",
                            isActive ? "text-white" : "text-muted-foreground"
                          )} />
                        </div>
                        
                        {/* Label */}
                        <AnimatePresence mode="wait">
                          {!collapsed && (
                            <motion.span 
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -8 }}
                              className={cn(
                                "relative z-10 text-sm font-medium flex-1",
                                isActive ? "text-white" : "text-foreground"
                              )}
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </AnimatePresence>

                        {/* Badge notifiche */}
                        {!collapsed && item.id === "communications" && (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="relative z-10 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg"
                          >
                            3
                          </motion.span>
                        )}
                        {!collapsed && item.id === "checkin" && (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="relative z-10 w-5 h-5 bg-amber-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg"
                          >
                            2
                          </motion.span>
                        )}
                        
                        {/* Badge piccolo quando collapsed */}
                        {collapsed && item.id === "communications" && (
                          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            3
                          </span>
                        )}
                        {collapsed && item.id === "checkin" && (
                          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            2
                          </span>
                        )}
                      </Link>
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent 
                        side="right" 
                        className="bg-popover text-popover-foreground border-border rounded-xl px-3 py-2"
                      >
                        {item.label}
                      </TooltipContent>
                    )}
                  </Tooltip>
                );
              })}
            </div>
          </nav>

          {/* Bottom - Logout */}
          <div className={cn(
            "pb-3",
            collapsed ? "px-2" : "px-3"
          )}>
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button 
                  className={cn(
                    "flex items-center justify-center rounded-xl transition-all duration-200",
                    "bg-gradient-to-r from-rose-500/10 to-orange-500/10 hover:from-rose-500/20 hover:to-orange-500/20",
                    "border border-rose-200/50 dark:border-rose-500/30 hover:border-rose-300",
                    "text-rose-600 hover:text-rose-700",
                    "shadow-sm hover:shadow-md",
                    collapsed 
                      ? "w-14 h-14 mx-auto" 
                      : "w-full gap-3 px-3 py-3"
                  )}
                >
                  <LogOut className={cn(
                    "flex-shrink-0",
                    collapsed ? "w-6 h-6" : "w-5 h-5"
                  )} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-sm font-medium"
                      >
                        Logout
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" className="bg-popover text-popover-foreground border-border rounded-xl">
                  Logout
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
