export type BusinessProfile = {
  name: string;
  type: string;
  currency: string;
  firstBranch: string;
};

/** Returns an Arabic message when the profile cannot be saved, otherwise null. */
export function validateBusiness(p: BusinessProfile): string | null {
  if (!p.name.trim()) return "اكتب اسم النشاط التجاري";
  if (!p.firstBranch.trim()) return "اكتب اسم الفرع الأول";
  return null;
}
