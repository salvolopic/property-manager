"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DroppableCellProps {
  id: string;
  date: Date;
  propertyId: string;
  hour?: number;
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function DroppableCell({ id, date, propertyId, hour, children, onClick, className }: DroppableCellProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: { date, propertyId, hour },
  });

  return (
    <motion.div
      ref={setNodeRef}
      onClick={onClick}
      className={cn(
        "relative min-h-[80px] p-1.5 border-r border-border last:border-r-0 transition-all duration-200",
        isOver && "bg-violet-50 ring-2 ring-violet-400 ring-inset rounded-lg",
        !children && !isOver && "hover:bg-secondary",
        className
      )}
      whileHover={!children ? { backgroundColor: "rgba(139, 92, 246, 0.05)" } : undefined}
    >
      <AnimatePresence>
        {isOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-violet-600 text-white rounded-full p-2 shadow-lg">
              <Plus className="w-4 h-4" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className={cn("relative z-10", isOver && "opacity-30")}>
        {children}
      </div>
    </motion.div>
  );
}
