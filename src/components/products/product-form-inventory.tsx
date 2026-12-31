"use client";

import * as React from "react";
import { Boxes, MapPin, Plus, X, HelpCircle, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ProductFormInventoryProps {
  quantity: number;
  onQuantityChange: (val: number) => void;
  alertThreshold: number;
  onAlertThresholdChange: (val: number) => void;
  location: string;
  onLocationChange: (val: string) => void;
  availability: "in_stock" | "on_order";
  onAvailabilityChange: (val: "in_stock" | "on_order") => void;
  serialNumber: string;
  onSerialNumberChange: (val: string) => void;
  trackingMode: "quantity" | "serial";
  onTrackingModeChange: (val: "quantity" | "serial") => void;
  fieldErrors: Record<string, string>;
}

export function ProductFormInventory({
  quantity,
  onQuantityChange,
  alertThreshold,
  onAlertThresholdChange,
  location,
  onLocationChange,
  availability,
  onAvailabilityChange,
  serialNumber,
  onSerialNumberChange,
  trackingMode,
  onTrackingModeChange,
  fieldErrors,
}: ProductFormInventoryProps) {
  const { t } = useLocale();
  const [serialDraft, setSerialDraft] = React.useState("");

  // Parse comma/newline separated serials while keeping string compatibility with DB
  const serialList = React.useMemo(
    () =>
      serialNumber
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [serialNumber]
  );

  const handleAddSerial = () => {
    const entries = serialDraft
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) return;

    const merged = Array.from(new Set([...serialList, ...entries]));
    onSerialNumberChange(merged.join(", "));
    setSerialDraft("");
  };

  const handleRemoveSerial = (idx: number) => {
    const next = serialList.filter((_, i) => i !== idx);
    onSerialNumberChange(next.join(", "));
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center dark:bg-amber-950/60 dark:text-amber-400">
            <Boxes className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Gestion du stock & traçabilité", "تسيير الستوك والتتبع")}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {trackingMode === "serial"
            ? t("Suivi unitaire (S/N / IMEI)", "تتبع بالرقم التسلسلي / IMEI")
            : t("Suivi par quantité", "تتبع بالكمية")}
        </span>
      </div>

      <CardContent className="p-5 space-y-5">
        {/* Quantities & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="qty" className="text-xs font-semibold">
              {t("Quantité en stock", "الكمية ف الستوك")} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="qty"
              type="number"
              min={0}
              dir="ltr"
              value={quantity}
              onChange={(e) =>
                onQuantityChange(Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              aria-invalid={Boolean(fieldErrors.quantity)}
              className={cn(
                "h-10 rounded-xl font-bold",
                fieldErrors.quantity && "border-red-500 focus-visible:ring-red-500"
              )}
            />
            {fieldErrors.quantity && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.quantity}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="threshold" className="text-xs font-semibold">
              {t("Seuil d'alerte stock bas", "حد التنبيه")} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="threshold"
              type="number"
              min={0}
              dir="ltr"
              value={alertThreshold}
              onChange={(e) =>
                onAlertThresholdChange(Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              aria-invalid={Boolean(fieldErrors.alertThreshold)}
              className={cn(
                "h-10 rounded-xl font-bold",
                fieldErrors.alertThreshold && "border-red-500 focus-visible:ring-red-500"
              )}
            />
            {fieldErrors.alertThreshold && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.alertThreshold}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs font-semibold flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {t("Emplacement", "مكان التخزين")}
            </Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder={t("Magasin Principal - Rayon PC-02", "المحل الكبير - رايون PC-02")}
              className="h-10 rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Tracking Mode & Availability */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              {t("Méthode de suivi d'inventaire", "طريقة تتبع الستوك")}
            </Label>
            <Select
              value={trackingMode}
              onValueChange={(val) => onTrackingModeChange(val as "quantity" | "serial")}
            >
              <SelectTrigger className="h-10 rounded-xl text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="serial">
                  {t("Suivi unitaire par N° de série / IMEI", "تتبع فردي بالرقم التسلسلي / IMEI")}
                </SelectItem>
                <SelectItem value="quantity">
                  {t("Suivi global par quantité", "تتبع بالعدد الإجمالي")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">{t("Disponibilité", "حالة التوفر")}</Label>
            <div className="flex items-center gap-1.5 h-10 p-1 rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onAvailabilityChange("in_stock")}
                className={cn(
                  "flex-1 h-full rounded-lg text-xs font-semibold transition-all",
                  availability === "in_stock"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                )}
              >
                {t("En stock", "متوفرة ف المحل")}
              </button>
              <button
                type="button"
                onClick={() => onAvailabilityChange("on_order")}
                className={cn(
                  "flex-1 h-full rounded-lg text-xs font-semibold transition-all",
                  availability === "on_order"
                    ? "bg-[#155DFC] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                )}
              >
                {t("Sur commande", "بالكوموند")}
              </button>
            </div>
          </div>
        </div>

        {/* Serial / IMEI Management (shown prominently when trackingMode === "serial") */}
        {trackingMode === "serial" ? (
          <div className="rounded-xl border border-blue-200/70 bg-blue-50/40 p-4 space-y-3 dark:border-blue-900/60 dark:bg-blue-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#155DFC]" />
                <Label htmlFor="serial-input" className="text-xs font-bold text-[#111B35] dark:text-white">
                  {t("Numéros de série / IMEI", "الأرقام التسلسلية / IMEI")}
                </Label>
                <span title={t("Ajoutez un ou plusieurs S/N ou IMEI séparés par des virgules", "زيد رقم ولا بزاف مفرقين بفاصلة")}>
                  <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#155DFC] bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                {serialList.length} / {quantity} {t("enregistré(s)", "مسجل")}
              </span>
            </div>

            <div className="flex gap-2">
              <Input
                id="serial-input"
                dir="ltr"
                value={serialDraft}
                onChange={(e) => setSerialDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSerial();
                  }
                }}
                placeholder={t(
                  "Saisir un N° de série ou IMEI (ou plusieurs séparés par virgule)...",
                  "كتب الرقم التسلسلي ولا IMEI (تقدر تزيد بزاف مفرقين بفاصلة)..."
                )}
                className="h-9 rounded-xl font-mono text-xs bg-white dark:bg-slate-900"
              />
              <Button
                type="button"
                onClick={handleAddSerial}
                size="sm"
                className="h-9 rounded-xl bg-[#155DFC] hover:bg-[#1249CC] text-white text-xs font-semibold px-3 gap-1 shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("Ajouter", "زيد")}
              </Button>
            </div>

            {serialList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {serialList.map((sn, idx) => (
                  <span
                    key={`${sn}-${idx}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-mono font-medium text-[#111B35] dark:text-slate-200"
                  >
                    {sn}
                    <button
                      type="button"
                      onClick={() => handleRemoveSerial(idx)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                      aria-label={t("Supprimer", "حذف")}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label htmlFor="serial-optional" className="text-xs font-semibold">
              {t("Référence de lot / N° série (optionnel)", "رقم السيري / الدفعة (اختياري)")}
            </Label>
            <Input
              id="serial-optional"
              dir="ltr"
              value={serialNumber}
              onChange={(e) => onSerialNumberChange(e.target.value)}
              placeholder={t("Optionnel pour les articles suivis par quantité", "اختياري للسلعة اللي كتحسب بالعدد")}
              className="h-10 rounded-xl font-mono text-xs"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
