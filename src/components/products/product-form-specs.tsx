"use client";

import * as React from "react";
import { Cpu } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n";
import type { ProductType, ItemCondition } from "@/types/product";

interface ProductFormSpecsProps {
  productType: ProductType;
  onProductTypeChange: (val: ProductType) => void;
  processor: string;
  onProcessorChange: (val: string) => void;
  ram: string;
  onRamChange: (val: string) => void;
  storage: string;
  onStorageChange: (val: string) => void;
  gpu: string;
  onGpuChange: (val: string) => void;
  screenSize: string;
  onScreenSizeChange: (val: string) => void;
  resolution: string;
  onResolutionChange: (val: string) => void;
  os: string;
  onOsChange: (val: string) => void;
  condition: ItemCondition;
  onConditionChange: (val: ItemCondition) => void;
  color: string;
  onColorChange: (val: string) => void;
  batteryHealth: number;
  onBatteryHealthChange: (val: number) => void;
  compatibility: string;
  onCompatibilityChange: (val: string) => void;
  connectivity: string;
  onConnectivityChange: (val: string) => void;
}

export function ProductFormSpecs({
  productType,
  onProductTypeChange,
  processor,
  onProcessorChange,
  ram,
  onRamChange,
  storage,
  onStorageChange,
  gpu,
  onGpuChange,
  screenSize,
  onScreenSizeChange,
  resolution,
  onResolutionChange,
  os,
  onOsChange,
  condition,
  onConditionChange,
  color,
  onColorChange,
  batteryHealth,
  onBatteryHealthChange,
  compatibility,
  onCompatibilityChange,
  connectivity,
  onConnectivityChange,
}: ProductFormSpecsProps) {
  const { t } = useLocale();

  const typeLabels: Record<ProductType, string> = {
    laptop: t("PC Portable", "بيسي بورطابل"),
    desktop: t("PC Bureau", "بيسي بيرو"),
    smartphone: t("Smartphone", "تيليفون"),
    tablet: t("Tablette", "طابليط"),
    console: t("Console", "كونسول"),
    accessory: t("Accessoire", "أكسيسوار"),
    component: t("Composant PC", "قطعة بيسي"),
    scooter: t("Trottinette", "تروتينيت"),
    other: t("Autre", "حاجة أخرى"),
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-950/60 dark:text-indigo-400">
            <Cpu className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Spécifications techniques", "المواصفات التقنية")}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">
            {t("Catégorie :", "على حساب النوع :")}
          </span>
          <Select
            value={productType}
            onValueChange={(val) => onProductTypeChange(val as ProductType)}
          >
            <SelectTrigger className="h-8 w-36 rounded-lg text-xs font-semibold bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(typeLabels) as ProductType[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {typeLabels[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <CardContent className="p-5">
        {/* Laptop or Desktop fields */}
        {(productType === "laptop" || productType === "desktop") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Processeur (CPU)", "البروسيسور (CPU)")}</Label>
              <Input
                value={processor}
                onChange={(e) => onProcessorChange(e.target.value)}
                placeholder="Intel Core i7-9750H, AMD Ryzen 7..."
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Mémoire vive (RAM)", "الرام (RAM)")}</Label>
              <Input
                value={ram}
                onChange={(e) => onRamChange(e.target.value)}
                placeholder="16 Go DDR4 3200 MHz"
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Stockage", "التخزين (SSD / HDD)")}</Label>
              <Input
                value={storage}
                onChange={(e) => onStorageChange(e.target.value)}
                placeholder="512 Go SSD NVMe M.2"
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Carte Graphique (GPU)", "الكارط غرافيك (GPU)")}</Label>
              <Input
                value={gpu}
                onChange={(e) => onGpuChange(e.target.value)}
                placeholder="NVIDIA GeForce GTX 1660 Ti (6 Go)"
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Taille d'écran", "قياس الشاشة")}</Label>
              <Input
                value={screenSize}
                onChange={(e) => onScreenSizeChange(e.target.value)}
                placeholder='15.6" - 144 Hz'
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Résolution d'affichage", "دقة الشاشة")}</Label>
              <Input
                value={resolution}
                onChange={(e) => onResolutionChange(e.target.value)}
                placeholder="1920 × 1080 (Full HD)"
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Système d'exploitation (OS)", "النظام (OS)")}</Label>
              <Input
                value={os}
                onChange={(e) => onOsChange(e.target.value)}
                placeholder="Windows 11 Pro, macOS, Linux..."
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État du produit", "حالة السلعة")}</Label>
              <Select
                value={condition}
                onValueChange={(val) => onConditionChange(val as ItemCondition)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Neuf">
                    {t("Neuf sous emballage", "جديدة ف الكارطونة")}
                  </SelectItem>
                  <SelectItem value="Reconditionné">
                    {t("Reconditionné certifié", "مصلحة ومجربة")}
                  </SelectItem>
                  <SelectItem value="Occasion">
                    {t("Occasion Grade A", "مستعملة — حالة مزيانة")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Smartphone or Tablet fields */}
        {(productType === "smartphone" || productType === "tablet") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Capacité de stockage", "سعة التخزين")}</Label>
              <Input
                value={storage}
                onChange={(e) => onStorageChange(e.target.value)}
                placeholder="128 Go, 256 Go, 512 Go..."
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Couleur", "اللون")}</Label>
              <Input
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                placeholder={t("Noir Sidéral, Titane Naturel, Bleu...", "كحل، أبيض، زرق...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Santé de la batterie (%)", "صحة البطارية (%)")}</Label>
              <Input
                type="number"
                dir="ltr"
                min={50}
                max={100}
                value={batteryHealth}
                onChange={(e) =>
                  onBatteryHealthChange(Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 100)))
                }
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État du produit", "حالة السلعة")}</Label>
              <Select
                value={condition}
                onValueChange={(val) => onConditionChange(val as ItemCondition)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Neuf">{t("Neuf sous blister", "جديدة مسدودة")}</SelectItem>
                  <SelectItem value="Reconditionné">{t("Reconditionné", "مصلحة ومجربة")}</SelectItem>
                  <SelectItem value="Occasion">{t("Occasion", "مستعملة")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Console fields */}
        {productType === "console" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Stockage", "سعة التخزين")}</Label>
              <Input
                value={storage}
                onChange={(e) => onStorageChange(e.target.value)}
                placeholder="825 Go SSD, 1 To..."
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Couleur / Édition", "اللون / النسخة")}</Label>
              <Input
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                placeholder={t("Blanc, Noir, Édition Slim...", "أبيض، كحل، Slim...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Connectivité", "التوصيل")}</Label>
              <Input
                value={connectivity}
                onChange={(e) => onConnectivityChange(e.target.value)}
                placeholder="HDMI 2.1, Wi-Fi 6, USB-C..."
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État", "الحالة")}</Label>
              <Select
                value={condition}
                onValueChange={(val) => onConditionChange(val as ItemCondition)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Neuf">{t("Neuf", "جديدة")}</SelectItem>
                  <SelectItem value="Reconditionné">{t("Reconditionné", "مصلحة")}</SelectItem>
                  <SelectItem value="Occasion">{t("Occasion", "مستعملة")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Accessory fields */}
        {productType === "accessory" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Compatibilité", "التوافق")}</Label>
              <Input
                value={compatibility}
                onChange={(e) => onCompatibilityChange(e.target.value)}
                placeholder="PC, Mac, iPhone, Android, PS5..."
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Connectivité", "نوع التوصيل")}</Label>
              <Input
                value={connectivity}
                onChange={(e) => onConnectivityChange(e.target.value)}
                placeholder={t("Bluetooth 5.3, USB-C, Jack 3.5mm...", "Bluetooth، USB-C، Jack...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Couleur", "اللون")}</Label>
              <Input
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                placeholder={t("Noir, Blanc...", "كحل، أبيض...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>
          </div>
        )}

        {/* Component fields */}
        {productType === "component" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Spécification clé", "تفاصيل القطعة")}</Label>
              <Input
                value={gpu || ram || processor}
                onChange={(e) => onGpuChange(e.target.value)}
                placeholder={t("Fréquence, Socket, Wattage...", "الفريكونس، السوكي، الواط...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Compatibilité", "التوافق")}</Label>
              <Input
                value={compatibility}
                onChange={(e) => onCompatibilityChange(e.target.value)}
                placeholder="AM5, LGA 1700, DDR5, PCIe 4.0..."
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État", "الحالة")}</Label>
              <Select
                value={condition}
                onValueChange={(val) => onConditionChange(val as ItemCondition)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Neuf">{t("Neuf", "جديدة")}</SelectItem>
                  <SelectItem value="Occasion">{t("Occasion testée", "مستعملة ومجربة")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Scooter or Other */}
        {(productType === "scooter" || productType === "other") && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Spécifications complémentaires", "مواصفات إضافية")}</Label>
              <Input
                value={compatibility}
                onChange={(e) => onCompatibilityChange(e.target.value)}
                placeholder={t(
                  "Moteur, autonomie, voltage, dimensions...",
                  "الموطور، لوطونومي، الڤولطاج، القياسات..."
                )}
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Couleur", "اللون")}</Label>
              <Input
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                placeholder={t("Noir, Gris...", "كحل، رمادي...")}
                className="h-10 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État", "الحالة")}</Label>
              <Select
                value={condition}
                onValueChange={(val) => onConditionChange(val as ItemCondition)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Neuf">{t("Neuf", "جديدة")}</SelectItem>
                  <SelectItem value="Reconditionné">{t("Reconditionné", "مصلحة")}</SelectItem>
                  <SelectItem value="Occasion">{t("Occasion", "مستعملة")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
