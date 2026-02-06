"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Circle,
  Home,
  Sparkles,
  Wrench,
  Key,
  MessageSquare,
  Plus,
  Filter,
  User,
  ArrowRight,
  MoreHorizontal,
  Flag,
  X,
  Check,
  ListTodo
} from "lucide-react";
import { cn } from "@/lib/utils";

type TaskStatus = "todo" | "in_progress" | "completed";
type TaskPriority = "high" | "medium" | "low";
type TaskCategory = "cleaning" | "maintenance" | "checkin" | "communication" | "other";

interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date;
  category: TaskCategory;
  property: string;
  assignedTo: string;
}

const initialTasks: Task[] = [
  { id: "1", title: "Pulizia Villa sul Mare", description: "Pulizia completa dopo checkout", priority: "high", status: "todo", dueDate: new Date(2026, 1, 2), category: "cleaning", property: "Villa sul Mare", assignedTo: "Maria" },
  { id: "2", title: "Check-in Marco Rossi", description: "Accoglienza ospite e consegna chiavi", priority: "high", status: "in_progress", dueDate: new Date(2026, 1, 1), category: "checkin", property: "Villa sul Mare", assignedTo: "Giuseppe" },
  { id: "3", title: "Manutenzione climatizzatore", description: "Controllo e pulizia filtri", priority: "medium", status: "todo", dueDate: new Date(2026, 1, 5), category: "maintenance", property: "Loft Design", assignedTo: "Tecnico" },
  { id: "4", title: "Cambio biancheria", description: "Sostituzione lenzuola e asciugamani", priority: "medium", status: "completed", dueDate: new Date(2026, 1, 1), category: "cleaning", property: "Appartamento Centro", assignedTo: "Maria" },
  { id: "5", title: "Rispondi a Giulia Neri", description: "Richiesta informazioni su check-in", priority: "low", status: "todo", dueDate: new Date(2026, 1, 3), category: "communication", property: "Villa sul Mare", assignedTo: "Admin" },
  { id: "6", title: "Controllo fuga acqua", description: "Verificare rubinetto bagno", priority: "high", status: "in_progress", dueDate: new Date(2026, 1, 2), category: "maintenance", property: "Chalet Montagna", assignedTo: "Tecnico" },
];

const priorityConfig = {
  high: { 
    label: "Alta", 
    className: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
    dot: "bg-rose-500",
    icon: AlertCircle 
  },
  medium: { 
    label: "Media", 
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    dot: "bg-amber-500",
    icon: Clock 
  },
  low: { 
    label: "Bassa", 
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
    dot: "bg-blue-500",
    icon: CheckCircle2 
  }
};

const statusColumns = {
  todo: { 
    label: "Da Fare", 
    icon: Circle,
    color: "from-blue-500 to-indigo-500",
    bgColor: "bg-blue-500/10 dark:bg-blue-500/10",
    borderColor: "border-blue-500/20"
  },
  in_progress: { 
    label: "In Corso", 
    icon: Clock,
    color: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-500/10 dark:bg-amber-500/10",
    borderColor: "border-amber-500/20"
  },
  completed: { 
    label: "Completate", 
    icon: CheckCircle2,
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/10",
    borderColor: "border-emerald-500/20"
  }
};

const categoryConfig = {
  cleaning: { icon: Sparkles, label: "Pulizia", color: "from-cyan-400 to-blue-500" },
  maintenance: { icon: Wrench, label: "Manutenzione", color: "from-orange-400 to-red-500" },
  checkin: { icon: Key, label: "Check-in", color: "from-violet-400 to-purple-500" },
  communication: { icon: MessageSquare, label: "Comunicazione", color: "from-pink-400 to-rose-500" },
  other: { icon: Home, label: "Altro", color: "from-slate-400 to-slate-500" }
};

