"use client"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import gsap from "gsap"
import { FIELDS, validateForm } from "@/lib/validate"

export default function Upload() {
  const router = useRouter()
  const [status, setStatus] = useState<"idle"|"processing"|"review">("idle")
  const [values, setValues] = useState<Record<string, string>>({})
  const [gender, setGender] = useState("")
  const [errors, setErrors] = useState<string[]>([])
  const dropRef = useRef<HTMLDivElement>(null)

  const runOCR = async (file: File) => {
    // 🛡️ Guard: Skip entirely during SSR/build
    if (typeof window === "undefined") return

    setStatus("processing")
    try {
      // ✅ Correct dynamic import for tesseract.js
      const { createWorker } = await import("tesseract.js")
      const worker = await createWorker("eng")
      
      let imageUrl = ""

      if (file.type === "application/pdf") {
        const pdfjsLib = await import("pdfjs-dist")
        // ✅ Use HTTPS + .mjs worker for module compatibility
        const PDFJS_VERSION = "3.11.174"
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`
        
        const arrayBuffer = await file.arrayBuffer()
        
        // ✅ FIX #1: Use `data` + `Uint8Array` (not `arrayBuffer`)
        const pdf = await pdfjsLib.getDocument({ 
          data: new Uint8Array(arrayBuffer) 
        }).promise
        
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 2 })
        const canvas = document.createElement("canvas")
        canvas.width = viewport.width
        canvas.height = viewport.height
        
        // ✅ FIX #2: Add `as any` to bypass strict pdfjs-dist types
        await page.render({
          canvasContext: canvas.getContext("2d") as CanvasRenderingContext2D,
          viewport
        } as any).promise
        
        imageUrl = canvas.toDataURL()
      } else {
        imageUrl = URL.createObjectURL(file)
      }

      // ✅ Correct worker usage + cleanup
      const { data: { text } } = await worker.recognize(imageUrl)
      await worker.terminate()

      // Extract values using regex patterns for Indian CBC reports
      const patterns: Record<string, RegExp> = {
        hb:           /h[ae]moglobin[^\d]*(\d+\.?\d*)/i,
        wbc:          /(?:wbc|leukocytes|total\s*wbc)[^\d]*(\d+\.?\d*)/i,
        platelets:    /platelet[^\d]*(\d+\.?\d*)/i,
        neutrophilsP: /neutrophil[^\d]*(\d+\.?\d*)/i,
        lymphocytesP: /lymphocyte[^\d]*(\d+\.?\d*)/i,
        mcv:          /\bmcv\b[^\d]*(\d+\.?\d*)/i,
        rbc:          /\brbc\b[^\d]*(\d+\.?\d*)/i,
        monocytesP:   /monocyte[^\d]*(\d+\.?\d*)/i,
        eosinophilsP: /eosinophil[^\d]*(\d+\.?\d*)/i,
        basophilsP:   /basophil[^\d]*(\d+\.?\d*)/i,
        mpv:          /\bmpv\b[^\d]*(\d+\.?\d*)/i,
      }

      const extracted: Record<string, string> = {}
      Object.entries(patterns).forEach(([key, pattern]) => {
        const match = text.match(pattern)
        if (match) extracted[key] = match[1]
      })

      setValues(extracted)
      setStatus("review")
    } catch (error) {
      console.error("OCR processing failed:", error)
      setStatus("review")
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) runOCR(file)
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) runOCR(file)
  }

  const handleSubmit = () => {
    const missing = validateForm(values, gender)
    if (missing.length > 0) {
      setErrors(missing)
      return
    }
    const payload = {
      age: Number(values.age), gender,
      hb: Number(values.hb), wbc: Number(values.wbc),
      platelets: Number(values.platelets),
      neutrophilsP: Number(values.neutrophilsP),
      lymphocytesP: Number(values.lymphocytesP),
      mcv: Number(values.mcv), rbc: Number(values.rbc),
      monocytesP: Number(values.monocytesP),
      eosinophilsP: Number(values.eosinophilsP),
      basophilsP: Number(values.basophilsP),
      mpv: Number(values.mpv),
    }
    sessionStorage.setItem("cdss_payload", JSON.stringify(payload))
    router.push("/processing")
  }

  return (
    <main className="min-h-screen px-6 py-16 max-w-2xl mx-auto">
      <button onClick={() => router.push("/")} className="text-gray-600 text-xs tracking-widest uppercase mb-12 hover:text-white transition-colors">
        ← Back
      </button>

      {status === "idle" && (
        <div
          ref={dropRef}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className="border border-dashed border-gray-700 p-20 text-center hover:border-gray-400 transition-colors cursor-pointer"
        >
          <p className="text-2xl font-bold mb-4">Drop Report Here</p>
          <p className="text-gray-500 text-sm mb-8">JPG, PNG or PDF</p>
          <label className="px-6 py-3 border border-gray-700 text-sm tracking-widest uppercase cursor-pointer hover:border-white transition-colors">
            Browse File
            <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleFile} />
          </label>
        </div>
      )}

      {status === "processing" && (
        <div className="text-center py-32">
          <p className="text-2xl font-bold mb-4">Reading Report...</p>
          <p className="text-gray-500 text-sm">OCR in progress</p>
        </div>
      )}

      {status === "review" && (
        <>
          <h2 className="text-3xl font-bold mb-2">Verify Extracted Values</h2>
          <p className="text-gray-500 text-sm mb-12">Fill in any missing fields before analysis</p>

          <div id="field-gender" className="mb-8">
            <label className="text-xs text-gray-500 tracking-widest uppercase block mb-3">Gender</label>
            <div className="flex gap-4">
              {["male", "female"].map(g => (
                <button key={g} onClick={() => setGender(g)}
                  className={`flex-1 py-3 border text-sm font-semibold tracking-widest uppercase transition-all ${
                    gender === g ? "border-[#00FF94] text-[#00FF94]" : "border-gray-800 text-gray-600 hover:border-gray-600"
                  }`}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
            {FIELDS.map(field => (
              <div key={field.key} id={`field-${field.key}`}>
                <label className="text-xs text-gray-500 tracking-widest uppercase block mb-2">
                  {field.label}
                  <span className="text-gray-700 ml-2 normal-case">{field.unit}</span>
                  {!values[field.key] && (
                    <span className="text-[#00FF94] ml-2 text-xs">missing</span>
                  )}
                </label>
                <input
                  type="number" step="any"
                  value={values[field.key] || ""}
                  onChange={e => {
                    setValues(v => ({ ...v, [field.key]: e.target.value }))
                    setErrors(er => er.filter(x => x !== field.key))
                  }}
                  className={`w-full bg-transparent border-b py-2 text-white text-lg font-semibold outline-none transition-colors ${
                    errors.includes(field.key) ? "border-[#00FF94]" : "border-gray-800 focus:border-white"
                  } ${!values[field.key] ? "border-gray-600 animate-pulse" : ""}`}
                  placeholder="—"
                />
              </div>
            ))}
          </div>

          <button onClick={handleSubmit}
            className="w-full py-4 bg-white text-black font-bold text-sm tracking-widest uppercase hover:bg-[#00FF94] transition-colors duration-300">
            Confirm and Analyze
          </button>
        </>
      )}
    </main>
  )
}