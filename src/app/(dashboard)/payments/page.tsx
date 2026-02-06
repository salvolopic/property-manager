"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  DollarSign,
  Download,
  Filter,
  Search,
  MoreHorizontal,
  RotateCcw,
  User,
  Building,
  Calendar,
  FileText,
  AlertCircle,
  Check,
  X,
  Percent,
  Banknote,
  Send,
  Landmark
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  bookingId: string;
  guestName: string;
  propertyName: string;
  amount: number;
  type: "payment" | "refund" | "deposit" | "payout";
  status: "completed" | "pending" | "failed" | "refunded";
  method: "stripe" | "bank_transfer" | "cash" | "paypal" | "other";
  date: Date;
  description?: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: "card" | "bank" | "wallet";
  active: boolean;
  fee: number;
  last4?: string;
  expiry?: string;
}

interface PayoutRecipient {
  id: string;
  name: string;
  type: "supplier" | "owner" | "cleaner" | "other";
  email?: string;
  bankAccount?: string;
}

const defaultTransactions: Transaction[] = [
  {
    id: "tx-1",
    bookingId: "BK-2026-001",
    guestName: "Marco Rossi",
    propertyName: "Villa Bella Vista",
    amount: 850,
    type: "payment",
    status: "completed",
    method: "stripe",
    date: new Date(2026, 1, 5, 14, 30),
    description: "Pagamento intero soggiorno",
  },
  {
    id: "tx-2",
    bookingId: "BK-2026-002",
    guestName: "Giulia Bianchi",
    propertyName: "Casa sul Lago",
    amount: 420,
    type: "deposit",
    status: "pending",
    method: "bank_transfer",
    date: new Date(2026, 1, 4, 9, 15),
    description: "Caparra confermatoria",
  },
  {
    id: "tx-3",
    bookingId: "BK-2025-089",
    guestName: "Luca Verdi",
    propertyName: "Appartamento Centro",
    amount: 300,
    type: "payment",
    status: "failed",
    method: "stripe",
    date: new Date(2026, 1, 3, 16, 45),
    description: "Carta rifiutata",
  },
  {
    id: "tx-4",
    bookingId: "BK-2026-001",
    guestName: "Marco Rossi",
    propertyName: "Villa Bella Vista",
    amount: -100,
    type: "refund",
    status: "completed",
    method: "stripe",
    date: new Date(2026, 1, 2, 11, 20),
    description: "Rimborso danni non avvenuti",
  },
  {
    id: "tx-5",
    bookingId: "BK-2025-075",
    guestName: "Anna Esposito",
    propertyName: "Villa Bella Vista",
    amount: 1200,
    type: "payment",
    status: "completed",
    method: "paypal",
    date: new Date(2026, 1, 1, 10, 0),
    description: "Pagamento settimana intera",
  },
  {
    id: "tx-6",
    bookingId: "internal-1",
    guestName: "Fornitore servizi",
    propertyName: "Villa Bella Vista",
    amount: -250,
    type: "payout",
    status: "completed",
    method: "bank_transfer",
    date: new Date(2026, 0, 28, 15, 30),
    description: "Pagamento pulizie",
  },
];

const defaultPaymentMethods: PaymentMethod[] = [
  { id: "pm-1", name: "Carte di credito (Stripe)", type: "card", active: true, fee: 2.9 },
  { id: "pm-2", name: "Bonifico bancario", type: "bank", active: true, fee: 0 },
  { id: "pm-3", name: "PayPal", type: "wallet", active: true, fee: 3.4 },
  { id: "pm-4", name: "Contanti", type: "bank", active: true, fee: 0 },
];

const defaultRecipients: PayoutRecipient[] = [
  { id: "rec-1", name: "Agenzia Pulizie Srl", type: "supplier", email: "info@pulizie.it", bankAccount: "IT60X0542811101000000123456" },
  { id: "rec-2", name: "Mario Proprietario", type: "owner", email: "mario@email.it" },
  { id: "rec-3", name: "Giulia Pulizie", type: "cleaner", email: "giulia@email.it" },
];

const methodIcons: Record<string, typeof CreditCard> = {
  stripe: CreditCard,
  bank_transfer: Landmark,
  cash: Banknote,
  paypal: Wallet,
  other: CreditCard,
};

