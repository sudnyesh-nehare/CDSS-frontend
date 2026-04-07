export interface CBCReport {
  age: number
  gender: string
  hb: number
  wbc: number
  platelets: number
  neutrophilsP: number
  lymphocytesP: number
  mcv: number
  rbc: number
  monocytesP: number
  eosinophilsP: number
  basophilsP: number
  mpv: number
}

export async function analyzeReport(data: CBCReport) {
  const res = await fetch("https://cdss-d40n.onrender.com/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("API call failed")
  return res.json()
}
