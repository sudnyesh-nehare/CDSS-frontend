export const FIELDS = [
  { key: "age",          label: "Age",             unit: "years" },
  { key: "hb",           label: "Hemoglobin",      unit: "g/dL" },
  { key: "wbc",          label: "WBC",             unit: "thousands/µL" },
  { key: "platelets",    label: "Platelets",       unit: "lakhs" },
  { key: "neutrophilsP", label: "Neutrophils",     unit: "%" },
  { key: "lymphocytesP", label: "Lymphocytes",     unit: "%" },
  { key: "mcv",          label: "MCV",             unit: "fL" },
  { key: "rbc",          label: "RBC",             unit: "millions/µL" },
  { key: "monocytesP",   label: "Monocytes",       unit: "%" },
  { key: "eosinophilsP", label: "Eosinophils",     unit: "%" },
  { key: "basophilsP",   label: "Basophils",       unit: "%" },
  { key: "mpv",          label: "MPV",             unit: "fL" },
]

export function validateForm(values: Record<string, string>, gender: string): string[] {
  const missing: string[] = []
  if (!gender) missing.push("gender")
  FIELDS.forEach(f => {
    if (!values[f.key] || values[f.key].trim() === "") missing.push(f.key)
  })
  return missing
}
