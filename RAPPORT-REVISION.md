# راپور المراجعة الكاملة — Ben Shop Stock (Ben Alla Info)

تاريخ: 29 دجنبر 2026 · حالة الكود: commit `bb68d7d` · 27,990 سطر TypeScript/TSX

---

## 0. الخلاصة ف 60 ثانية

المشروع **واجهة (Front-end) مزيانة بزاف ومتقنة**، ولكن **ماشي تطبيق خدام**. كلشي ف الذاكرة:
كتحيّد صفحة (F5) → كلشي كيرجع للبداية. ما كاينش قاعدة بيانات، ما كاينش API، ما كاينش تسجيل دخول.

- **~70%** ديال الـ UI ديال 3 موديلات أساسية (Stock / POS / Réparations) واجد ومتقن.
- **0%** ديال الـ Backend: `src/app/api` ما كاينش أصلاً، لا Supabase لا PostgreSQL لا SQLite.
- **7 صفحات فارغين** (placeholder): Clients, Fournisseurs, Achats, Catégories, Marques, Rapports, Paramètres.
- **~19 مشكل لوجيك** محقق، منهم 6 خطيرين (كيضيعو الفلوس ولا الستوك).

**الحكم:** هادشي maquette/prototype عالية الجودة. باش يولي خدام ف المحل خاصو مرحلة backend كاملة + إصلاح اللوجيك.

---

## 1. شنو كاين ديجا (الحوايج اللي مقادة)

### ✅ المنتوجات (Produits)
| الحاجة | الحالة | فين |
|---|---|---|
| Catalogue كامل (نوع، ماركة، SKU، code-barres، prix achat/vente، TVA، garantie، fournisseur) | ✅ | `src/types/product.ts` |
| Specs تقنية حسب النوع (processeur، RAM، batterie health، compatibilité ديال ليزيات...) | ✅ | `src/types/product.ts:31` |
| إضافة / تعديل / نسخ / حذف | ✅ (ف الذاكرة) | `src/stores/products-store.ts` |
| صور متعددة + اختيار الصورة الرئيسية | ⚠️ preview فقط | `src/components/products/product-form.tsx:211` |
| Description + description قصيرة | ✅ | — |
| طباعة étiquettes بالـ code-barres الحقيقي (JsBarcode) | ✅ | `src/components/products/barcode-print-modal.tsx` |
| `trackingMode: "quantity" \| "serial"` — تمييز بين ليزيات (كمية) والتليفونات (IMEI) | ✅ **ممتاز** | `src/types/product.ts` |

### ✅ الستوك (Stock)
| الحاجة | الحالة |
|---|---|
| Journal ديال كل الحركات (10 أنواع: réception, vente POS, pièce réparation, dommage, ajustement...) | ✅ `src/types/inventory.ts:1` |
| Réception fournisseur بعدة أسطر + IMEI | ✅ `src/app/(dashboard)/inventory/receipts/new/page.tsx` (751 سطر) |
| Sortie manuelle بالسبب (dommage, perte, usage interne...) | ✅ |
| Ajustement ديال الستوك | ✅ |
| Inventaire physique (session comptage + validation + تطبيق الفوارق) | ✅ `src/app/(dashboard)/inventory/counts/page.tsx` (635 سطر) |
| Alertes stock bas (حية من الستور) | ✅ `inventory/alerts` |
| Scanner بالـ code-barres (نمط USB/clavier) | ✅ `stock-barcode-scanner.tsx` |
| منع الستوك السالب | ✅ `inventory-store.ts:recordMovement` |
| منع IMEI مكرر عند الـ réception | ✅ **تفصيل مزيان** |

