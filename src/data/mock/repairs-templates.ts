import type {
  RepairRecord,
  ChecklistItem,
  DeviceType,
} from "@/types/repairs";

export const SMARTPHONE_CHECKLIST_TEMPLATE: Omit<ChecklistItem, "checked" | "checkedAt" | "checkedBy">[] = [
  { id: "sp-1", label: "شوف الإيكران واش كيخدم مزيان" },
  { id: "sp-2", label: "شوف واش التاكتيل كيحس مزيان" },
  { id: "sp-3", label: "شوف الكاميرا ديال قدام وديال اللور" },
  { id: "sp-4", label: "شوف الميكرو ديال التيليفون وديال التسجيل" },
  { id: "sp-5", label: "شوف لاوبارلور والإيكوتور" },
  { id: "sp-6", label: "شوف بلاصة الشارجور واش كتشرجي مزيان" },
  { id: "sp-7", label: "شوف البوطونات: الطفي والصوت" },
  { id: "sp-8", label: "جرّب الريزو 4G/5G، الويفي والبلوتوث" },
  { id: "sp-9", label: "ركّبو مزيان وشوف واش داخل ليه الغبرة" },
];

export const LAPTOP_CHECKLIST_TEMPLATE: Omit<ChecklistItem, "checked" | "checkedAt" | "checkedBy">[] = [
  { id: "pc-1", label: "شوف القطع وواش كيقلع من BIOS" },
  { id: "pc-2", label: "جرّب الرام (MemTest)" },
  { id: "pc-3", label: "شوف صحة الديسك SSD (S.M.A.R.T.)" },
  { id: "pc-4", label: "جرّب البطارية والشارجور" },
  { id: "pc-5", label: "جرّب الإيكران، الضو ديالو والشارنيرات" },
  { id: "pc-6", label: "جرّب الكلافيي والتاكباد كاملين" },
  { id: "pc-7", label: "شوف السخانة ديال CPU/GPU والفونتيلاتور" },
  { id: "pc-8", label: "جرّب البورطات: USB، HDMI، Jack، Type-C" },
  { id: "pc-9", label: "نقّي الغبرة وبدّل الباط تيرميك" },
];

export const GENERIC_CHECKLIST_TEMPLATE: Omit<ChecklistItem, "checked" | "checkedAt" | "checkedBy">[] = [
  { id: "gen-1", label: "شوفو أول ما وصل" },
  { id: "gen-2", label: "شوف التونسيون ديال الكوران" },
  { id: "gen-3", label: "فكّو بالعقل وشوفو بعينيك" },
  { id: "gen-4", label: "بدّل ولا صاوب القطع الخاسرة" },
  { id: "gen-5", label: "نقّيه من الداخل من الغبرة" },
  { id: "gen-6", label: "ركّبو وجرّبو وهو خدام" },
  { id: "gen-7", label: "جرّبو آخر مرة قبل ما تعطيه للكليان" },
];

export function getChecklistTemplateForDevice(type: DeviceType): ChecklistItem[] {
  let template = GENERIC_CHECKLIST_TEMPLATE;
  if (type === "smartphone" || type === "tablet") {
    template = SMARTPHONE_CHECKLIST_TEMPLATE;
  } else if (type === "laptop" || type === "desktop" || type === "gaming_pc") {
    template = LAPTOP_CHECKLIST_TEMPLATE;
  }

  return template.map((item) => ({
    ...item,
    checked: false,
  }));
}

export const DEMO_TECHNICIANS = [
  "Rachid (لاتولي)",
  "Youssef (لاتولي)",
  "Hamza (Micro-soudure)",
  "Tariq (Maintenance)",
];

