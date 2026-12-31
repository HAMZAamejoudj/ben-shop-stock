"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CountSessionDetails } from "@/components/inventory/count-session-table";
import {
  CreateCountSessionDialog,
  ApproveCountSessionDialog,
} from "@/components/inventory/count-session-dialogs";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";

export default function PhysicalInventoryPage() {
  const { t } = useLocale();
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
  const [newLocation, setNewLocation] = useState(t("Magasin Principal", "المحل الكبير"));
  const [newNotes, setNewNotes] = useState("");

  // Approval confirmation modal
  const [confirmApprovalOpen, setConfirmApprovalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeSession = countSessions.find((s) => s.id === selectedSessionId) || countSessions[0];
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error(
        t(
          "Veuillez renseigner un titre pour cet inventaire.",
          "عافاك سمّي هاد الحسبان."
        )
      );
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
    toast.success(
      t("Nouvelle session d'inventaire physique créée.", "بدينا حسبان جديد.")
    );
  };

  const handleApplySession = () => {
    if (!activeSession) return;

    setIsSubmitting(true);
    const result = approveAndApplyCountSession(activeSession.id, "Yassine B.");
    setIsSubmitting(false);
    setConfirmApprovalOpen(false);

    if (result.success) {
      toast.success(
        t(
          `Inventaire ${activeSession.reference} validé ! Le stock du magasin a été régularisé en direct.`,
          `الحسبان ${activeSession.reference} تصادق عليه! الستوك تصحح.`
        ),
        {
          description: t(
            "Mouvements d'ajustement générés dans le journal.",
            "التصحيحات تسجلو ف كلشي اللي وقع."
          ),
        }
      );
    } else {
      toast.error(
        result.error ||
          t("Une erreur est survenue lors de la validation.", "وقع شي مشكل ف المصادقة.")
      );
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
                {t("Inventaires physiques", "حسبان المحل")}
              </h1>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                {t("Comptage & Régularisation", "حسبان وتصحيح")}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                "Effectuez des comptages périodiques, identifiez les écarts de stock et ajustez les quantités en un clic.",
                "حسب السلعة اللي عندك ف المحل بعينيك، وقارنها مع اللي ف التطبيق. إلا لقيتي فرق، التطبيق كيصححو بدوسة وحدة."
              )}
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="gap-2 bg-[#155DFC] hover:bg-blue-700 text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>{t("Nouvel inventaire", "بدا حسبان جديد")}</span>
          </Button>
        </div>

        {/* Sessions Horizontal Selector Card */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>
              {t(
                `Sessions d'inventaire (${countSessions.length})`,
                `الحسبانات (${countSessions.length})`
              )}
            </span>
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
                      {isClosed ? t("Clôturé", "سالا") : t("En cours", "مازال")}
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
                      {t("Écart", "الفرق")}: {session.totalDiscrepancyQuantity > 0 ? "+" : ""}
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
          <CountSessionDetails
            session={activeSession}
            onRequestApproval={() => setConfirmApprovalOpen(true)}
            onUpdateItem={updateCountItem}
          />
        )}
      </PageContainer>

      <CreateCountSessionDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        title={newTitle}
        category={newCategory}
        location={newLocation}
        notes={newNotes}
        categories={categories}
        onTitleChange={setNewTitle}
        onCategoryChange={setNewCategory}
        onLocationChange={setNewLocation}
        onNotesChange={setNewNotes}
        onSubmit={handleCreateSession}
      />

      <ApproveCountSessionDialog
        open={confirmApprovalOpen}
        onOpenChange={setConfirmApprovalOpen}
        session={activeSession}
        isSubmitting={isSubmitting}
        onConfirm={handleApplySession}
      />
    </div>
  );
}