### ✅ الكيس (POS)
| الحاجة | الحالة |
|---|---|
| Grille ديال المنتوجات + بحث + فلترة بالـ catégorie | ✅ |
| إضافة بالـ code-barres | ✅ |
| Panier مع remise بالسطر + remise globale (% ولا مبلغ) | ✅ |
| حساب HT / TVA / TTC | ✅ `src/lib/pricing.ts` |
| 3 طرق دفع (Espèces / Carte CMI / Virement) + حساب الصرف (monnaie) | ✅ |
| خصم الستوك أوتوماتيكياً عند الـ checkout + تسجيل mouvement | ✅ |
| تحويل IMEI ل `sold` | ✅ |
| Ticket thermique للطباعة | ✅ `thermal-receipt.tsx` |
| Liste ديال المبيعات + KPIs حية | ✅ |

### ✅ الرياباراسيون (Réparations) — **أقوى موديل ف المشروع**
| الحاجة | الحالة |
|---|---|
| 8 statuts + مصفوفة transitions مشروعة | ✅ `src/types/repairs.ts:88` |
| État de l'appareil عند الدخول (شاشة، شاسي، بوتونات، باطري، شارج، دمّاج ظاهر) | ✅ |
| Accessoires مودعين (شارجور، ساكوش، كابل) | ✅ |
| Checklist حسب نوع الجهاز | ✅ |
| Devis بعدة révisions + validation client | ✅ |
| Pièces détachées مربوطين بالستوك (planned → consumed = sortie stock) | ✅ |
| Paiements (acompte / partiel / final) + reste dû | ✅ |
| Timeline كامل (شكون دار شنو وإمتا) | ✅ |
| Kanban board | ✅ `repairs/board` |
| Bon de dépôt للطباعة | ✅ `repair-receipt.tsx` |
| إشعار الكليان ب WhatsApp (رابط wa.me) | ✅ `notify-customer-dialog.tsx:78` |
| تسليم الجهاز + تحصيل الباقي | ✅ `deliver-repair-dialog.tsx` |

---

## 2. المشاكل الخطيرة (BLOCKERS) — خاص يتحلو قبل أي حاجة أخرى

### 🔴 B1. ما كاينش قاعدة بيانات — كلشي كيتمسح عند كل refresh
كل الداتا جاية من `src/data/mock/*.ts` وكتعيش ف Zustand **بلا `persist`**.
```
grep -rn "persist|localStorage" src/  →  غير sidebar_collapsed
```
يعني: مول المحل يبيع 20 تليفون، يحيّد الصفحة... كلشي مشى. **هادي ماشي bug، هادي غياب كامل ديال الـ backend.**
`src/app/api/` **ما كاينش أصلاً**. الكود ذاتو كيقول "Supabase/PostgreSQL ف Phase 2" (`import-products-modal.tsx:117`).

### 🔴 B2. ما كاينش Authentification ولا مستخدمين
- `APP_CONFIG.currentUser` مكتوب بيدّ: `"Yassine B."` (`src/lib/constants.ts:31`)
- كل المسجّل ف الـ mouvements والـ timeline هو `"Yassine B."` hardcodé → **الـ traçabilité ما عندها قيمة**
- Logout = placeholder "Phase 2" (`user-nav.tsx:95`)
- ما كاينش `middleware.ts`، ما كاينش rôles (patron / vendeur / technicien)
- **أي واحد كيفتح الرابط كيقدر يمسح الستوك كامل**

### 🔴 B3. ترقيم الفواتير عشوائي — غير قانوني ف المغرب
```ts
// src/stores/pos-store.ts
const saleId = `VTE-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
const receiptNumber = `TCK-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
```
مشكلين ف نفس السطرين:
1. **رقمين مختلفين عشوائيين** للبيعة الوحدة → الـ ticket ما عندو علاقة بالـ vente.
2. عشوائي = **كيقدر يتكرر** (collision) + ماشي **séquentiel** → الإدارة الضريبية المغربية كتطلب ترقيم متسلسل بلا انقطاع.

