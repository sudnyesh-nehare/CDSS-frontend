"use client"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import gsap from "gsap"
import { FIELDS, validateForm } from "@/lib/validate"

export default function Input() {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [gender, setGender] = useState("")
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    gsap.from(".form-field", {
      opacity: 0, x: -20, duration: 0.5,
      stagger: 0.05, ease: "power2.out"
    })
  }, [])

  const handleSubmit = () => {
    const missing = validateForm(values, gender)
    if (missing.length > 0) {
      setErrors(missing)
      missing.forEach(key => {
        gsap.fromTo(`#field-${key}`,
          { x: -8 },
          { x: 0, duration: 0.4, ease: "elastic.out(1,0.3)", repeat: 3, yoyo: true }
        )
      })
      return
    }
    const payload = {
      age: Number(values.age),
      gender,
      hb: Number(values.hb),
      wbc: Number(values.wbc),
      platelets: Number(values.platelets),
      neutrophilsP: Number(values.neutrophilsP),
      lymphocytesP: Number(values.lymphocytesP),
      mcv: Number(values.mcv),
      rbc: Number(values.rbc),
      monocytesP: Number(values.monocytesP),
      eosinophilsP: Number(values.eosinophilsP),
      basophilsP: Number(values.basophilsP),
      mpv: Number(values.mpv),
    }
    sessionStorage.setItem("cdss_payload", JSON.stringify(payload))
    router.push("/processing")
  }

  return (
    <main ref={ref} className="min-h-screen px-6 py-16 max-w-2xl mx-auto">
      <button onClick={() => router.push("/")} className="text-gray-600 text-xs tracking-widest uppercase mb-12 hover:text-white transition-colors">
        ← Back
      </button>

      <h2 className="text-3xl font-bold mb-2">Blood Report Values</h2>
      <p className="text-gray-500 text-sm mb-12">All fields are required for analysis</p>

      {/* Gender */}
      <div id="field-gender" className="form-field mb-8">
        <label className="text-xs text-gray-500 tracking-widest uppercase block mb-3">Gender</label>
        <div className="flex gap-4">
          {["male", "female"].map(g => (
            <button
              key={g}
              onClick={() => { setGender(g); setErrors(e => e.filter(x => x !== "gender")) }}
              className={`flex-1 py-3 border text-sm font-semibold tracking-widest uppercase transition-all duration-200 ${
                gender === g
                  ? "border-[#00FF94] text-[#00FF94]"
                  : "border-gray-800 text-gray-600 hover:border-gray-600"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        {errors.includes("gender") && (
          <p className="text-[#00FF94] text-xs mt-2">Required</p>
        )}
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
        {FIELDS.map(field => (
          <div key={field.key} id={`field-${field.key}`} className="form-field">
            <label className="text-xs text-gray-500 tracking-widest uppercase block mb-2">
              {field.label}
              <span className="text-gray-700 ml-2 normal-case tracking-normal">{field.unit}</span>
            </label>
            <input
              type="number"
              step="any"
              value={values[field.key] || ""}
              onChange={e => {
                setValues(v => ({ ...v, [field.key]: e.target.value }))
                setErrors(er => er.filter(x => x !== field.key))
              }}
              className={`w-full bg-transparent border-b py-2 text-white text-lg font-semibold outline-none transition-colors duration-200 ${
                errors.includes(field.key)
                  ? "border-[#00FF94]"
                  : "border-gray-800 focus:border-white"
              }`}
              placeholder="—"
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-4 bg-white text-black font-bold text-sm tracking-widest uppercase hover:bg-[#00FF94] transition-colors duration-300"
      >
        Analyze
      </button>
    </main>
  )
}