const methodLabels: Record<string, string> = {
  stripe: "Carta di credito",
  bank_transfer: "Bonifico",
  cash: "Contanti",
  paypal: "PayPal",
  other: "Altro",
};

export default function PaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(defaultTransactions);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(defaultPaymentMethods);
  const [recipients] = useState<PayoutRecipient[]>(defaultRecipients);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showReceivePayment, setShowReceivePayment] = useState(false);
  const [showPaySupplier, setShowPaySupplier] = useState(false);
  const [showRefundDialog, setShowRefundDialog] = useState<{ open: boolean; transaction?: Transaction }>({ open: false });
  const [showTransactionDetails, setShowTransactionDetails] = useState<Transaction | null>(null);
  const [showDepositDialog, setShowDepositDialog] = useState(false);

  // Forms
  const [receivePaymentForm, setReceivePaymentForm] = useState({
    guestName: "",
    propertyName: "",
    amount: "",
    method: "stripe",
    description: "",
  });

  const [paySupplierForm, setPaySupplierForm] = useState({
    recipientId: "",
    amount: "",
    description: "",
  });

  const [refundAmount, setRefundAmount] = useState("");
  const [depositForm, setDepositForm] = useState({
    bookingId: "",
    guestName: "",
    amount: "",
    dueDate: "",
  });

  // Stats
  const stats = useMemo(() => {
    const completed = transactions.filter((t) => t.status === "completed" && t.type === "payment");
    const pending = transactions.filter((t) => t.status === "pending");
    const refunded = transactions.filter((t) => t.type === "refund");
    const totalRevenue = completed.reduce((sum, t) => sum + t.amount, 0);
    const pendingAmount = pending.reduce((sum, t) => sum + t.amount, 0);
    const totalRefunded = Math.abs(refunded.reduce((sum, t) => sum + t.amount, 0));
    const successRate = transactions.length > 0 
      ? Math.round((completed.length / (transactions.filter(t => t.type === "payment").length || 1)) * 100)
      : 0;

    return { totalRevenue, pendingAmount, totalRefunded, successRate };
  }, [transactions]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch = 
        t.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.bookingId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [transactions, searchQuery, statusFilter]);

  const handleToggleMethod = (id: string) => {
    setPaymentMethods((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  const handleRetryPayment = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: "pending" } : t
      )
    );
    setTimeout(() => {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: "completed" } : t
        )
      );
    }, 2000);
  };

  const handleRefund = () => {
    if (!showRefundDialog.transaction || !refundAmount) return;
    
    const refundTx: Transaction = {
      id: `tx-${Date.now()}`,
      bookingId: showRefundDialog.transaction.bookingId,
      guestName: showRefundDialog.transaction.guestName,
      propertyName: showRefundDialog.transaction.propertyName,
      amount: -parseFloat(refundAmount),
      type: "refund",
      status: "completed",
      method: showRefundDialog.transaction.method,
      date: new Date(),
      description: `Rimborso per ${showRefundDialog.transaction.description}`,
    };

    setTransactions((prev) => [refundTx, ...prev]);
    setShowRefundDialog({ open: false });
    setRefundAmount("");
  };

  const handleReceivePayment = () => {
    if (!receivePaymentForm.guestName || !receivePaymentForm.amount) return;

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      bookingId: `BK-${Date.now()}`,
      guestName: receivePaymentForm.guestName,
      propertyName: receivePaymentForm.propertyName || "Generico",
      amount: parseFloat(receivePaymentForm.amount),
      type: "payment",
      status: "completed",
      method: receivePaymentForm.method as Transaction["method"],
      date: new Date(),
      description: receivePaymentForm.description || "Pagamento ricevuto",
    };

    setTransactions((prev) => [tx, ...prev]);
    setShowReceivePayment(false);
    setReceivePaymentForm({ guestName: "", propertyName: "", amount: "", method: "stripe", description: "" });
  };

  const handlePaySupplier = () => {
    if (!paySupplierForm.recipientId || !paySupplierForm.amount) return;

    const recipient = recipients.find(r => r.id === paySupplierForm.recipientId);
    
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      bookingId: `payout-${Date.now()}`,
      guestName: recipient?.name || "Fornitore",
      propertyName: "Generico",
      amount: -parseFloat(paySupplierForm.amount),
      type: "payout",
      status: "completed",
      method: "bank_transfer",
      date: new Date(),
      description: paySupplierForm.description || "Pagamento fornitore",
    };

    setTransactions((prev) => [tx, ...prev]);
    setShowPaySupplier(false);
    setPaySupplierForm({ recipientId: "", amount: "", description: "" });
  };

  const handleRequestDeposit = () => {
    if (!depositForm.bookingId || !depositForm.amount) return;

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      bookingId: depositForm.bookingId,
      guestName: depositForm.guestName || "Ospite",
      propertyName: "Generico",
      amount: parseFloat(depositForm.amount),
      type: "deposit",
      status: "pending",
      method: "bank_transfer",
      date: new Date(),
      description: `Caparra richiesta - Scadenza: ${depositForm.dueDate || "Non specificata"}`,
    };

    setTransactions((prev) => [tx, ...prev]);
    setShowDepositDialog(false);
    setDepositForm({ bookingId: "", guestName: "", amount: "", dueDate: "" });
  };

  const handleExportCSV = () => {
    const csv = [
      ["ID", "Booking", "Ospite", "Proprietà", "Importo", "Tipo", "Stato", "Metodo", "Data", "Descrizione"],
      ...filteredTransactions.map(t => [
        t.id,
        t.bookingId,
        t.guestName,
        t.propertyName,
        t.amount.toString(),
        t.type,
        t.status,
        methodLabels[t.method],
        t.date.toISOString(),
        t.description || ""
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transazioni-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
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
          <h1 className="text-3xl font-bold text-foreground">Pagamenti</h1>
          <p className="text-muted-foreground mt-1">
            Gestisci transazioni, rimborsi e pagamenti
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={handleExportCSV}
          >
            <Download className="w-4 h-4 mr-2" />
            Esporta CSV
          </Button>
          <Button
            className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl"
            onClick={() => setShowReceivePayment(true)}
          >
            <DollarSign className="w-4 h-4 mr-2" />
            Ricevi Pagamento
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Entrate</p>
                <p className="text-2xl font-bold text-foreground">€{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In attesa</p>
                <p className="text-2xl font-bold text-foreground">€{stats.pendingAmount.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rimborsati</p>
                <p className="text-2xl font-bold text-foreground">€{stats.totalRefunded.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Successo</p>
                <p className="text-2xl font-bold text-foreground">{stats.successRate}%</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="rounded-xl bg-muted p-1">
          <TabsTrigger value="transactions" className="rounded-lg">Transazioni</TabsTrigger>
          <TabsTrigger value="methods" className="rounded-lg">Metodi di Pagamento</TabsTrigger>
          <TabsTrigger value="payouts" className="rounded-lg">Pagamenti Uscita</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-6 space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cerca per nome, proprietà o booking..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-xl"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] rounded-xl">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Stato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti gli stati</SelectItem>
                <SelectItem value="completed">Completati</SelectItem>
                <SelectItem value="pending">In attesa</SelectItem>
                <SelectItem value="failed">Falliti</SelectItem>
                <SelectItem value="refunded">Rimborsati</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Transactions Table */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Transazione</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Importo</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Stato</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Metodo</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Data</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Azioni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx, index) => {
                      const MethodIcon = methodIcons[tx.method];
                      return (
                        <motion.tr
                          key={tx.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center",
                                tx.type === "refund" || tx.type === "payout" ? "bg-red-500/10" : "bg-emerald-500/10"
                              )}>
                                {tx.type === "refund" || tx.type === "payout" ? (
                                  <ArrowDownRight className="w-5 h-5 text-red-600 dark:text-red-400" />
                                ) : (
                                  <ArrowUpRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-foreground">{tx.guestName}</p>
                                <p className="text-sm text-muted-foreground">{tx.propertyName}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={cn(
                              "font-medium",
                              tx.amount < 0 ? "text-red-600" : "text-emerald-600"
                            )}>
                              {tx.amount < 0 ? "-" : "+"}€{Math.abs(tx.amount).toLocaleString()}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <Badge
                              className={cn(
                                tx.status === "completed" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                                tx.status === "pending" && "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                                tx.status === "failed" && "bg-red-500/10 text-red-600 dark:text-red-400",
                                tx.status === "refunded" && "bg-slate-500/10 text-slate-600 dark:text-slate-400"
                              )}
                            >
                              {tx.status === "completed" && <CheckCircle className="w-3 h-3 mr-1" />}
                              {tx.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                              {tx.status === "failed" && <XCircle className="w-3 h-3 mr-1" />}
                              {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <MethodIcon className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm text-foreground">{methodLabels[tx.method]}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-sm text-muted-foreground">
                            {tx.date.toLocaleDateString()}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-end gap-2">
                              {tx.status === "failed" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="rounded-lg"
                                  onClick={() => handleRetryPayment(tx.id)}
                                  title="Riprova"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </Button>
                              )}
                              {tx.status === "completed" && tx.amount > 0 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="rounded-lg"
                                  onClick={() => setShowRefundDialog({ open: true, transaction: tx })}
                                  title="Rimborsa"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-lg"
                                onClick={() => setShowTransactionDetails(tx)}
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="methods" className="mt-6">
          <div className="grid grid-cols-2 gap-4">
            {paymentMethods.map((method) => (
              <Card key={method.id} className="border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        method.type === "card" && "bg-violet-500/10",
                        method.type === "bank" && "bg-emerald-500/10",
                        method.type === "wallet" && "bg-blue-500/10"
                      )}>
                        {method.type === "card" && <CreditCard className="w-6 h-6 text-violet-600 dark:text-violet-400" />}
                        {method.type === "bank" && <Landmark className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
                        {method.type === "wallet" && <Wallet className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{method.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Commissione: {method.fee > 0 ? `${method.fee}%` : "Gratuito"}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={method.active}
                      onCheckedChange={() => handleToggleMethod(method.id)}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="mt-6 space-y-4">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <Card 
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setShowPaySupplier(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
                    <Send className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Paga Fornitore</h3>
                    <p className="text-sm text-muted-foreground">Invia pagamento a fornitori</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card 
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setShowDepositDialog(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <Percent className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Richiedi Caparra</h3>
                    <p className="text-sm text-muted-foreground">Crea richiesta deposito</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recipients */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Beneficiari</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recipients.map((recipient) => (
                  <div key={recipient.id} className="flex items-center justify-between p-4 bg-secondary rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-background flex items-center justify-center">
                        {recipient.type === "supplier" ? (
                          <Building className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <User className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{recipient.name}</p>
                        <p className="text-sm text-muted-foreground">{recipient.email}</p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {recipient.type === "supplier" ? "Fornitore" : recipient.type === "owner" ? "Proprietario" : "Pulizie"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog: Receive Payment */}
      <Dialog open={showReceivePayment} onOpenChange={setShowReceivePayment}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              Ricevi Pagamento
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Nome Ospite</label>
              <Input
                value={receivePaymentForm.guestName}
                onChange={(e) => setReceivePaymentForm({ ...receivePaymentForm, guestName: e.target.value })}
                placeholder="Nome completo"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Proprietà</label>
              <Input
                value={receivePaymentForm.propertyName}
                onChange={(e) => setReceivePaymentForm({ ...receivePaymentForm, propertyName: e.target.value })}
                placeholder="Nome proprietà"
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Importo (€)</label>
                <Input
                  type="number"
                  value={receivePaymentForm.amount}
                  onChange={(e) => setReceivePaymentForm({ ...receivePaymentForm, amount: e.target.value })}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Metodo</label>
                <Select
                  value={receivePaymentForm.method}
                  onValueChange={(v) => setReceivePaymentForm({ ...receivePaymentForm, method: v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stripe">Carta</SelectItem>
                    <SelectItem value="bank_transfer">Bonifico</SelectItem>
                    <SelectItem value="cash">Contanti</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Descrizione</label>
              <Input
                value={receivePaymentForm.description}
                onChange={(e) => setReceivePaymentForm({ ...receivePaymentForm, description: e.target.value })}
                placeholder="Descrizione opzionale"
                className="mt-1"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowReceivePayment(false)}>
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl" 
                onClick={handleReceivePayment}
                disabled={!receivePaymentForm.guestName || !receivePaymentForm.amount}
              >
                <Check className="w-4 h-4 mr-2" />
                Registra
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Pay Supplier */}
      <Dialog open={showPaySupplier} onOpenChange={setShowPaySupplier}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-violet-500" />
              Paga Fornitore
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Beneficiario</label>
              <Select
                value={paySupplierForm.recipientId}
                onValueChange={(v) => setPaySupplierForm({ ...paySupplierForm, recipientId: v })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Seleziona beneficiario" />
                </SelectTrigger>
                <SelectContent>
                  {recipients.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Importo (€)</label>
              <Input
                type="number"
                value={paySupplierForm.amount}
                onChange={(e) => setPaySupplierForm({ ...paySupplierForm, amount: e.target.value })}
                placeholder="0.00"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Descrizione</label>
              <Input
                value={paySupplierForm.description}
                onChange={(e) => setPaySupplierForm({ ...paySupplierForm, description: e.target.value })}
                placeholder="Es. Pagamento pulizie gennaio"
                className="mt-1"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowPaySupplier(false)}>
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl" 
                onClick={handlePaySupplier}
                disabled={!paySupplierForm.recipientId || !paySupplierForm.amount}
              >
                <Send className="w-4 h-4 mr-2" />
                Invia Pagamento
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Refund */}
      <Dialog open={showRefundDialog.open} onOpenChange={(open) => setShowRefundDialog({ open })}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-red-500" />
              Effettua Rimborso
            </DialogTitle>
          </DialogHeader>
          {showRefundDialog.transaction && (
            <div className="space-y-4 mt-4">
              <div className="bg-secondary p-4 rounded-xl">
                <p className="text-sm text-muted-foreground">Transazione originale:</p>
                <p className="font-medium">{showRefundDialog.transaction.guestName}</p>
                <p className="text-sm text-muted-foreground">{showRefundDialog.transaction.description}</p>
                <p className="font-medium text-emerald-600">+€{showRefundDialog.transaction.amount.toLocaleString()}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Importo da rimborsare (€)</label>
                <Input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="0.00"
                  max={showRefundDialog.transaction.amount}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Max: €{showRefundDialog.transaction.amount.toLocaleString()}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowRefundDialog({ open: false })}>
                  Annulla
                </Button>
                <Button 
                  className="flex-1 bg-red-600 hover:bg-red-700 rounded-xl" 
                  onClick={handleRefund}
                  disabled={!refundAmount || parseFloat(refundAmount) <= 0 || parseFloat(refundAmount) > showRefundDialog.transaction.amount}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Rimborsa
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog: Transaction Details */}
      <Dialog open={!!showTransactionDetails} onOpenChange={() => setShowTransactionDetails(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Dettagli Transazione</DialogTitle>
          </DialogHeader>
          {showTransactionDetails && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">ID Transazione</p>
                  <p className="font-medium">{showTransactionDetails.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Booking</p>
                  <p className="font-medium">{showTransactionDetails.bookingId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ospite</p>
                  <p className="font-medium">{showTransactionDetails.guestName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Proprietà</p>
                  <p className="font-medium">{showTransactionDetails.propertyName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Importo</p>
                  <p className={cn("font-medium", showTransactionDetails.amount < 0 ? "text-red-600" : "text-emerald-600")}>
                    {showTransactionDetails.amount < 0 ? "-" : "+"}€{Math.abs(showTransactionDetails.amount).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Data</p>
                  <p className="font-medium">{showTransactionDetails.date.toLocaleString()}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Descrizione</p>
                <p className="font-medium">{showTransactionDetails.description}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Metodo</p>
                <p className="font-medium">{methodLabels[showTransactionDetails.method]}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog: Request Deposit */}
      <Dialog open={showDepositDialog} onOpenChange={setShowDepositDialog}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Percent className="w-5 h-5 text-amber-500" />
              Richiedi Caparra
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">ID Booking</label>
              <Input
                value={depositForm.bookingId}
                onChange={(e) => setDepositForm({ ...depositForm, bookingId: e.target.value })}
                placeholder="Es. BK-2026-001"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Nome Ospite</label>
              <Input
                value={depositForm.guestName}
                onChange={(e) => setDepositForm({ ...depositForm, guestName: e.target.value })}
                placeholder="Nome completo"
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Importo (€)</label>
                <Input
                  type="number"
                  value={depositForm.amount}
                  onChange={(e) => setDepositForm({ ...depositForm, amount: e.target.value })}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Scadenza</label>
                <Input
                  type="date"
                  value={depositForm.dueDate}
                  onChange={(e) => setDepositForm({ ...depositForm, dueDate: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowDepositDialog(false)}>
                Annulla
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl" 
                onClick={handleRequestDeposit}
                disabled={!depositForm.bookingId || !depositForm.amount}
              >
                <Check className="w-4 h-4 mr-2" />
                Richiedi
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
