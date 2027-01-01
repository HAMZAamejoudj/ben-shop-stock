/**
 * الخدمات اللي كتشعل ولا كتطفى لكل محل. مطفية حتى يقول المحل العكس،
 * باش محل ما يبانش ليه شي حاجة ديال محل آخر.
 */
export const FEATURES = {
  recharge: process.env.NEXT_PUBLIC_FEATURE_RECHARGE === "1",
};