### 🔴 B4. الـ Checkout ماشي atomique (رغم التعليق ف الكود)
`pos-store.ts` كيقول `// 3. Atomically Record Stock Movements` ولكن:
```ts
for (const item of cart) {
  const movResult = inventoryStore.recordMovement({...});
  if (!movResult.success) {
    set({ isProcessingSale: false });
    return { success: false, ... };   // ← ما كاينش rollback!
  }
  if (item.selectedSerial) inventoryStore.updateSerialStatus(item.selectedSerial, "sold");
}
```
إلا طاح السطر رقم 3، السطور 1 و 2 **ديجا تخصم ليهم الستوك و IMEI ولّى `sold`** — والبيعة ما تسجلاتش.
النتيجة: **ستوك ناقص + ما كاين لا ticket لا فلوس**.

### 🔴 B5. القطع (pièces) ديال الرياباراسيون ما كتدخلش ف الفاتورة
`addPart()` كيزيد القطعة للدوسي وكيخصمها من الستوك (عند `consumePart`)، ولكن **عمرو ما كيعدّل `currentQuote`**.
الفاتورة ديال الكليان كتجي غير من `currentQuote.estimatedParts` اللي مول المحل كتبها بيدّو ف البداية.
يعني: ركّبتي شاشة ب 800 DH، الكليان كيخلّص على حساب التقدير القديم. **خسارة فلوس مباشرة.**
(`src/stores/repairs-store.ts:addPart` + `repair-detail-view.tsx:836`)

### 🔴 B6. الـ code-barres ديال التيكي ديال الرياباراسيون **مزيّف**
هادي بالضبط الحاجة اللي قلتي عليها (يسكان الكود بار ديال التيكي باش يلقا التليفون).
```tsx
{/* Barcode simulation */}
{[2, 4, 1, 3, 2, 4, ...].map((w, idx) => (
  <div style={{ width: `${w}px`, height: "28px" }} className="bg-black" />
))}
```
`src/components/repairs/repair-receipt.tsx:296` — هادو غير `<div>` سودة، **ماشي code-barres حقيقي**.
وزيادة على هادشي: **ما كاينش حتى شي مكان فين تسكان رقم التيكي** —
الـ `command-menu.tsx` كيدير غير التنقل بين الصفحات، ما كيقلّبش على dossiers.
المكتبة `jsbarcode` ديجا مثبتة ومستعملة ف étiquettes المنتوجات → الحل سهل، غير ماتدارش.

---

## 3. مشاكل اللوجيك (Bugs محققة)

