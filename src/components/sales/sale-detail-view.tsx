"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  Receipt,
  User,
  CreditCard,
  Banknote,
  Building,
  CheckCircle2,
  Boxes,
  ShieldCheck,
  Calendar,
  ShoppingCart,
  Phone,
  Mail,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePosStore } from "@/stores/pos-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import type { PaymentMethod } from "@/types/sales";

interface SaleDetailViewProps {
  saleId: string;
}

export function SaleDetailView({ saleId }: SaleDetailViewProps) {
  const sales = usePosStore((state) => state.sales);
  const sale = sales.find(
    (s) => s.id === saleId || s.receiptNumber === saleId
  );

  if (!sale) {
    return (
      <div className="py-16 text-center space-y-4">
        <Receipt className="h-12 w-12 mx-auto text-slate-300" />
        <h2 className="text-xl font-bold text-slate-800">Vente introuvable</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          La transaction <span className="font-mono font-bold">{saleId}</span> n&apos;existe pas ou a été réinitialisée.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/sales">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux ventes
          </Link>
        </Button>
      </div>
    );
  }

  const getPaymentBadge = (method: PaymentMethod, label: string) => {
    switch (method) {
      case "card":
        return (
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50/70 text-blue-700 text-xs gap-1 font-semibold"
          >
            <CreditCard className="h-3 w-3 text-blue-500" />
            {label}
          </Badge>
        );
      case "cash":
        return (
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50/70 text-emerald-700 text-xs gap-1 font-semibold"
          >
            <Banknote className="h-3 w-3 text-emerald-500" />
            {label}
          </Badge>
        );
      case "transfer":
        return (
          <Badge
            variant="outline"
            className="border-violet-200 bg-violet-50/70 text-violet-700 text-xs gap-1 font-semibold"
          >
            <Building className="h-3 w-3 text-violet-500" />
            {label}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {label}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Breadcrumb and Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/sales"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors mb-1 gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour aux ventes</span>
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono">
              {sale.receiptNumber}
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold gap-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Payé / Complété
            </Badge>
            <span className="text-xs font-mono text-slate-400">
              Réf: {sale.id}
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDateTime(sale.createdAt)}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5 text-slate-400" />
              {sale.store}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-2xs"
          >
            <Link href={`/sales/${sale.id}/receipt`}>
              <Printer className="h-3.5 w-3.5 text-emerald-600" />
              Imprimer le ticket
            </Link>
          </Button>

          <Button
            asChild
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Link href="/pos">
              <ShoppingCart className="h-3.5 w-3.5" />
              Nouvelle vente
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Items Table & Stock Traceability */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card: Items Table */}
          <Card className="border-slate-200 shadow-2xs overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span>Articles encaissés ({sale.totalQuantity})</span>
                <span className="text-xs font-medium text-slate-500">
                  TVA 20% incluse
                </span>
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/25 text-slate-500 font-semibold text-xs">
                    <th className="py-2.5 px-4">Article</th>
                    <th className="py-2.5 px-4 text-center">Qté</th>
                    <th className="py-2.5 px-4 text-right">Prix unit. (HT)</th>
                    <th className="py-2.5 px-4 text-right">Prix unit. (TTC)</th>
                    <th className="py-2.5 px-4 text-right">Remise</th>
                    <th className="py-2.5 px-4 text-right">Total TTC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sale.items.map((item, idx) => (
                    <tr key={`${item.productId}-${idx}`} className="hover:bg-slate-50/50">
                      {/* Product Name & Identifiers */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 leading-tight">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          SKU: {item.sku}
                        </div>
                        {item.serialNumber && (
                          <div className="mt-1">
                            <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-800">
                              <ShieldCheck className="h-2.5 w-2.5 text-amber-600" />
                              Série / IMEI: {item.serialNumber}
                            </span>
                          </div>
                        )}
                        {item.warranty && (
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            Garantie: {item.warranty}
                          </div>
                        )}
                      </td>

                      {/* Quantity */}
                      <td className="py-3 px-4 text-center font-bold font-mono text-slate-800">
                        {item.quantity}
                      </td>

                      {/* Unit Price HT */}
                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatCurrency(item.unitPriceHT)}
                      </td>

                      {/* Unit Price TTC */}
                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        {formatCurrency(item.unitPriceTTC)}
                      </td>

                      {/* Discount */}
                      <td className="py-3 px-4 text-right">
                        {item.discountAmount > 0 ? (
                          <span className="text-[11px] font-semibold text-rose-600 font-mono">
                            -{formatCurrency(item.discountAmount)}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>

                      {/* Total TTC */}
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        {formatCurrency(item.totalTTC)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Card: Stock Traceability */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Boxes className="h-4 w-4 text-blue-600" />
                <span>Traçabilité & Sortie de stock</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between text-xs">
                <div>
                  <p className="font-medium text-slate-800">
                    Déduction automatique de stock
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    Cette vente a généré un mouvement de type <span className="font-semibold text-slate-700">Vente caisse POS (SALE_POS)</span> déduisant {sale.totalQuantity} article(s) du grand livre de stock.
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="font-mono text-[11px] bg-slate-100 text-slate-700 border-slate-200"
                >
                  {sale.inventoryMovementId || sale.id}
                </Badge>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Consulter les mouvements dans le module Stock
                </span>
                <Button
                  variant="link"
                  asChild
                  className="text-xs text-blue-600 p-0 h-auto font-semibold"
                >
                  <Link href="/inventory">
                    Voir le journal des mouvements &rarr;
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (4 cols): Customer, Payment & Financial Summary */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: Customer Details */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                <span>Informations Client</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5 text-xs">
              <div className="font-bold text-slate-900 text-sm">
                {sale.customer.name}
              </div>
              {sale.customer.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-mono">{sale.customer.phone}</span>
                </div>
              )}
              {sale.customer.email && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sale.customer.email}</span>
                </div>
              )}
              {!sale.customer.phone && !sale.customer.email && (
                <p className="text-slate-400 italic">
                  Vente comptoir standard sans coordonnées renseignées.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Card: Payment Details */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                <span>Règlement & Encaissement</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Mode de règlement :</span>
                <div>
                  {getPaymentBadge(
                    sale.payment.method,
                    sale.payment.methodLabel
                  )}
                </div>
              </div>

              {sale.payment.method === "cash" && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Espèces reçues :</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {formatCurrency(sale.payment.cashReceived || sale.totalTTC)}
                    </span>
                  </div>
                  {sale.payment.changeGiven !== undefined && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Monnaie rendue :</span>
                      <span className="font-mono font-bold text-emerald-600">
                        {formatCurrency(sale.payment.changeGiven)}
                      </span>
                    </div>
                  )}
                </>
              )}

              {sale.payment.reference && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-500">Réf. transaction :</span>
                  <span className="font-mono font-semibold text-slate-700">
                    {sale.payment.reference}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">Opérateur caisse :</span>
                <span className="font-medium text-slate-700">
                  {sale.cashier}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Card: Financial Totals Breakdown */}
          <Card className="border-slate-200 shadow-2xs bg-slate-50/30">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Récapitulatif Financier (DH)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Sous-total Hors Taxes (HT) :</span>
                <span className="font-mono font-medium">
                  {formatCurrency(sale.subtotalHT)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>TVA magasin (20%) :</span>
                <span className="font-mono font-medium">
                  {formatCurrency(sale.totalVAT)}
                </span>
              </div>

              {sale.discountAmount > 0 && (
                <div className="flex items-center justify-between text-rose-600 font-semibold">
                  <span>Remise totale déduite :</span>
                  <span className="font-mono">
                    -{formatCurrency(sale.discountAmount)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  TOTAL ENCAISSÉ (TTC) :
                </span>
                <span className="text-lg font-extrabold text-blue-600 font-mono">
                  {formatCurrency(sale.totalTTC)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
