"use client";

import { useState } from "react";
import { History, Camera, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { RepairPhotoGallery } from "./repair-photo-gallery";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { useLocale } from "@/lib/i18n";

export function RepairPhotosTab({ repair }: { repair: RepairRecord }) {
  const { t } = useLocale();

  return (
    <TabsContent value="photos" className="space-y-4">
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <Camera className="h-4 w-4 text-blue-600" />
            <span>{t("Photos & Pièces jointes", "التصاور والأوراق")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4 text-xs">
          <RepairPhotoGallery repairId={repair.id} />

          <p className="text-[11px] text-slate-400 italic leading-relaxed">
            {t(
              "* Les photos sont compressées sur l'appareil puis stockées en privé. Les liens expirent au bout d'une heure.",
              "* التصاور كتتضغط ف التليفون ديالك ومن بعد كتتحفظ ف بلاصة خاصة. الروابط كيساليو من بعد ساعة."
            )}
          </p>
        </CardContent>
      </Card>
    </TabsContent>
  );
}

export function RepairTimelineTab({
  repair,
  onAddNote,
}: {
  repair: RepairRecord;
  onAddNote: (note: string) => void;
}) {
  const { t } = useLocale();
  const [newNote, setNewNote] = useState("");

  const handleSubmit = () => {
    if (!newNote.trim()) return;
    onAddNote(newNote.trim());
    setNewNote("");
  };

  return (
    <TabsContent value="timeline" className="space-y-4">
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <History className="h-4 w-4 text-blue-600" />
              <span>
                {t("Journal d'audit & Timeline", "كلشي اللي وقع ف هاد الدوسي")}
              </span>
            </CardTitle>
            <span className="text-xs text-slate-400">
              {repair.timeline.length} {t("événement(s)", "أحداث")}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
            <Input
              placeholder={t(
                "Ajouter une note technique ou un commentaire interne...",
                "كتب شي ملاحظة ليك ولا للريباراتور…"
              )}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="h-8 text-xs bg-white border-slate-200 flex-1"
            />
            <Button
              size="sm"
              onClick={handleSubmit}
              className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white gap-1"
            >
              <Send className="h-3 w-3" />
              {t("Ajouter", "زيد")}
            </Button>
          </div>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
            {repair.timeline.map((act) => (
              <div key={act.id} className="relative">
                <div className="absolute -left-6 top-1 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" />
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {act.actor}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatDateTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    {act.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
