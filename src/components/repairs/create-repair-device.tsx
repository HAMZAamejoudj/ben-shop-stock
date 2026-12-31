"use client";

import { Laptop, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { DEVICE_TYPE_LABELS, type DeviceType } from "@/types/repairs";
import { getDeviceTypeLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";

interface DeviceSectionProps {
  deviceType: DeviceType;
  setDeviceType: (v: DeviceType) => void;
  deviceBrand: string;
  setDeviceBrand: (v: string) => void;
  deviceModel: string;
  setDeviceModel: (v: string) => void;
  deviceSerialNumber: string;
  setDeviceSerialNumber: (v: string) => void;
  deviceImei: string;
  setDeviceImei: (v: string) => void;
  deviceColor: string;
  setDeviceColor: (v: string) => void;
  deviceWarranty: boolean;
  setDeviceWarranty: (v: boolean) => void;
  originalSaleReference: string;
  setOriginalSaleReference: (v: string) => void;
  processor: string;
  setProcessor: (v: string) => void;
  ram: string;
  setRam: (v: string) => void;
  storage: string;
  setStorage: (v: string) => void;
  capacity: string;
  setCapacity: (v: string) => void;
}

export function DeviceSection({
  deviceType,
  setDeviceType,
  deviceBrand,
  setDeviceBrand,
  deviceModel,
  setDeviceModel,
  deviceSerialNumber,
  setDeviceSerialNumber,
  deviceImei,
  setDeviceImei,
  deviceColor,
  setDeviceColor,
  deviceWarranty,
  setDeviceWarranty,
  originalSaleReference,
  setOriginalSaleReference,
  processor,
  setProcessor,
  ram,
  setRam,
  storage,
  setStorage,
  capacity,
  setCapacity,
}: DeviceSectionProps) {
  const { t, locale } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Laptop className="h-4 w-4 text-blue-600" />
            <span>{t("Section B — Appareil déposé", "القسم B — الجهاز")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 2 sur 7", "2 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            {t(
              <>
                <strong>Règle métier :</strong> Cet appareil appartient au client. Il est enregistré dans un dossier SAV distinct et n&apos;affecte pas le stock de vente.
              </>,
              <>
                <strong>قاعدة ديال المحل:</strong> هاد الجهاز ديال الكليان. كيتسجّل ف دوسي ديال الريباراسيون، وما كيدخلش للستوك ديال السلعة اللي كتباع.
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Type d'appareil", "نوع الجهاز")} <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={deviceType}
              onValueChange={(val) => setDeviceType(val as DeviceType)}
            >
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue placeholder={t("Type d'appareil", "نوع الجهاز")} />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(DEVICE_TYPE_LABELS) as DeviceType[]).map((k) => (
                  <SelectItem key={k} value={k} className="text-xs">
                    {getDeviceTypeLabel(k, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Marque", "الماركة")} <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder={t(
                "Ex: HP, Apple, Lenovo, Samsung...",
                "مثلا: HP، Apple، Lenovo، Samsung…"
              )}
              value={deviceBrand}
              onChange={(e) => setDeviceBrand(e.target.value)}
              className="h-9 text-xs border-slate-200"
              required
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Modèle exact", "الموديل بالضبط")} <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder={t(
                "Ex: EliteBook 840 G7, iPhone 14 Pro...",
                "مثلا: EliteBook 840 G7، iPhone 14 Pro…"
              )}
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              className="h-9 text-xs border-slate-200"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("N° de série (S/N) :", "رقم السيري (S/N):")}
            </Label>
            <Input
              placeholder={t("Ex: 5CG01234XYZ", "مثلا: 5CG01234XYZ")}
              value={deviceSerialNumber}
              onChange={(e) => setDeviceSerialNumber(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("IMEI (pour téléphones) :", "رقم IMEI (ديال التيليفون):")}
            </Label>
            <Input
              placeholder="Ex: 357894123456789"
              value={deviceImei}
              onChange={(e) => setDeviceImei(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Couleur :", "اللون:")}
            </Label>
            <Input
              placeholder={t("Ex: Gris sidéral, Noir, Bleu...", "مثلا: رمادي، كحل، زرق…")}
              value={deviceColor}
              onChange={(e) => setDeviceColor(e.target.value)}
              className="h-9 text-xs border-slate-200"
            />
          </div>
        </div>

        {(deviceType === "laptop" || deviceType === "desktop" || deviceType === "gaming_pc") && (
          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-200 space-y-2">
            <span className="font-semibold text-xs text-slate-800 block">
              {t("Spécifications PC (optionnel) :", "معلومات البيسي:")}
            </span>
            <div className="grid grid-cols-3 gap-3">
              <Input
                placeholder={t("Processeur", "البروسيسور")}
                value={processor}
                onChange={(e) => setProcessor(e.target.value)}
                className="h-8 text-xs bg-white"
              />
              <Input
                placeholder={t("RAM (16 Go)", "الرام (16 Go)")}
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                className="h-8 text-xs bg-white"
              />
              <Input
                placeholder={t("Stockage (512 Go)", "الديسك (512 Go)")}
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="h-8 text-xs bg-white"
              />
            </div>
          </div>
        )}

        {deviceType === "smartphone" && (
          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-200 space-y-2">
            <span className="font-semibold text-xs text-slate-800 block">
              {t("Détails Smartphone :", "معلومات التيليفون:")}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder={t("Capacité (128 Go)", "السعة (128 Go)")}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="h-8 text-xs bg-white"
              />
              <Input
                placeholder={t(
                  "Réf. facture / ticket d'achat (si acheté chez vous)",
                  "رقم التشيكي ولا الفاتورة (إلا شراه من عندك)"
                )}
                value={originalSaleReference}
                onChange={(e) => setOriginalSaleReference(e.target.value)}
                className="h-8 text-xs bg-white"
              />
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2 pt-1">
          <Checkbox
            id="dev-warranty"
            checked={deviceWarranty}
            onCheckedChange={(c) => setDeviceWarranty(Boolean(c))}
          />
          <Label
            htmlFor="dev-warranty"
            className="text-xs font-medium text-slate-700 cursor-pointer"
          >
            {t(
              "Appareil sous garantie (constructeur ou magasin)",
              "مازال ف الݣارانتي (ديال المصنع ولا ديال المحل)"
            )}
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}