| # | المشكل | الملف | الخطورة |
|---|---|---|---|
| L1 | **الكليان ما كيتصيفطش بعد البيعة** — `clearCart()` و الـ checkout ما كيديرو `setSelectedCustomer(null)`. البيعة الجاية ديال "client comptoir" كتتنسب لنفس الكليان القديم | `pos-store.ts` | 🟠 عالية |
| L2 | **مستحيل تبيع 2 ديال نفس التليفون ف تيكي واحد** — إلا كان `trackingMode: "serial"` و المنتوج ديجا ف الپانيي، `addToCart` كيرجع error بدل ما يزيد سطر جديد ب IMEI آخر | `pos-store.ts:addToCart` | 🟠 عالية |
| L3 | **TVA غالطة إلا خلطيتي النسب** — `calculateCartTotals` كيحسب `avgVatRate` (معدل مرجّح) وكيطبقو على المجموع. ف المغرب 20% و 10% و 7% كاينين → HT و TVA ف الفاتورة غالطين | `src/lib/pricing.ts:118` | 🟠 عالية |
| L4 | **ما كاينش Remboursement / Retour** — `Sale.status` فيه `"refunded"` و `"cancelled"` ولكن **ما كاينش حتى action** كتديرهم. كليان جا يرجّع سلعة → ما كاين والو | `pos-store.ts` | 🔴 حرجة |
| L5 | **ما كاينش Session de caisse** — لا fond de caisse، لا ouverture/fermeture، لا ticket Z، لا مقارنة بين الفلوس ف الصندوق والمسجّل | — | 🔴 حرجة |
| L6 | **Inventaire physique كيمسح المبيعات اللي وقعو خلال العد** — `approveAndApplyCountSession` كيدير `newQuantity = item.countedQuantity` ديريكت. إلا بعتي تليفون وأنت كتعد، الـ validation كتمسح ديك البيعة من الستوك بلا تحذير | `inventory-store.ts` | 🟠 عالية |
| L7 | **`getNextRepairNumber` مبني على `max` ديال الليستة ف الذاكرة** — مع backend ولا 2 ديال المستخدمين = أرقام مكررة | `repairs-store.ts:155` | 🟡 متوسطة |
| L8 | **الصور ما كتتسجلش** — `URL.createObjectURL(file)` غير preview ف الناڤيڤاتور. صور المنتوجات وصور الأجهزة عند الدخول **كلها كتضيع** | `product-form.tsx:211`, `types/repairs.ts:DeviceCondition.photos` | 🟠 عالية |
| L9 | **Import CSV = ديكور** — الـ bouton `disabled` والكود كيعترف "Disponible en Phase 3". كتقدر غير تحمّل الـ modèle | `import-products-modal.tsx:134` | 🟡 متوسطة |
| L10 | **التسليم بلا خلاص مسموح بلا أي تتبع** — تقدر تسلّم الجهاز و `payRemainingNow = false`. الدين كيبقى ف `remainingBalance` ولكن **ما كاينش شي صفحة ديال الـ créances / من بقا خاصو يخلّص** | `deliver-repair-dialog.tsx:57` | 🟠 عالية |
| L11 | **`recordPayment` كيحدد السقف ب `remainingBalance`** — إلا دار révision ديال devis وهبط التوتال تحت المخلّص، `remainingBalance → 0` و **الزيادة (trop-perçu) ما كتتسجل ف حتى بلاصة** | `repairs-store.ts:717` | 🟡 متوسطة |
| L12 | **Dashboard بالداتا الميتة** — 5 من 8 composants كيقراو من `DASHBOARD_DATASET` ثابت: `sales-chart`, `category-distribution`, `recent-sales`, `low-stock-alerts`, ونص `dashboard-stats`. يعني تبيع ب 10,000 DH والـ dashboard كيبقى يورّي نفس الأرقام | `src/components/dashboard/*` | 🟠 عالية |
| L13 | **حذف منتوج = hard delete** بلا أي فحص إلا كان عندو تاريخ مبيعات / mouvements. الروابط ف الـ historique كتولي مكسورة (404) | `products-store.ts:deleteProduct` | 🟡 متوسطة |
| L14 | **`resetPos` / `resetInventory` / `resetToDefault` مكشوفين** — ف الإنتاج هادو = زر "مسح كلشي" | كل الـ stores | 🟡 متوسطة |
| L15 | **`changeStatus` → `ready` بلا شروط** — تقدر تدير الدوسي "Prêt" والـ checklist خاوي والقطع ما تركّباتش | `repairs-store.ts:321` | 🟢 منخفضة |
| L16 | **ما كاينش ربط بين POS و Réparations** — جا شي واحد خلّص ريباراسيون + شرا كابل → خاصك 2 ديال العمليات منفصلين. و `CartItem` ما كيقبلش سطر "service" | `pos-store.ts` | 🟠 عالية |
| L17 | **`roundCurrency` كيتطبق بعد الضرب ماشي قبل** ف بعض البلايص → فوارق ديال سنتيمات كيتراكمو ف التيكيات الكبار | `src/lib/pricing.ts` | 🟢 منخفضة |
| L18 | **ما كاينش Multi-magasins رغم `store-selector`** — الـ composant كيورّي "Phase 2"، و `location` ف المنتوج هو غير string حر | `shared/store-selector.tsx:62` | 🟢 منخفضة |
| L19 | **Scanner بالكاميرا ما كاينش** — الـ scanner موجود غير بنمط "clavier/USB". بالتليفون ما تقدرش تسكان | `stock-barcode-scanner.tsx` | 🟡 متوسطة |

---

## 4. شنو ناقص بالكامل (Modules فارغين)

هاد الصفحات كلهم `<PlaceholderPage />` — 23 سطر وصافي:

