"use client"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import gsap from "gsap"

const ORGANS = ["cardiac","sepsis","metabolic","kidney","liver","thyroid","leukemia","polycythemia","autoimmune","respiratory","vitd"]
const ORGAN_LABELS: Record<string, string> = {
  cardiac:"Cardiac", sepsis:"Sepsis", metabolic:"Metabolic",
  kidney:"Kidney", liver:"Liver", thyroid:"Thyroid",
  leukemia:"Leukemia", polycythemia:"Polycythemia",
  autoimmune:"Autoimmune", respiratory:"Respiratory", vitd:"Vitamin D"
}

export default function Results() {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const [result, setResult] = useState<any>(null)
  const [showNutrition, setShowNutrition] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem("cdss_result")
    if (!raw) { router.push("/"); return }
    setResult(JSON.parse(raw))
  }, [router])

  useEffect(() => {
    if (!result) return
    gsap.from(".result-section", {
      opacity: 0, y: 30, duration: 0.6,
      stagger: 0.15, ease: "power2.out", delay: 0.2
    })
    gsap.from(".organ-tile", {
      opacity: 0, scale: 0.8, duration: 0.4,
      stagger: 0.05, ease: "back.out(1.7)", delay: 0.8
    })
  }, [result])

  if (!result) return null

  const l1 = result.layer1_infection
  const l2 = result.layer2_anemia
  const l3 = result.layer3_organ_stress
  const rx = result.lifestyle_prescription
  const nutr = result.nutrition_data
  const profile = result.patient_profile

  return (
    <main ref={ref} className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-16">
        <div>
          <p className="text-xs text-gray-600 tracking-widest uppercase">SymbiansLab — CDSS Report</p>
          <h1 className="text-3xl font-bold mt-1">Analysis Complete</h1>
        </div>
        <button onClick={() => router.push("/")}
          className="text-xs text-gray-600 tracking-widest uppercase hover:text-white transition-colors">
          New Analysis
        </button>
      </div>

      {/* Patient */}
      <div className="result-section mb-12 pb-12 border-b border-gray-900">
        <p className="text-xs text-gray-600 tracking-widest uppercase mb-4">Patient Profile</p>
        <p className="text-2xl font-bold font-serif">{profile.age} yrs &nbsp;·&nbsp; {profile.gender.toUpperCase()}</p>
      </div>

      {/* Layer 1 */}
      <div className="result-section mb-12 pb-12 border-b border-gray-900">
        <p className="text-xs text-gray-600 tracking-widest uppercase mb-6">Layer 1 — Infection Analysis</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Detected</p>
            <p className={`text-[2.2rem] font-bold ${l1.infection_detected ? "text-[#00FF94]" : "text-white"}`}>
              {l1.infection_detected ? "YES" : "NO"}
            </p>
          </div>
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Type</p>
            <p className="text-base font-semibold">{l1.infection_type || "—"}</p>
          </div>
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Risk Level</p>
            <p className="text-base font-semibold">{l1.risk_level}</p>
          </div>
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Confidence</p>
            <p className="text-base font-semibold">{l1.model_confidence}</p>
          </div>
        </div>
      </div>

      {/* Layer 2 */}
      <div className="result-section mb-12 pb-12 border-b border-gray-900">
        <p className="text-xs text-gray-600 tracking-widest uppercase mb-6">Layer 2 — Anemia Analysis</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Detected</p>
            <p className={`text-[2.2rem] font-bold ${l2.anemia_detected ? "text-[#00FF94]" : "text-white"}`}>
              {l2.anemia_detected ? "YES" : "NO"}
            </p>
          </div>
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Type</p>
            <p className="text-base font-semibold">{l2.anemia_type}</p>
          </div>
          <div>
            <p className="text-[0.9rem] text-gray-600 mb-1">Confidence</p>
            <p className="text-base font-semibold">{l2.model_confidence}</p>
          </div>
        </div>
      </div>

      {/* Layer 3 */}
      <div className="result-section mb-12 pb-12 border-b border-gray-900">
        <p className="text-xs text-gray-600 tracking-widest uppercase mb-6">
          Layer 3 — Organ Stress &nbsp;
          <span className="text-[#00FF94]">{l3.alert_count} alert{l3.alert_count !== 1 ? "s" : ""}</span>
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
          {ORGANS.map(organ => {
            const active = l3[organ]
            return (
              <div key={organ} className={`organ-tile p-5 border text-center transition-all ${
                active ? "border-[#00FF94] text-[#00FF94]" : "border-gray-900 text-gray-600"
              }`}>
                <p className="text-[0.75rem] font-semibold tracking-wide">{ORGAN_LABELS[organ]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Prescription */}
      <div className="result-section mb-12 pb-12 border-b border-gray-900">
        <p className="text-xs text-gray-600 tracking-widest uppercase mb-6">Lifestyle Prescription</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: "Exercise", data: rx.exercise_plan },
            { label: "Meal Plan", data: rx.meal_plan },
            { label: "Environment", data: rx.environment_plan },
          ].map(card => (
            <div key={card.label} className="border border-gray-900 p-5 bg-white/10">
              <p className="text-xs text-gray-600 tracking-widest uppercase mb-4">{card.label}</p>
              <p className="text-[0.95rem] font-semibold leading-relaxed mb-3">{card.data.english}</p>
              <p className="text-[0.82rem] text-gray-400 leading-relaxed">{card.data.hindi}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Warnings */}
      {rx.warnings && rx.warnings.length > 0 && (
        <div className="result-section mb-12 pb-12 border-b border-gray-900">
          <p className="text-xs text-gray-600 tracking-widest uppercase mb-6">Clinical Warnings</p>
          <div className="space-y-4">
            {rx.warnings.map((w: any, i: number) => (
              <div key={i} className="border-l-2 border-[#00FF94] pl-4">
                <p className="text-[0.92rem] font-bold mb-1">{w.english}</p>
                <p className="text-xs text-gray-500">{w.hindi}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Nutrition */}
      <div className="result-section mb-16">
        <button
          onClick={() => setShowNutrition(s => !s)}
          className="flex justify-between items-center w-full text-left mb-6"
        >
          <p className="text-xs text-gray-600 tracking-widest uppercase">
            Nutrition Data — USDA FoodData Central
          </p>
          <span className="text-gray-600 text-xs">{showNutrition ? "▲ Hide" : "▼ Show"}</span>
        </button>

        {showNutrition && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {nutr.foods.map((food: any, i: number) => (
              <div key={i} className="border border-gray-900 p-4">
                <p className="text-[0.95rem] font-bold mb-3">{food.food}</p>
                {food.nutrients && Object.entries(food.nutrients).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-[0.72rem] mb-1">
                    <span className="text-gray-600">{k}</span>
                    <span className="text-white">{v as string}</span>
                  </div>
                ))}
                {food.note && <p className="text-xs text-gray-600">{food.note}</p>}
                <p className="text-xs text-gray-700 mt-3">Source: USDA</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-center border-t border-gray-900 pt-8">
        <p className="text-xs text-gray-700 mb-1">Powered by SymbiansLab</p>
        <p className="text-xs text-gray-800">
          This is a clinical second opinion only. Consult a qualified physician before making any health decisions.
        </p>
      </div>
    </main>
  )
}