const properties = ["Villa sul Mare", "Appartamento Centro Storico", "Loft Design", "Chalet Montagna", "B&B Il Girasole"];
const assignees = ["Maria", "Giuseppe", "Tecnico", "Admin"];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskPriority,
    category: "cleaning" as TaskCategory,
    property: properties[0],
    assignedTo: assignees[0],
    dueDate: format(new Date(), "yyyy-MM-dd"),
  });

  const stats = {
    todo: tasks.filter(t => t.status === "todo").length,
    in_progress: tasks.filter(t => t.status === "in_progress").length,
    completed: tasks.filter(t => t.status === "completed").length,
    total: tasks.length
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(t => {
      if (t.status !== status) return false;
      if (categoryFilter && t.category !== categoryFilter) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      return true;
    });
  };

  const handleAddTask = () => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: "todo",
      category: formData.category,
      property: formData.property,
      assignedTo: formData.assignedTo,
      dueDate: new Date(formData.dueDate),
    };
    setTasks(prev => [...prev, newTask]);
    setIsDialogOpen(false);
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      category: "cleaning",
      property: properties[0],
      assignedTo: assignees[0],
      dueDate: format(new Date(), "yyyy-MM-dd"),
    });
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    ));
  };

  const handleMoveTask = (taskId: string, direction: "forward" | "backward") => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const statusOrder: TaskStatus[] = ["todo", "in_progress", "completed"];
    const currentIndex = statusOrder.indexOf(task.status);
    
    let newStatus: TaskStatus = task.status;
    if (direction === "forward" && currentIndex < 2) {
      newStatus = statusOrder[currentIndex + 1];
    } else if (direction === "backward" && currentIndex > 0) {
      newStatus = statusOrder[currentIndex - 1];
    }
    
    handleStatusChange(taskId, newStatus);
  };

  const clearFilters = () => {
    setCategoryFilter(null);
    setPriorityFilter(null);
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
          <h1 className="text-3xl font-bold text-foreground">Task</h1>
          <p className="text-muted-foreground mt-1">Gestisci le attività giornaliere</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className={cn("gap-2 rounded-xl", showFilters && "bg-secondary")}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4" />
            Filtra
            {(categoryFilter || priorityFilter) && (
              <Badge variant="default" className="ml-1 bg-violet-500">
                {(categoryFilter ? 1 : 0) + (priorityFilter ? 1 : 0)}
              </Badge>
            )}
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 gap-2 rounded-xl shadow-lg shadow-violet-500/25"
          >
            <Plus className="w-4 h-4" />
            Nuovo Task
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Totali", value: stats.total, icon: Flag, gradient: "from-violet-500 to-fuchsia-500", textColor: "text-violet-600 dark:text-violet-400" },
          { label: "Da Fare", value: stats.todo, icon: Circle, gradient: "from-blue-500 to-indigo-500", textColor: "text-blue-600 dark:text-blue-400" },
          { label: "In Corso", value: stats.in_progress, icon: Clock, gradient: "from-amber-500 to-orange-500", textColor: "text-amber-600 dark:text-amber-400" },
          { label: "Completate", value: stats.completed, icon: CheckCircle2, gradient: "from-emerald-500 to-teal-500", textColor: "text-emerald-600 dark:text-emerald-400" },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-0 shadow-md overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${stat.gradient}`} />
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className={cn("text-2xl font-bold", stat.textColor)}>{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="border-0 shadow-md">
              <CardContent className="p-4 space-y-4">
                {/* Category Filter */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Categoria</span>
                    {categoryFilter && (
                      <button 
                        onClick={() => setCategoryFilter(null)}
                        className="text-xs text-violet-500 hover:text-violet-600"
                      >
                        Cancella
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(categoryConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() => setCategoryFilter(categoryFilter === key ? null : key)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                          categoryFilter === key
                            ? `bg-gradient-to-r ${config.color} text-white shadow-lg`
                            : "bg-secondary text-muted-foreground hover:bg-muted"
                        )}
                      >
                        <config.icon className="w-4 h-4" />
                        {config.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority Filter */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Priorità</span>
                    {priorityFilter && (
                      <button 
                        onClick={() => setPriorityFilter(null)}
                        className="text-xs text-violet-500 hover:text-violet-600"
                      >
                        Cancella
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(priorityConfig) as TaskPriority[]).map((key) => {
                      const config = priorityConfig[key];
                      return (
                        <button
                          key={key}
                          onClick={() => setPriorityFilter(priorityFilter === key ? null : key)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 border",
                            priorityFilter === key
                              ? config.className + " shadow-lg"
                              : "bg-secondary text-muted-foreground hover:bg-muted border-transparent"
                          )}
                        >
                          <config.icon className="w-4 h-4" />
                          {config.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(categoryFilter || priorityFilter) && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={clearFilters}
                    className="w-full text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancella tutti i filtri
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kanban Board */}
      <div className="grid grid-cols-3 gap-6">
        {(Object.entries(statusColumns) as [TaskStatus, typeof statusColumns.todo][]).map(([status, config], colIndex) => {
          const columnTasks = getTasksByStatus(status);
          const StatusIcon = config.icon;
          
          return (
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: colIndex * 0.1 }}
              className="flex flex-col"
            >
              {/* Column Header */}
              <div className={cn(
                "flex items-center justify-between p-4 rounded-2xl mb-4",
                config.bgColor,
                "border",
                config.borderColor
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-md",
                    config.color
                  )}>
                    <StatusIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{config.label}</h3>
                    <p className="text-xs text-muted-foreground">{columnTasks.length} task</p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-xl h-8 w-8"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Tasks */}
              <div className="space-y-3 flex-1">
                <AnimatePresence mode="popLayout">
                  {columnTasks.map((task, index) => {
                    const priority = priorityConfig[task.priority];
                    const category = categoryConfig[task.category] || categoryConfig.other;
                    const CategoryIcon = category.icon;
                    const PriorityIcon = priority.icon;

                    return (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -2, transition: { duration: 0.2 } }}
                      >
                        <Card className={cn(
                          "border-0 shadow-md hover:shadow-lg transition-all overflow-hidden group",
                          status === "completed" && "opacity-75"
                        )}>
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              {/* Checkbox */}
                              <Checkbox 
                                checked={status === "completed"}
                                onCheckedChange={() => {
                                  handleStatusChange(task.id, status === "completed" ? "todo" : "completed");
                                }}
                                className="mt-1 w-5 h-5 border-2 rounded-md data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                              />

                              <div className="flex-1 min-w-0">
                                {/* Header */}
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className={cn(
                                    "font-semibold text-foreground leading-tight",
                                    status === "completed" && "line-through text-muted-foreground"
                                  )}>
                                    {task.title}
                                  </h3>
                                  <Badge variant="outline" className={`${priority.className} text-xs shrink-0`}>
                                    <PriorityIcon className="w-3 h-3 mr-1" />
                                    {priority.label}
                                  </Badge>
                                </div>

                                {/* Description */}
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {task.description}
                                </p>

                                {/* Meta */}
                                <div className="flex items-center gap-3 mt-3 flex-wrap">
                                  {/* Category */}
                                  <div className={cn(
                                    "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium",
                                    "bg-secondary text-muted-foreground"
                                  )}>
                                    <CategoryIcon className="w-3.5 h-3.5" />
                                    {category.label}
                                  </div>

                                  {/* Property */}
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Home className="w-3.5 h-3.5" />
                                    {task.property}
                                  </div>

                                  {/* Date */}
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {format(task.dueDate, "dd/MM")}
                                  </div>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                                  {/* Assigned */}
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-400 flex items-center justify-center text-white text-xs font-bold">
                                      {task.assignedTo.charAt(0)}
                                    </div>
                                    <span className="text-xs text-muted-foreground">{task.assignedTo}</span>
                                  </div>

                                  {/* Actions */}
                                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {status !== "todo" && (
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-7 w-7 rounded-lg"
                                        onClick={() => handleMoveTask(task.id, "backward")}
                                      >
                                        <ArrowRight className="w-4 h-4 text-muted-foreground rotate-180" />
                                      </Button>
                                    )}
                                    {status !== "completed" && (
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-7 w-7 rounded-lg"
                                        onClick={() => handleMoveTask(task.id, "forward")}
                                      >
                                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Circle className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Nessun task</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Dialog Aggiungi Task */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-violet-500" />
              Nuovo Task
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label>Titolo</Label>
              <Input 
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Es. Pulizia camera"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label>Descrizione</Label>
              <Input 
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descrivi il task..."
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Categoria</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {Object.entries(categoryConfig).map(([key, config]) => (
                    <button
                      key={key}
                      onClick={() => setFormData(prev => ({ ...prev, category: key as TaskCategory }))}
                      className={cn(
                        "px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                        formData.category === key
                          ? `bg-gradient-to-r ${config.color} text-white shadow-lg`
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      )}
                    >
                      <config.icon className="w-4 h-4" />
                      {config.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <Label>Priorità</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {(Object.entries(priorityConfig) as [TaskPriority, typeof priorityConfig.high][]).map(([key, config]) => (
                    <button
                      key={key}
                      onClick={() => setFormData(prev => ({ ...prev, priority: key }))}
                      className={cn(
                        "px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 border",
                        formData.priority === key
                          ? config.className + " shadow-lg"
                          : "bg-secondary text-muted-foreground hover:bg-muted border-transparent"
                      )}
                    >
                      <config.icon className="w-4 h-4" />
                      {config.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Proprietà</Label>
                <select
                  value={formData.property}
                  onChange={(e) => setFormData(prev => ({ ...prev, property: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                >
                  {properties.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Assegnato a</Label>
                <select
                  value={formData.assignedTo}
                  onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background"
                >
                  {assignees.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Data Scadenza</Label>
              <Input 
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1 rounded-xl"
                onClick={() => setIsDialogOpen(false)}
              >
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl"
                onClick={handleAddTask}
                disabled={!formData.title}
              >
                <Check className="w-4 h-4 mr-2" />
                Aggiungi Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
