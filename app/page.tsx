"use client"
import { useState, useEffect, useRef } from "react"
import { analyzeReport } from "@/lib/api"
import { motion, AnimatePresence } from "framer-motion" // 👈 ADDED

const FIELDS = [
  { key: "hb",           label: "Hemoglobin",  unit: "g/dL" },
  { key: "wbc",          label: "WBC",          unit: "×10³/µL" },
  { key: "platelets",    label: "Platelets",    unit: "lakhs" },
  { key: "neutrophilsP", label: "Neutrophils",  unit: "%" },
  { key: "lymphocytesP", label: "Lymphocytes",  unit: "%" },
  { key: "mcv",          label: "MCV",          unit: "fL" },
  { key: "rbc",          label: "RBC",          unit: "×10⁶/µL" },
  { key: "monocytesP",   label: "Monocytes",    unit: "%" },
  { key: "eosinophilsP", label: "Eosinophils",  unit: "%" },
  { key: "basophilsP",   label: "Basophils",    unit: "%" },
  { key: "mpv",          label: "MPV",          unit: "fL" },
]

const ORGANS = [
  { key: "cardiac",      label: "Cardiac" },
  { key: "sepsis",       label: "Sepsis" },
  { key: "metabolic",    label: "Metabolic" },
  { key: "kidney",       label: "Kidney" },
  { key: "liver",        label: "Liver" },
  { key: "thyroid",      label: "Thyroid" },
  { key: "leukemia",     label: "Leukemia" },
  { key: "polycythemia", label: "Polycythemia" },
  { key: "autoimmune",   label: "Autoimmune" },
  { key: "respiratory",  label: "Respiratory" },
  { key: "vitd",         label: "Vit D" },
]

type Screen = "landing" | "form" | "loading" | "result"

// 👇 Added `as const` to fix TS literal widening for `ease`
const fade = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -16 },
  transition: { duration: 0.5, ease: "easeInOut" as const }
} as const

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } }
} as const

