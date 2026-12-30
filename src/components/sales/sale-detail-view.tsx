"use client";

import Link from "next/link";
import {
  ArrowRight,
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
import { formatCurrency } from "@/lib/formatters";
import { formatDateTimeAr, formatWarrantyAr } from "@/lib/stock-display";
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
        <h2 className="text-xl font-bold text-slate-800">ما لقيناش هاد البيعة</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          البيعة <span className="font-mono font-bold" dir="ltr">{saleId}</span>{" "}
          ما كايناش، ولا تمسحات ملي تعاود حمّل التطبيق.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/sales">
            <ArrowRight className="h-4 w-4 me-2" />
            رجع للبيعات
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
      {/* 1. العنوان والزرار */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/sales"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors mb-1 gap-1"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>رجع للبيعات</span>
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            <h1
              dir="ltr"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono"
            >
              {sale.receiptNumber}
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold gap-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              تخلّص وسالا
            </Badge>
            <span className="text-xs font-mono text-slate-400">
              الرقم: <span dir="ltr">{sale.id}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDateTimeAr(sale.createdAt)}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5 text-slate-400" />
              <span dir="auto">{sale.store}</span>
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
              طبع التشيكي
            </Link>
          </Button>

          <Button
            asChild
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Link href="/pos">
              <ShoppingCart className="h-3.5 w-3.5" />
              بيعة جديدة
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. جوج عمدان */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* العمود الكبير: السلعة والستوك */}
        <div className="xl:col-span-8 space-y-6">
          {/* جدول السلعة */}
          <Card className="border-slate-200 shadow-2xs overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span>
                  السلعة اللي تباعات (
                  <span className="tabular-nums">{sale.totalQuantity}</span>)
                </span>
                <span className="text-xs font-medium text-slate-500">
                  الأثمنة فيهم الضريبة TVA 20%
                </span>
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/25 text-slate-500 font-semibold text-xs">
                    <th className="py-2.5 px-4">السلعة</th>
                    <th className="py-2.5 px-4 text-center">الكمية</th>
                    <th className="py-2.5 px-4 text-end whitespace-nowrap">بلا ضريبة</th>
                    <th className="py-2.5 px-4 text-end whitespace-nowrap">ثمن الوحدة</th>
                    <th className="py-2.5 px-4 text-end">الريميز</th>
                    <th className="py-2.5 px-4 text-end">المجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sale.items.map((item, idx) => (
                    <tr key={`${item.productId}-${idx}`} className="hover:bg-slate-50/50">
                      {/* سمية السلعة والكود */}
                      <td className="py-3 px-4">
                        <div
                          dir="auto"
                          className="font-medium text-slate-900 leading-tight"
                        >
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          الكود: <span dir="ltr">{item.sku}</span>
                        </div>
                        {item.serialNumber && (
                          <div className="mt-1">
                            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-800">
                              <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-amber-600" />
                              IMEI
                              <span dir="ltr">{item.serialNumber}</span>
                            </span>
                          </div>
                        )}
                        {item.warranty && (
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            الݣارانتي: {formatWarrantyAr(item.warranty)}
                          </div>
                        )}
                      </td>

                      {/* الكمية */}
                      <td className="py-3 px-4 text-center font-bold font-mono tabular-nums text-slate-800">
                        {item.quantity}
                      </td>

                      {/* ثمن الوحدة بلا ضريبة */}
                      <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap text-slate-600">
                        {formatCurrency(item.unitPriceHT)}
                      </td>

                      {/* ثمن الوحدة كامل */}
                      <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap text-slate-700">
                        {formatCurrency(item.unitPriceTTC)}
                      </td>

                      {/* الريميز */}
                      <td className="py-3 px-4 text-end">
                        {item.discountAmount > 0 ? (
                          <span className="text-[11px] font-semibold text-rose-600 font-mono tabular-nums whitespace-nowrap">
                            -{formatCurrency(item.discountAmount)}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>

                      {/* المجموع */}
                      <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap font-bold text-slate-900 text-sm">
                        {formatCurrency(item.totalTTC)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* فين مشات من الستوك */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Boxes className="h-4 w-4 text-blue-600" />
                <span>فين مشات السلعة من الستوك</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between text-xs">
                <div>
                  <p className="font-medium text-slate-800">
                    الستوك تنقص بوحدو
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    هاد البيعة قيّدات حركة{" "}
                    <span className="font-semibold text-slate-700">
                      تباعت ف الكيس
                    </span>{" "}
                    وحيّدات{" "}
                    <span className="tabular-nums">{sale.totalQuantity}</span>{" "}
                    {sale.totalQuantity > 1 ? "حوايج" : "حاجة"} من الستوك. ما
                    خاصك دير والو بيدك.
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="font-mono text-[11px] bg-slate-100 text-slate-700 border-slate-200"
                >
                  <span dir="ltr">{sale.inventoryMovementId || sale.id}</span>
                </Badge>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  بغيتي تشوف كل الحركات؟ مشي لصفحة الستوك
                </span>
                <Button
                  variant="link"
                  asChild
                  className="text-xs text-blue-600 p-0 h-auto font-semibold"
                >
                  <Link href="/inventory">
                    شوف كلشي اللي وقع &larr;
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* العمود الصغير: الكليان، الخلاص والحساب */}
        <div className="xl:col-span-4 space-y-6">
          {/* الكليان */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                <span>معلومات الكليان</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5 text-xs">
              <div dir="auto" className="font-bold text-slate-900 text-sm">
                {sale.customer.name}
              </div>
              {sale.customer.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-mono" dir="ltr">{sale.customer.phone}</span>
                </div>
              )}
              {sale.customer.email && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span dir="ltr">{sale.customer.email}</span>
                </div>
              )}
              {!sale.customer.phone && !sale.customer.email && (
                <p className="text-slate-400 italic">
                  كليان عابر — ما سجّلناش ليه لا تيليفون لا إيميل.
                </p>
              )}
            </CardContent>
          </Card>

          {/* الخلاص */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                <span>الخلاص</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">كيفاش خلّص:</span>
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
                    <span className="text-slate-500">الكاش اللي عطانا:</span>
                    <span className="font-mono tabular-nums whitespace-nowrap font-semibold text-slate-800">
                      {formatCurrency(sale.payment.cashReceived || sale.totalTTC)}
                    </span>
                  </div>
                  {sale.payment.changeGiven !== undefined && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">الصرف اللي رديناه:</span>
                      <span className="font-mono tabular-nums whitespace-nowrap font-bold text-emerald-600">
                        {formatCurrency(sale.payment.changeGiven)}
                      </span>
                    </div>
                  )}
                </>
              )}

              {sale.payment.reference && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-500">رقم العملية:</span>
                  <span className="font-mono font-semibold text-slate-700" dir="ltr">
                    {sale.payment.reference}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">شكون باع:</span>
                <span className="font-medium text-slate-700" dir="auto">
                  {sale.cashier}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* الحساب */}
          <Card className="border-slate-200 shadow-2xs bg-slate-50/30">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                الحساب كامل (DH)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>المجموع بلا ضريبة:</span>
                <span className="font-mono tabular-nums whitespace-nowrap font-medium">
                  {formatCurrency(sale.subtotalHT)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>الضريبة TVA (20%):</span>
                <span className="font-mono tabular-nums whitespace-nowrap font-medium">
                  {formatCurrency(sale.totalVAT)}
                </span>
              </div>

              {sale.discountAmount > 0 && (
                <div className="flex items-center justify-between text-rose-600 font-semibold">
                  <span>الريميز اللي تنقص:</span>
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    -{formatCurrency(sale.discountAmount)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
                  اللي خدينا كامل:
                </span>
                <span className="text-lg font-extrabold text-blue-600 font-mono tabular-nums whitespace-nowrap">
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