| الصفحة | شنو كيخصها تكون | لعلاش ضرورية ليك |
|---|---|---|
| `/customers` | فيشي كليان + تاريخ المشتريات + تاريخ الرياباراسيونات + **الكريدي / الدين** | ف المغرب كتبيع بالكريدي — بلا هادي ما تعرفش شكون خاصو يخلّصك |
| `/suppliers` | الفورنيسور + ما خاصك تخلّص ليه + تاريخ المشتريات | نفس الشي بالمقلوب |
| `/purchases` | Bon de commande → Bon de réception → Facture fournisseur | دابا الـ réception كتدار بلا أي commande ورا |
| `/categories` | CRUD ديال الفاميات والصنافي | دابا الكاتيڤوري غير `string` حر = أخطاء كتابة |
| `/brands` | CRUD ديال الماركات | نفس المشكل |
| `/reports` | **الأهم**: Journal des ventes، Ticket Z اليومي، Marge لكل منتوج، Valorisation du stock، Déclaration TVA | بلا هادي ما تعرفش واش رابح ولا خاسر |
| `/settings` | معلومات المحل، نسب TVA، نموذج التيكي، الطابعة، المستخدمون، Sauvegarde | كلشي دابا hardcodé ف `constants.ts` |

---

## 5. حوايج خاصهم يكونو وما تّفكروش أصلاً

حوايج مرتبطة بالضبط بالكونسيبت اللي شرحتي:

1. **🔁 Reprise / Trade-in (شري التليفونات المستعملة)**
   مول محل التليفونات كيشري تليفونات معمولين ويبيعهم. دابا الـ `ItemCondition` فيه `"Occasion"` و `"Reconditionné"` ولكن **ما كاينش flux ديال الشري من الكليان** (كيدخل كـ entrée stock بثمن شري + معلومات البائع).

2. **🛡️ تتبع الضمان (Garantie) ديال اللي بعتي**
   `Product.warranty` موجود كـ string ("12 mois") وكيتطبع ف التيكي.
   ولكن: جا شي واحد ب تليفون شراه من عندك قبل 3 شهور خاسر → **ما كاينش طريقة تعرف واش مازال ف الضمان**.
   خاص: ربط IMEI → البيعة → تاريخ البيع → حساب أوتوماتيكي ديال الضمان، و عند فتح دوسي ريباراسيون يبان تحذير "هاد الجهاز ف الضمان".
   (`RepairRecord.device.originalSaleReference` موجود ف الـ type ولكن **عمرو ما كيتعمر**)

3. **🔍 البحث على ليزيات بالتوافق (Compatibilité)**
   `TechnicalSpecs.compatibility` موجود كـ string حر. ولكن ما كاينش بحث نوع
   "وريني لي كاين من شاشات iPhone 13" ولا "كابلات متوافقة مع Samsung S23".
   هادي يومية ف محل التليفونات.

4. **📴 Mode Offline / PWA**
   الأنترنيت كيتقطع ف المحل. التطبيق دابا web عادي → الكونيكسيون تقطع = الكيس واقف.
   خاص Service Worker + queue ديال العمليات.

5. **💾 Sauvegarde / Export**
   ما كاينش حتى export ديال الداتا (Excel / CSV / PDF).

6. **🖨️ الطباعة الحقيقية**
   التيكيات كتطبع ب `window.print()` ديال الناڤيڤاتور. ما كاينش دعم ESC/POS للطابعات الحرارية (80mm / 58mm) ولا tiroir-caisse.

7. **🌐 الواجهة بالعربية**
   كلشي بالفرنسية. إلا غادي يخدمو عندك ناس ما كيقراوش الفرنسية مزيان → خاص i18n + RTL.

8. **📊 Marge / الربح**
   `purchasePrice` و `salePrice` موجودين ف كل منتوج، و الـ `CartItem` كيحمل `purchasePrice`.
   **الداتا كاملة باش تحسب الربح — ولكن ما كاين حتى شي حساب ديالو ف حتى بلاصة.**
   هادي أسهل حاجة تزاد وأكبر قيمة.

