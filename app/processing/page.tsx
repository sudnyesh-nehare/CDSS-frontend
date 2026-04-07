"use client"
import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import gsap from "gsap"
import { analyzeReport } from "@/lib/api"

const STEPS = [
  { label: "Initializing Diagnostic Engine", duration: 1.2 },
  { label: "Layer 1 — CBCovid19EC Infection Scan", duration: 1.5 },
  { label: "Layer 2 — LabQAR Demographic Calibration", duration: 1.5 },
  { label: "Layer 3 — PhysioNet Organ Stress Models", duration: 1.5 },
  { label: "Fetching USDA Nutrition Data", duration: 1.0 },
  { label: "Generating Clinical Report", duration: 0.8 },
]

export default function Processing() {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const payload = sessionStorage.getItem("cdss_payload")
    if (!payload) { router.push("/"); return }

    // Call API immediately
    const apiPromise = analyzeReport(JSON.parse(payload))

    const tl = gsap.timeline()
    let totalDelay = 0.5

    STEPS.forEach((step, i) => {
      tl.fromTo(`#step-${i}`,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" },
        totalDelay
      )
      tl.fromTo(`#bar-${i}`,
        { scaleX: 0 },
        { scaleX: 1, duration: step.duration, ease: "power1.inOut", transformOrigin: "left" },
        totalDelay + 0.3
      )
      totalDelay += step.duration + 0.5
    })

    tl.call(async () => {
      try {
        const result = await apiPromise
        sessionStorage.setItem("cdss_result", JSON.stringify(result))
        gsap.to(ref.current, {
          opacity: 0, duration: 0.5,
          onComplete: () => router.push("/results")
        })
      } catch {
        router.push("/")
      }
    }, [], totalDelay)

  }, [router])

  return (
    <main ref={ref} className="min-h-screen flex flex-col justify-center px-6 max-w-2xl mx-auto">
      <p className="text-xs text-gray-600 tracking-widest uppercase mb-16">
        SymbiansLab — CDSS Engine Running
      </p>

      <div className="space-y-8">
        {STEPS.map((step, i) => (
          <div key={i} id={`step-${i}`} className="opacity-0">
            <p className="text-sm font-semibold tracking-wide mb-3">{step.label}</p>
            <div className="h-px bg-gray-900 w-full overflow-hidden">
              <div
                id={`bar-${i}`}
                className="h-full bg-white"
                style={{ transform: "scaleX(0)", transformOrigin: "left" }}
              />
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
