"use client";

import { useState } from "react";
import {
  ClipboardCheck,
  Plus,
  CheckCircle2,
  Lock,
  TrendingDown,
  TrendingUp,
  Building2,
  Calendar,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { toast } from "sonner";

export default function PhysicalInventoryPage() {
  const countSessions = useInventoryStore((state) => state.countSessions);
  const createCountSession = useInventoryStore((state) => state.createCountSession);
  const updateCountItem = useInventoryStore((state) => state.updateCountItem);
  const approveAndApplyCountSession = useInventoryStore(
    (state) => state.approveAndApplyCountSession
  );
  const products = useProductsStore((state) => state.products);

  // Selected active session
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    countSessions[0]?.id || ""
  );

  // Modal to create a new session
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("all");
  const [newLocation, setNewLocation] = useState("Magasin Principal");
  const [newNotes, setNewNotes] = useState("");

  // Approval confirmation modal
  const [confirmApprovalOpen, setConfirmApprovalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeSession = countSessions.find((s) => s.id === selectedSessionId) || countSessions[0];
  const isCompleted = activeSession?.status === "completed";

  // Categories list
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error("Veuillez renseigner un titre pour cet inventaire.");
      return;
    }

    const newId = createCountSession(
      newTitle.trim(),
      newCategory,
      newLocation,
      newNotes.trim() || undefined
    );

    setSelectedSessionId(newId);
    setCreateModalOpen(false);
    setNewTitle("");
    setNewNotes("");
    toast.success("Nouvelle session d'inventaire physique créée.");
  };

  const handleApplySession = () => {
    if (!activeSession) return;

    setIsSubmitting(true);
    const result = approveAndApplyCountSession(activeSession.id, "Yassine B.");
    setIsSubmitting(false);
    setConfirmApprovalOpen(false);

    if (result.success) {
      toast.success(
        `Inventaire ${activeSession.reference} validé ! Le stock du magasin a été régularisé en direct.`,
        { description: "Mouvements d'ajustement générés dans le journal." }
      );
    } else {
      toast.error(result.error || "Une erreur est survenue lors de la validation.");
    }
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Inventaires physiques
              </h1>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                Comptage & Régularisation
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Effectuez des comptages périodiques, identifiez les écarts de stock et ajustez les quantités en un clic.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="gap-2 bg-[#155DFC] hover:bg-blue-700 text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Nouvel inventaire</span>
          </Button>
        </div>

        {/* Sessions Horizontal Selector Card */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Sessions d&apos;inventaire ({countSessions.length})</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {countSessions.map((session) => {
              const isSel = session.id === activeSession?.id;
              const isClosed = session.status === "completed";

              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`text-left rounded-xl border p-4 transition-all duration-150 cursor-pointer ${
                    isSel
                      ? "border-blue-500 bg-blue-50/40 shadow-xs ring-1 ring-blue-500/30"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {session.reference}
                    </span>
                    <Badge
                      className={
                        isClosed
                          ? "bg-slate-100 text-slate-700 border-slate-200 text-[10px]"
                          : "bg-blue-100 text-blue-800 border-blue-200 text-[10px]"
                      }
                    >
                      {isClosed ? "Clôturé" : "En cours"}
                    </Badge>
                  </div>

                  <h4 className="mt-1.5 font-semibold text-sm text-slate-900 line-clamp-1">
                    {session.title}
                  </h4>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                    <span>{session.category}</span>
                    <span
                      className={`font-semibold ${
                        session.totalDiscrepancyQuantity === 0
                          ? "text-emerald-600"
                          : session.totalDiscrepancyQuantity < 0
                          ? "text-rose-600"
                          : "text-amber-600"
                      }`}
                    >
                      Écart: {session.totalDiscrepancyQuantity > 0 ? "+" : ""}
                      {session.totalDiscrepancyQuantity} u.
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Session Content */}
        {activeSession && (
          <div className="space-y-4">
            {/* Session Summary & Action Bar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">
                      {activeSession.title}
                    </h2>
                    {isCompleted ? (
                      <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 gap-1 text-xs">
                        <Lock className="h-3 w-3" />
                        Inventaire clôturé et validé
                      </Badge>
                    ) : (
                      <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                        Comptage modifiable
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Créé le {formatDateTime(activeSession.createdAt)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      Périmètre : {activeSession.category} ({activeSession.location})
                    </span>
                  </div>
                </div>

                {/* Validation button */}
                <div>
                  {!isCompleted ? (
                    <Button
                      type="button"
                      onClick={() => setConfirmApprovalOpen(true)}
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Régulariser et clôturer le stock</span>
                    </Button>
                  ) : (
                    <div className="text-xs text-slate-400 italic">
                      Clôturé le {formatDateTime(activeSession.completedAt || activeSession.createdAt)} par {activeSession.user}
                    </div>
                  )}
                </div>
              </div>

              {/* Real-time KPI Metric Highlights for this session */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-4 text-center">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Stock théorique
                  </span>
                  <p className="text-xl font-bold text-slate-800 mt-0.5">
                    {activeSession.totalExpected} unités
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Stock réel compté
                  </span>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {activeSession.totalCounted} unités
                  </p>
                </div>

                <div
                  className={`rounded-xl p-3 border ${
                    activeSession.totalDiscrepancyQuantity === 0
                      ? "bg-emerald-50 border-emerald-200"
                      : activeSession.totalDiscrepancyQuantity < 0
                      ? "bg-rose-50 border-rose-200"
                      : "bg-amber-50 border-amber-200"
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    Écart net unités
                  </span>
                  <div className="flex items-center justify-center gap-1 mt-0.5 font-bold text-xl">
                    {activeSession.totalDiscrepancyQuantity < 0 ? (
                      <TrendingDown className="h-5 w-5 text-rose-600" />
                    ) : activeSession.totalDiscrepancyQuantity > 0 ? (
                      <TrendingUp className="h-5 w-5 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    )}
                    <span
                      className={
                        activeSession.totalDiscrepancyQuantity < 0
                          ? "text-rose-700"
                          : activeSession.totalDiscrepancyQuantity > 0
                          ? "text-amber-700"
                          : "text-emerald-700"
                      }
                    >
                      {activeSession.totalDiscrepancyQuantity > 0 ? "+" : ""}
                      {activeSession.totalDiscrepancyQuantity}
                    </span>
                  </div>
                </div>

                <div
                  className={`rounded-xl p-3 border ${
                    activeSession.totalDiscrepancyValueHT === 0
                      ? "bg-emerald-50 border-emerald-200"
                      : activeSession.totalDiscrepancyValueHT < 0
                      ? "bg-rose-50 border-rose-200"
                      : "bg-amber-50 border-amber-200"
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    Écart financier (HT)
                  </span>
                  <p
                    className={`text-xl font-bold mt-0.5 ${
                      activeSession.totalDiscrepancyValueHT < 0
                        ? "text-rose-700"
                        : activeSession.totalDiscrepancyValueHT > 0
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {activeSession.totalDiscrepancyValueHT > 0 ? "+" : ""}
                    {formatCurrency(activeSession.totalDiscrepancyValueHT)}
                  </p>
                </div>
              </div>
            </div>

            {/* Inventory Counting Table */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead className="w-[300px]">Article / Référence</TableHead>
                      <TableHead className="w-[160px]">Emplacement</TableHead>
                      <TableHead className="w-[120px] text-right">Théorique</TableHead>
                      <TableHead className="w-[140px] text-center">
                        Compté réel
                      </TableHead>
                      <TableHead className="w-[100px] text-right">Écart (u.)</TableHead>
                      <TableHead className="w-[140px] text-right">Écart valeur (HT)</TableHead>
                      <TableHead className="w-[220px]">Remarque / Justification</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {activeSession.items.map((item) => {
                      const isDiscrepant = item.difference !== 0;

                      return (
                        <TableRow
                          key={item.productId}
                          className={`transition-colors ${
                            isDiscrepant
                              ? item.difference < 0
                                ? "bg-rose-50/30"
                                : "bg-amber-50/30"
                              : "hover:bg-slate-50/60"
                          }`}
                        >
                          {/* Product */}
                          <TableCell>
                            <div>
                              <p className="font-semibold text-slate-900 text-xs">
                                {item.productName}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                                <span>SKU: {item.sku}</span>
                                <span>•</span>
                                <span>Code: {item.barcode}</span>
                              </div>
                            </div>
                          </TableCell>

                          {/* Location */}
                          <TableCell className="text-xs text-slate-600 truncate max-w-[160px]">
                            {item.location}
                          </TableCell>

                          {/* Theoretical Stock */}
                          <TableCell className="text-right font-mono font-medium text-xs text-slate-700">
                            {item.expectedQuantity}
                          </TableCell>

                          {/* Counted Quantity Input */}
                          <TableCell className="text-center">
                            {isCompleted ? (
                              <span className="font-mono font-bold text-xs text-slate-900">
                                {item.countedQuantity}
                              </span>
                            ) : (
                              <Input
                                type="number"
                                min="0"
                                value={item.countedQuantity}
                                onChange={(e) =>
                                  updateCountItem(
                                    activeSession.id,
                                    item.productId,
                                    parseInt(e.target.value) || 0
                                  )
                                }
                                className="h-8 w-24 text-center font-bold text-xs mx-auto"
                              />
                            )}
                          </TableCell>

                          {/* Discrepancy quantity */}
                          <TableCell className="text-right">
                            <span
                              className={`font-bold font-mono text-xs ${
                                item.difference === 0
                                  ? "text-slate-400"
                                  : item.difference < 0
                                  ? "text-rose-600"
                                  : "text-amber-600"
                              }`}
                            >
                              {item.difference > 0 ? `+${item.difference}` : item.difference}
                            </span>
                          </TableCell>

                          {/* Discrepancy Financial */}
                          <TableCell className="text-right font-medium text-xs">
                            <span
                              className={
                                item.financialDifference === 0
                                  ? "text-slate-400"
                                  : item.financialDifference < 0
                                  ? "text-rose-700 font-bold"
                                  : "text-amber-700 font-bold"
                              }
                            >
                              {item.financialDifference > 0 ? "+" : ""}
                              {formatCurrency(item.financialDifference)}
                            </span>
                          </TableCell>

                          {/* Note */}
                          <TableCell>
                            {isCompleted ? (
                              <span className="text-xs text-slate-500 italic">
                                {item.notes || "—"}
                              </span>
                            ) : (
                              <Input
                                placeholder="Motif de l'écart..."
                                value={item.notes || ""}
                                onChange={(e) =>
                                  updateCountItem(
                                    activeSession.id,
                                    item.productId,
                                    item.countedQuantity,
                                    e.target.value
                                  )
                                }
                                className="h-8 text-xs placeholder:text-slate-400"
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        )}
      </PageContainer>

      {/* Create New Session Dialog */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleCreateSession}>
            <DialogHeader>
              <div className="flex items-center gap-2 text-blue-600">
                <ClipboardCheck className="h-5 w-5" />
                <DialogTitle className="text-xl">Créer un inventaire physique</DialogTitle>
              </div>
              <DialogDescription>
                Initialise une campagne de comptage en gelant le stock théorique de référence.
              </DialogDescription>
            </DialogHeader>

            <div className="my-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="session-title" className="text-xs font-semibold">
                  Titre de l&apos;inventaire *
                </Label>
                <Input
                  id="session-title"
                  placeholder="Ex: Inventaire général fin de mois / Smartphones vitrine"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="h-10"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="session-cat" className="text-xs font-semibold">
                    Périmètre / Catégorie
                  </Label>
                  <Select value={newCategory} onValueChange={setNewCategory}>
                    <SelectTrigger id="session-cat" className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les produits</SelectItem>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="session-loc" className="text-xs font-semibold">
                    Emplacement magasin
                  </Label>
                  <Input
                    id="session-loc"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Ex: Magasin Principal"
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="session-notes" className="text-xs font-semibold">
                  Notes / Directives de comptage
                </Label>
                <Textarea
                  id="session-notes"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Instructions pour les équipes en rayon..."
                  rows={2}
                  className="resize-none text-xs"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateModalOpen(false)}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="bg-[#155DFC] hover:bg-blue-700 text-white"
              >
                Générer la session
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation to Clôturer & Régulariser */}
      <AlertDialog open={confirmApprovalOpen} onOpenChange={setConfirmApprovalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
              <AlertDialogTitle>Régulariser et clôturer l&apos;inventaire ?</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
              <p>
                Cette action va enregistrer des <strong>mouvements d&apos;ajustement immuables</strong> dans l&apos;historique pour chaque article dont l&apos;écart est non nul.
              </p>
              <p>
                Écart global : <strong>{activeSession?.totalDiscrepancyQuantity > 0 ? "+" : ""}{activeSession?.totalDiscrepancyQuantity} unité(s)</strong> pour un impact de{" "}
                <strong>{formatCurrency(activeSession?.totalDiscrepancyValueHT || 0)} HT</strong>.
              </p>
              <p className="font-semibold text-slate-800">
                Une fois validée, la session d&apos;inventaire sera verrouillée définitivement.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApplySession}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Confirmer la régularisation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