9. **👥 الصلاحيات (Rôles)**
   الپاترون كيشوف الأرباح، الڤاندور لا. التقني كيشوف الأطيليي، ما كيحيّدش المنتوجات.

---

## 6. الخطة المقترحة (بالأولوية)

### المرحلة 1 — الأساس (بلا هادي ما كاين والو)
1. **قاعدة بيانات + API**
   - التوصية: **SQLite + Prisma** (محلي، سريع، بلا أنترنيت، backup = نسخ فايل واحد) ولا **Supabase** إلا بغيتي السحابة.
   - Schema من الـ types اللي ديجا كاينة (`src/types/*.ts` كيمثلو ~85% من الـ schema — خدمة مزيانة).
   - Route handlers ف `src/app/api/` + استبدال الـ mock imports.
2. **Authentification + Rôles** (patron / vendeur / technicien) + `middleware.ts`
3. **ترقيم متسلسل** للفواتير والتيكيات والدوسيات (séquence ف الـ DB، ماشي `Math.random()`)
4. **Transactions** ف الـ DB → حل نهائي للمشكل B4 (checkout atomique)

### المرحلة 2 — إصلاح اللوجيك
5. إصلاح B5 (القطع تدخل ف الفاتورة أوتوماتيكياً)
6. إصلاح B6 (code-barres حقيقي ف التيكي + صفحة scan ديال الدوسي) — **هادي اللي طلبتي بالضبط**
7. Remboursement / Retour (L4)
8. Session de caisse + Ticket Z (L5)
9. TVA صحيحة بالخلط (L3) + إصلاح L1, L2, L6
10. Dashboard بالداتا الحقيقية (L12)

### المرحلة 3 — الموديلات الناقصة
11. `/customers` بالكريدي والتاريخ
12. `/suppliers` + `/purchases`
13. `/reports` (Journal, Z, Marge, Valorisation, TVA)
14. `/settings` (معلومات المحل، TVA، الطابعة، المستخدمون)
15. `/categories` + `/brands` CRUD
16. رفع الصور الحقيقي (L8) + Import CSV (L9)

### المرحلة 4 — الزيادات ديال محل التليفونات
17. Reprise / Trade-in
18. تتبع الضمان بالـ IMEI (بيعة ↔ ريباراسيون)
19. البحث بالتوافق (ليزيات)
20. PWA / Offline + Sauvegarde + طباعة ESC/POS
21. i18n عربية + RTL

---

## 7. ملاحظات تقنية

- `tsc --noEmit` → **0 أخطاء** ✅
- `eslint` → **0 أخطاء، 6 تحذيرات** (استعمال `<img>` بدل `next/image`) ✅
- Next.js **16.4.6** مع `cacheComponents: true` و `partialPrefetching: true` — ميزات جديدة، و `AGENTS.md` كينبّه بلي الـ APIs تبدلو → **قبل أي كود جديد خاص تقرا `node_modules/next/dist/docs/`**
- جودة الكود ف حد ذاتها **عالية**: types مفصلين، فصل نظيف بين stores، رسائل خطأ بالفرنسية واضحة، تعليقات مفيدة. الأساس صالح للبناء عليه.
- المشروع **ماشي git-connected لحتى remote**، و commit واحد فقط ديال الكود.

---

## 8. الجواب المباشر على السؤال ديالك

> "واش الفصل بين الموديلات مزيان؟"

**آه، الفصل مزيان بزاف.** `products-store` ← `inventory-store` ← `pos-store` / `repairs-store`.
الستوك هو المصدر الوحيد للحقيقة، والبيع والرياباراسيون بجوج كيمرّو عبر `recordMovement()`.
هادي بالضبط البنية الصحيحة. **ما كاينش تخربيق.**
المشكل ماشي ف التصميم — المشكل هو أن **كل هاد البنية مبنية فوق الذاكرة، ماشي فوق قاعدة بيانات**.