const item = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } }
} as const

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing")
  const [values, setValues] = useState<Record<string, string>>({})
  const [gender, setGender] = useState("")
  const [age, setAge]       = useState("")
  const [error, setError]   = useState("")
  const [result, setResult] = useState<any>(null)

  const reset = () => {
    setScreen("landing")
    setValues({})
    setGender("")
    setAge("")
    setError("")
    setResult(null)
  }

  const handleSubmit = async () => {
    setError("")
    if (!age)    { setError("Age is required"); return }
    if (!gender) { setError("Select gender"); return }
    for (const f of FIELDS) {
      if (!values[f.key] || values[f.key].trim() === "") {
        setError(`${f.label} is required`)
        return
      }
    }
    setScreen("loading")
    try {
      const payload = {
        age: Number(age), gender,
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
      const data = await analyzeReport(payload)
      setResult(data)
      setScreen("result")
    } catch {
      setError("Connection failed. Try again.")
      setScreen("form")
    }
  }

  const iStyle = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #ccc",
    padding: "0.5rem 0",
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#111",
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
  }

  const lStyle = {
    display: "block" as const,
    fontSize: "0.6rem",
    letterSpacing: "0.25em",
    textTransform: "uppercase" as const,
    color: "#999",
    marginBottom: "0.4rem",
  }

  return (
    <AnimatePresence mode="wait">

      {/* ── LANDING ─────────────────────────────── */}
      {screen === "landing" && (
        <motion.div key="landing" {...fade}
          style={{ minHeight: "100vh", background: "#f5f5f3", position: "relative", overflow: "hidden" }}>

          {/* Diagonal line */}
          <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
            <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.12" />
          </svg>

          {/* Medical objects — top right */}
          <div style={{ position: "fixed", top: "2.5rem", right: "2.5rem", display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center", zIndex: 1 }}>
            <div className="pulse-ring" />
            <div className="dna-helix"><div className="dna-strand" /><div className="dna-strand" /></div>
            <div className="ecg-line" />
          </div>

          {/* Medical objects — bottom left */}
          <div style={{ position: "fixed", bottom: "2.5rem", left: "2.5rem", display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center", zIndex: 1 }}>
            <div className="cross-symbol" />
            <div style={{ width: "1px", height: "60px", background: "#111", opacity: 0.2 }} />
          </div>

          {/* Main content */}
          <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "4rem 2rem",
            position: "relative",
            zIndex: 2,
          }}>
            <motion.div variants={stagger} initial="initial" animate="animate"
              style={{ textAlign: "center", maxWidth: "600px" }}>

              <motion.p variants={item} style={{ fontSize: "0.65rem", letterSpacing: "0.4em", color: "#999", textTransform: "uppercase", marginBottom: "2rem" }}>
                SymbiansLab · Clinical Decision Support
              </motion.p>

              <motion.h1 variants={item} style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(3.5rem, 10vw, 7rem)",
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                color: "#111",
                marginBottom: "1.5rem",
              }}>
                CDSS
              </motion.h1>

              <motion.p variants={item} style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(1rem, 3vw, 1.4rem)",
                fontStyle: "italic",
                color: "#555",
                marginBottom: "1rem",
                fontWeight: 400,
              }}>
                Intelligence over Ink
              </motion.p>

              <motion.p variants={item} style={{ fontSize: "0.82rem", color: "#888", maxWidth: "340px", margin: "0 auto 3rem", lineHeight: 1.7 }}>
                One blood report. Three ML models. Eleven organ predictions. Your health — decoded.
              </motion.p>

              <motion.div variants={item} style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => setScreen("form")} style={{
                  padding: "0.9rem 2.5rem",
                  background: "#111",
                  color: "#f5f5f3",
                  border: "none",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  borderRadius: "2px",
                }}>
                  Begin Analysis
                </button>
              </motion.div>

              <motion.div variants={item} style={{ display: "flex", gap: "2.5rem", justifyContent: "center", marginTop: "4rem" }}>
                {[["3", "ML Models"], ["11", "Organ Systems"], ["2", "Languages"]].map(([n, l]) => (
                  <div key={l} style={{ textAlign: "center" }}>
                    <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#111", lineHeight: 1 }}>{n}</p>
                    <p style={{ fontSize: "0.6rem", letterSpacing: "0.2em", color: "#999", textTransform: "uppercase", marginTop: "0.3rem" }}>{l}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>

          <div style={{ position: "fixed", bottom: "1.5rem", left: "50%", transform: "translateX(-50%)", fontSize: "0.55rem", color: "#bbb", letterSpacing: "0.3em", textTransform: "uppercase", zIndex: 2 }}>
            Founder: Sudnyesh Nehare · 2025
          </div>
        </motion.div>
      )}

      {/* ── FORM ─────────────────────────────────── */}
      {screen === "form" && (
        <motion.div key="form" {...fade}
          style={{ minHeight: "100vh", background: "#f5f5f3", position: "relative" }}>

          <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
            <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.07" />
          </svg>

          <div style={{ maxWidth: "720px", margin: "0 auto", padding: "3rem 2rem", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
              <button onClick={reset} style={{ background: "none", border: "none", fontSize: "0.65rem", color: "#999", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit" }}>
                ← Back
              </button>
              <div className="cross-symbol" style={{ opacity: 0.3 }} />
            </div>

            <motion.div variants={stagger} initial="initial" animate="animate">
              <motion.h2 variants={item} style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", fontWeight: 700, color: "#111", marginBottom: "0.4rem" }}>
                CBC Values
              </motion.h2>
              <motion.p variants={item} style={{ fontSize: "0.8rem", color: "#999", marginBottom: "3rem" }}>
                Enter all values from your Complete Blood Count report
              </motion.p>

              {/* Age + Gender */}
              <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2.5rem" }}>
                <div>
                  <span style={lStyle}>Age <span style={{ textTransform: "none", letterSpacing: 0 }}>years</span></span>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="28" style={iStyle}
                    onFocus={e => (e.target.style.borderBottomColor = "#111")}
                    onBlur={e => (e.target.style.borderBottomColor = "#ccc")} />
                </div>
                <div>
                  <span style={lStyle}>Gender</span>
                  <div style={{ display: "flex", gap: "0.5rem", paddingTop: "0.25rem" }}>
                    {["male", "female"].map(g => (
                      <button key={g} onClick={() => setGender(g)} style={{
                        flex: 1, padding: "0.5rem",
                        border: `1px solid ${gender === g ? "#111" : "#ddd"}`,
                        background: gender === g ? "#111" : "transparent",
                        color: gender === g ? "#f5f5f3" : "#999",
                        fontSize: "0.7rem", fontWeight: 700,
                        letterSpacing: "0.15em", textTransform: "uppercase",
                        cursor: "pointer", fontFamily: "inherit",
                        borderRadius: "2px", transition: "all 0.2s",
                      }}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Fields */}
              <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2rem", marginBottom: "2.5rem" }}>
                {FIELDS.map(f => (
                  <motion.div key={f.key} variants={item}>
                    <span style={lStyle}>{f.label} <span style={{ textTransform: "none", letterSpacing: 0, color: "#bbb" }}>{f.unit}</span></span>
                    <input type="number" step="any"
                      value={values[f.key] || ""}
                      onChange={e => { setValues(v => ({ ...v, [f.key]: e.target.value })); setError("") }}
                      placeholder="—" style={iStyle}
                      onFocus={e => (e.target.style.borderBottomColor = "#111")}
                      onBlur={e => (e.target.style.borderBottomColor = "#ccc")} />
                  </motion.div>
                ))}
              </motion.div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ fontSize: "0.78rem", color: "#111", marginBottom: "1.5rem", paddingLeft: "1rem", borderLeft: "2px solid #111" }}>
                  {error}
                </motion.p>
              )}

              <motion.button variants={item} onClick={handleSubmit} style={{
                width: "100%", padding: "1.1rem",
                background: "#111", color: "#f5f5f3",
                border: "none", fontSize: "0.78rem", fontWeight: 700,
                letterSpacing: "0.2em", textTransform: "uppercase",
                cursor: "pointer", fontFamily: "inherit", borderRadius: "2px",
              }}>
                Analyze Report
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* ── LOADING ──────────────────────────────── */}
      {screen === "loading" && (
        <motion.div key="loading" {...fade}
          style={{ minHeight: "100vh", background: "#f5f5f3", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3rem" }}>

          <div className="pulse-ring" style={{ width: "64px", height: "64px" }} />

          <motion.div variants={stagger} initial="initial" animate="animate" style={{ textAlign: "center" }}>
            <motion.h2 variants={item} style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              Analyzing
            </motion.h2>
            <motion.p variants={item} style={{ fontSize: "0.75rem", color: "#999", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "3rem" }}>
              Running diagnostic engine
            </motion.p>
            <motion.div variants={stagger} style={{ display: "flex", flexDirection: "column", gap: "1rem", textAlign: "left", width: "280px" }}>
              {[
                "CBCovid19EC — Infection Scan",
                "LabQAR — Demographic Calibration",
                "PhysioNet — 11 Organ Models",
                "USDA — Nutrition Mapping",
              ].map((s, i) => (
                <motion.div key={i} variants={item} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: "1px", height: "16px", background: "#ccc" }} />
                  <p style={{ fontSize: "0.75rem", color: "#888" }}>{s}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* ── RESULT ───────────────────────────────── */}
      {screen === "result" && result && (
        <motion.div key="result" {...fade}
          style={{ minHeight: "100vh", background: "#f5f5f3", position: "relative" }}>

          <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
            <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.06" />
          </svg>

          <div style={{ maxWidth: "760px", margin: "0 auto", padding: "3rem 2rem", position: "relative", zIndex: 1 }}>

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4rem" }}>
              <div>
                <p style={{ fontSize: "0.6rem", letterSpacing: "0.3em", color: "#bbb", textTransform: "uppercase", marginBottom: "0.4rem" }}>SymbiansLab · CDSS Report</p>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700 }}>Analysis Complete</h1>
              </div>
              <button onClick={reset} style={{
                padding: "0.6rem 1.5rem",
                background: "transparent",
                border: "1px solid #ddd",
                fontSize: "0.65rem", fontWeight: 700,
                letterSpacing: "0.2em", textTransform: "uppercase",
                cursor: "pointer", fontFamily: "inherit", color: "#666",
                borderRadius: "2px",
              }}>
                New →
              </button>
            </div>

            <motion.div variants={stagger} initial="initial" animate="animate">

              {/* Patient */}
              <motion.div variants={item} style={{ paddingBottom: "2rem", marginBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                <span style={{ ...lStyle, marginBottom: "0.75rem" }}>Patient</span>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", fontWeight: 700, color: "#111" }}>
                  {result.patient_profile.age} <span style={{ fontStyle: "italic", fontWeight: 400 }}>yrs</span>
                  &nbsp;·&nbsp;
                  {result.patient_profile.gender.toUpperCase()}
                </p>
              </motion.div>

              {/* Infection + Anemia */}
              <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", paddingBottom: "2rem", marginBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                <div>
                  <span style={lStyle}>Infection · Layer 1</span>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#111", marginBottom: "0.4rem" }}>
                    {result.layer1_infection.infection_detected ? "Detected" : "Clear"}
                  </p>
                  <p style={{ fontSize: "0.8rem", color: "#666", marginBottom: "0.3rem" }}>
                    {result.layer1_infection.infection_type !== "None"
                      ? result.layer1_infection.infection_type
                      : "No active infection found"}
                  </p>
                  <p style={{ fontSize: "0.65rem", color: "#bbb" }}>
                    Risk: {result.layer1_infection.risk_level} · NLR {result.layer1_infection.nlr} · {result.layer1_infection.model_confidence}
                  </p>
                </div>
                <div>
                  <span style={lStyle}>Anemia · Layer 2</span>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#111", marginBottom: "0.4rem" }}>
                    {result.layer2_anemia.anemia_detected
                      ? result.layer2_anemia.anemia_type.replace(/_/g, " ")
                      : "Normal"}
                  </p>
                  <p style={{ fontSize: "0.65rem", color: "#bbb" }}>
                    Confidence: {result.layer2_anemia.model_confidence}
                  </p>
                </div>
              </motion.div>

              {/* Organ grid */}
              <motion.div variants={item} style={{ paddingBottom: "2rem", marginBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                <span style={lStyle}>
                  Organ Stress · Layer 3 &nbsp;·&nbsp;
                  <span style={{ color: "#111", fontWeight: 700 }}>{result.layer3_organ_stress.alert_count} alert{result.layer3_organ_stress.alert_count !== 1 ? "s" : ""}</span>
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.4rem" }}>
                  {ORGANS.map(o => (
                    <div key={o.key} style={{
                      padding: "0.6rem 0.4rem",
                      border: `1px solid ${result.layer3_organ_stress[o.key] ? "#111" : "#e8e8e8"}`,
                      textAlign: "center",
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: result.layer3_organ_stress[o.key] ? "#111" : "#ccc",
                      background: result.layer3_organ_stress[o.key] ? "#f0f0ee" : "transparent",
                      borderRadius: "2px",
                    }}>
                      {o.label}
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Prescription */}
              <motion.div variants={item} style={{ paddingBottom: "2rem", marginBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                <span style={lStyle}>Prescription</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem" }}>
                  {[
                    { label: "Exercise",    data: result.lifestyle_prescription.exercise_plan },
                    { label: "Meal Plan",   data: result.lifestyle_prescription.meal_plan },
                    { label: "Environment", data: result.lifestyle_prescription.environment_plan },
                  ].map(c => (
                    <div key={c.label}>
                      <span style={lStyle}>{c.label}</span>
                      <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#111", lineHeight: 1.6, marginBottom: "0.5rem" }}>
                        {c.data.english}
                      </p>
                      <p style={{ fontSize: "0.72rem", color: "#aaa", lineHeight: 1.6 }}>
                        {c.data.hindi}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Warnings */}
              {result.lifestyle_prescription.warnings?.length > 0 && (
                <motion.div variants={item} style={{ paddingBottom: "2rem", marginBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                  <span style={lStyle}>Clinical Notes</span>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {result.lifestyle_prescription.warnings.map((w: any, i: number) => (
                      <div key={i} style={{ borderLeft: "1.5px solid #111", paddingLeft: "1rem" }}>
                        <p style={{ fontSize: "0.82rem", fontWeight: 600, color: "#111", marginBottom: "0.25rem" }}>
                          {w.english.replace("INFO: ", "").replace("WARNING: ", "")}
                        </p>
                        <p style={{ fontSize: "0.7rem", color: "#aaa" }}>{w.hindi}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Nutrition */}
              {result.nutrition_data?.foods?.filter((f: any) => f.nutrients).length > 0 && (
                <motion.div variants={item}>
                  <span style={lStyle}>Recommended Foods · USDA FoodData Central</span>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
                    {result.nutrition_data.foods.filter((f: any) => f.nutrients).map((food: any, i: number) => (
                      <div key={i} style={{ border: "1px solid #e8e8e8", padding: "1rem", borderRadius: "2px" }}>
                        <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "#111", marginBottom: "0.75rem" }}>{food.food}</p>
                        {Object.entries(food.nutrients).map(([k, v]) => (
                          <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                            <span style={{ fontSize: "0.6rem", color: "#bbb" }}>{k}</span>
                            <span style={{ fontSize: "0.6rem", color: "#888", fontWeight: 600 }}>{v as string}</span>
                          </div>
                        ))}
                        <p style={{ fontSize: "0.5rem", color: "#ddd", marginTop: "0.5rem", letterSpacing: "0.1em" }}>USDA</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              <motion.p variants={item} style={{ textAlign: "center", fontSize: "0.6rem", color: "#ccc", marginTop: "3rem", letterSpacing: "0.1em" }}>
                SymbiansLab · Second opinion only · Consult a qualified physician
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}