import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Construction, ListChecks } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PlaceholderPageProps {
  title: string;
  description: string;
  moduleCode: string;
  icon?: React.ComponentType<{ className?: string }>;
  featuresPlanned?: string[];
}

export function PlaceholderPage({
  title,
  description,
  moduleCode,
  icon: Icon = Construction,
  featuresPlanned = [
    "Gestion et visualisation des données en temps réel",
    "Filtres de recherche avancés et exports comptables",
    "Synchronisation avec l'inventaire et la caisse POS",
    "Historique complet et traçabilité des opérations",
  ],
}: PlaceholderPageProps) {
  return (
    <PageContainer>
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#155DFC] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour au tableau de bord
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
              {title}
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              {description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#155DFC] border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900">
              <Clock className="h-3.5 w-3.5" />
              Module en préparation • Phase 2
            </span>
          </div>
        </div>
      </div>

      {/* Main Placeholder Card */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] overflow-hidden mt-6">
        <CardContent className="p-8 sm:p-12 flex flex-col items-center text-center max-w-2xl mx-auto space-y-6">
          <div className="relative">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#155DFC]/10 to-[#155DFC]/20 border border-blue-200/50 flex items-center justify-center text-[#155DFC] shadow-sm dark:border-blue-900">
              <Icon className="h-8 w-8" />
            </div>
            <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
              !
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-block text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md">
              Code Module : {moduleCode}
            </div>
            <h2 className="text-lg font-bold text-[#111B35] dark:text-white">
              Ce module est actuellement en cours de préparation
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed dark:text-slate-400">
              La fondation architecturale et la navigation sont en place. L&apos;intégration des flux métiers, formulaires de saisie et connecteurs de données sera implémentée lors de la Phase 2.
            </p>
          </div>

          {/* Planned Features */}
          <div className="w-full text-left bg-slate-50/70 dark:bg-slate-900/60 rounded-xl p-4 sm:p-5 border border-slate-100 dark:border-slate-800 space-y-3">
            <span className="text-xs font-semibold text-[#111B35] dark:text-white flex items-center gap-1.5">
              <ListChecks className="h-3.5 w-3.5 text-[#155DFC]" />
              Fonctionnalités prévues pour ce module :
            </span>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {featuresPlanned.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#155DFC] mt-1.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2">
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Retour au tableau de bord
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
