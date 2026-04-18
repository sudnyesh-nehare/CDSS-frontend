"use client"
import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { analyzeReport } from "@/lib/api"

const FIELDS = [
  { key: "hb",           label: "Hemoglobin",   unit: "g/dL" },
  { key: "wbc",          label: "WBC",           unit: "×10³/µL" },
  { key: "platelets",    label: "Platelets",     unit: "lakhs" },
  { key: "neutrophilsP", label: "Neutrophils",   unit: "%" },
  { key: "lymphocytesP", label: "Lymphocytes",   unit: "%" },
  { key: "mcv",          label: "MCV",           unit: "fL" },
  { key: "rbc",          label: "RBC",           unit: "×10⁶/µL" },
  { key: "monocytesP",   label: "Monocytes",     unit: "%" },
  { key: "eosinophilsP", label: "Eosinophils",   unit: "%" },
  { key: "basophilsP",   label: "Basophils",     unit: "%" },
  { key: "mpv",          label: "MPV",           unit: "fL" },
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

const TEAM = [
  { name: "Sudnyesh Nehare", role: "Backend Developer", linkedin: "https://www.linkedin.com/in/sudnyeshnehare/" },
  { name: "Atharva Dharankar", role: "ML Engineer", linkedin: "https://www.linkedin.com/in/atharva-dharankar/" },
  { name: "Prathamesh Jadhav", role: "Frontend Developer", linkedin: "https://www.linkedin.com/in/prathamesh-jadhav-33540637b/" },
]

const DATASETS = [
  {
    name: "CBCovid19EC",
    source: "Mendeley Data",
    records: "377 real patients",
    purpose: "Layer 1 — Infection Detection",
    what: "Real CBC blood test results from patients in Quito, Ecuador, each paired with a confirmed PCR COVID-19 test result.",
    why: "It is the only publicly available dataset directly linking CBC values to confirmed infection status — so our model learned from real infected patients, not textbook assumptions.",
  },
  {
    name: "LabQAR",
    source: "Florida State University + NIH",
    records: "550 reference ranges",
    purpose: "Layer 2 — Anemia Classification",
    what: "A manually curated collection of laboratory reference ranges from authoritative medical sources, accounting for age, gender, and clinical context.",
    why: "The Normal Range printed on every Indian blood report is the same for everyone. LabQAR gave us the age and gender specific thresholds that make our anemia classification personalized and clinically accurate.",
  },
  {
    name: "PhysioNet",
    source: "MIT + Harvard",
    records: "40,000+ ICU records",
    purpose: "Layer 3 — Organ Stress Prediction",
    what: "The world's largest open-access clinical database containing real ICU patient records, sepsis data, cardiac aging studies, and hundreds of physiological datasets.",
    why: "Blood values carry signals about organs beyond the blood itself. PhysioNet's clinical patterns let us predict cardiac strain, kidney stress, metabolic risk, and 8 more conditions from CBC values alone.",
  },
]

const LAYERS = [
  {
    number: "01",
    name: "Infection Detection",
    model: "Random Forest",
    dataset: "CBCovid19EC",
    accuracy: "82%",
    features: "14 features",
    records: "377 real patients",
    how: "Computes the Neutrophil-to-Lymphocyte Ratio (NLR = Neutrophils% / Lymphocytes%). 100 decision trees vote together. NLR > 6 = Bacterial. NLR 3-6 = Viral. NLR < 3 = No infection.",
    output: "Infection type + Risk level (Low / Medium / High) + NLR value + Confidence %",
  },
  {
    number: "02",
    name: "Anemia Classification",
    model: "Decision Tree",
    dataset: "LabQAR + WHO",
    accuracy: "99.5%",
    features: "8 features",
    records: "2000 synthetic (WHO rules)",
    how: "Applies your age and gender to find your personal hemoglobin threshold from WHO standards. Then computes the Mentzer Index (MCV / RBC). Mentzer < 13 = Thalassemia. Mentzer >= 13 = Iron Deficiency.",
    output: "Anemia type: Normal / Iron Deficiency / Thalassemia / B12 Deficiency / Other Anemia",
  },
  {
    number: "03",
    name: "Organ Stress Prediction",
    model: "11 x Logistic Regression",
    dataset: "PhysioNet",
    accuracy: "78-98%",
    features: "11 features",
    records: "3000 synthetic (PhysioNet thresholds)",
    how: "StandardScaler normalizes all 11 features to zero mean and unit variance. Then 11 independent binary classifiers run in parallel, one per organ. Each returns True (at risk) or False (clear).",
    output: "11 organ flags: Cardiac, Sepsis, Metabolic, Kidney, Liver, Thyroid, Leukemia, Polycythemia, Autoimmune, Respiratory, Vitamin D",
  },
]

const LOADING_STEPS = [
  "Initializing diagnostic engine...",
  "Loading Random Forest model...",
  "Model loaded successfully",
  "Reading CBC values...",
  "Computing NLR ratio...",
  "Detecting infection patterns...",
  "Layer 1 complete",
  "Loading Decision Tree model...",
  "Applying WHO reference ranges...",
  "Computing Mentzer Index...",
  "Classifying anemia type...",
  "Layer 2 complete",
  "Loading 11 organ models...",
  "Normalizing feature vector...",
  "Running parallel organ predictions...",
  "Cardiac · Kidney · Liver · Thyroid...",
  "Layer 3 complete",
  "Fetching USDA nutrition data...",
  "Generating prescription...",
  "Translating to Hindi...",
  "Preparing your report...",
]

type Screen = "landing" | "form" | "loading" | "result" | "about" | "tech"

const fade = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -16 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as any
}

const stagger = { animate: { transition: { staggerChildren: 0.07 } } }
const item = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } as any }
}

export default function Home() {
  const [screen, setScreen]               = useState<Screen>("landing")
  const [values, setValues]               = useState<Record<string, string>>({})
  const [gender, setGender]               = useState("")
  const [age, setAge]                     = useState("")
  const [error, setError]                 = useState("")
  const [result, setResult]               = useState<any>(null)
  const [activeLayer, setActiveLayer]     = useState(0)
  const [activeDataset, setActiveDataset] = useState(0)
  const [visibleSteps, setVisibleSteps]   = useState<string[]>([])
  const apiResultRef                      = useRef<any>(null)
  const animDoneRef                       = useRef(false)
  const apiDoneRef                        = useRef(false)
  const stepsRef                          = useRef<HTMLDivElement>(null)

  const reset = () => {
    setScreen("landing")
    setValues({})
    setGender("")
    setAge("")
    setError("")
    setResult(null)
    setVisibleSteps([])
    apiResultRef.current = null
    animDoneRef.current  = false
    apiDoneRef.current   = false
  }

  const tryShowResult = () => {
    if (animDoneRef.current && apiDoneRef.current && apiResultRef.current) {
      setResult(apiResultRef.current)
      setScreen("result")
    }
  }

  useEffect(() => {
    if (screen !== "loading") return
    let idx = 0
    const interval = setInterval(() => {
      if (idx < LOADING_STEPS.length) {
        setVisibleSteps(prev => [...prev, LOADING_STEPS[idx]])
        idx++
        if (stepsRef.current) {
          stepsRef.current.scrollTop = stepsRef.current.scrollHeight
        }
      } else {
        clearInterval(interval)
        animDoneRef.current = true
        tryShowResult()
      }
    }, 280)
    return () => clearInterval(interval)
  }, [screen])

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
    setVisibleSteps([])
    animDoneRef.current = false
    apiDoneRef.current  = false
    apiResultRef.current = null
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
      apiResultRef.current = data
      apiDoneRef.current   = true
      tryShowResult()
    } catch {
      setError("Connection failed. Please try again.")
      setScreen("form")
    }
  }

  const iStyle = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #ddd",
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

  const navLink = (s: Screen, label: string) => (
    <button
      onClick={() => setScreen(s)}
      style={{
        background: "none", border: "none",
        fontSize: "0.72rem", letterSpacing: "0.2em",
        textTransform: "uppercase" as const,
        color: screen === s ? "#111" : "#aaa",
        cursor: "pointer", fontFamily: "inherit",
        fontWeight: screen === s ? 700 : 400,
        transition: "color 0.2s",
      }}
    >
      {label}
    </button>
  )

  const Nav = () => (
    <div style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(245,245,243,0.95)",
      backdropFilter: "blur(8px)",
      borderBottom: "1px solid #eee",
      padding: "1rem 1.5rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <span onClick={reset} style={{ fontSize: "0.85rem", fontWeight: 800, color: "#111", cursor: "pointer", letterSpacing: "0.05em" }}>
        CDSS
      </span>
      <div style={{ display: "flex", gap: "1.5rem" }}>
        {navLink("landing", "Analyze")}
        {navLink("tech", "How It Works")}
        {navLink("about", "About")}
      </div>
    </div>
  )

  // ── LANDING ──────────────────────────────────────────
  if (screen === "landing") return (
    <div style={{ minHeight: "100vh", background: "#f5f5f3", fontFamily: "'Space Grotesk', sans-serif", color: "#111" }}>
      <Nav />
      <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
        <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.08" />
      </svg>
      <div style={{ position: "fixed", top: "5rem", right: "2rem", display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center", zIndex: 1, opacity: 0.2 }}>
        <div style={{ width: "40px", height: "40px", border: "1.5px solid #111", borderRadius: "50%", animation: "pulse 2s ease-in-out infinite" }} />
        <div style={{ width: "1px", height: "50px", background: "#111" }} />
        <div style={{ width: "16px", height: "16px", position: "relative" }}>
          <div style={{ position: "absolute", width: "2px", height: "100%", background: "#111", left: "50%", transform: "translateX(-50%)" }} />
          <div style={{ position: "absolute", height: "2px", width: "100%", background: "#111", top: "50%", transform: "translateY(-50%)" }} />
        </div>
        <div style={{ width: "30px", height: "30px", border: "1.5px solid #111", transform: "rotate(45deg)" }} />
      </div>
      <div style={{ position: "fixed", bottom: "3rem", left: "2rem", display: "flex", flexDirection: "column", gap: "0.5rem", zIndex: 1, opacity: 0.15 }}>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={{ width: `${20 + i*8}px`, height: "1.5px", background: "#111" }} />
        ))}
      </div>
      <motion.div key="landing" {...fade} style={{ maxWidth: "600px", margin: "0 auto", padding: "5rem 1.5rem 3rem", position: "relative", zIndex: 2 }}>
        <motion.div variants={stagger} initial="initial" animate="animate" style={{ textAlign: "center" }}>
          <motion.p variants={item} style={{ fontSize: "0.62rem", letterSpacing: "0.45em", color: "#bbb", textTransform: "uppercase", marginBottom: "0.75rem" }}>
            Clinical Decision Support System
          </motion.p>
          <motion.div variants={item} style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center", fontSize: "0.62rem", letterSpacing: "0.2em", color: "#999", textTransform: "uppercase", marginBottom: "2rem" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#bbb", display: "inline-block" }} />
            CBC Analysis &nbsp;·&nbsp; Infection &nbsp;·&nbsp; Anemia &nbsp;·&nbsp; Organ Stress
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#bbb", display: "inline-block" }} />
          </motion.div>
          <motion.h1 variants={item} style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "clamp(3.5rem,10vw,6rem)", fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.02em", color: "#111", marginBottom: "1.5rem" }}>
            CDSS
          </motion.h1>
          <motion.p variants={item} style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "clamp(1rem,3vw,1.3rem)", fontStyle: "italic", color: "#555", marginBottom: "1rem", fontWeight: 400 }}>
            Intelligence over Ink
          </motion.p>
          <motion.p variants={item} style={{ fontSize: "0.88rem", color: "#777", maxWidth: "380px", margin: "0 auto 0.75rem", lineHeight: 1.75 }}>
            Upload your CBC blood report values. Our AI detects infection patterns, classifies anemia, and predicts stress across 11 organ systems — in your language.
          </motion.p>
          <motion.p variants={item} style={{ fontSize: "0.7rem", color: "#bbb", marginBottom: "2.5rem", letterSpacing: "0.05em" }}>
            Trained on real patient data from India, Ecuador, MIT and Harvard clinical databases.
          </motion.p>
          <motion.button variants={item} onClick={() => setScreen("form")} style={{ padding: "0.9rem 2.5rem", background: "#111", color: "#f5f5f3", border: "none", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", borderRadius: "2px", marginBottom: "4rem" }}>
            Begin Analysis
          </motion.button>
          <motion.div variants={item} style={{ display: "flex", gap: "3rem", justifyContent: "center", marginBottom: "2rem" }}>
            {[["3","ML Models"],["11","Organ Systems"],["2","Languages"]].map(([n,l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2rem", fontWeight: 700, color: "#111", lineHeight: 1 }}>{n}</p>
                <p style={{ fontSize: "0.6rem", letterSpacing: "0.2em", color: "#999", textTransform: "uppercase", marginTop: "0.3rem" }}>{l}</p>
              </div>
            ))}
          </motion.div>
          <motion.p variants={item} style={{ fontSize: "0.58rem", letterSpacing: "0.2em", color: "#ccc", textTransform: "uppercase" }}>
            CBCovid19EC &nbsp;·&nbsp; LabQAR &nbsp;·&nbsp; PhysioNet &nbsp;·&nbsp; USDA FoodData
          </motion.p>
        </motion.div>
      </motion.div>
      <div style={{ position: "fixed", bottom: "1.5rem", left: "50%", transform: "translateX(-50%)", fontSize: "0.55rem", color: "#ccc", letterSpacing: "0.3em", textTransform: "uppercase", zIndex: 2 }}>
        COET Akola · CSE · 2025–26
      </div>
      <style>{`
   pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:0.6}}
   print {
    nav, .no-print, svg, .fixed, [style*="position: fixed"], .print-hide { display: none !important; }
    body, #__next, [style*="background: #f5f5f3"] { background: white !important; color: black !important; }
    * { border-color: #ddd !important; box-shadow: none !important; background: white !important; }
    body, p, li, span, div { font-family: "Times New Roman", serif !important; font-size: 10pt !important; line-height: 1.3 !important; color: black !important; }
    h1 { font-size: 18pt !important; }
    h2 { font-size: 14pt !important; }
    .max-w-\[760px\], .max-w-\[680px\], [style*="max-width"] { max-width: 100% !important; margin: 0 auto !important; padding: 0.2in !important; }
    .grid, [style*="display: grid"] { display: block !important; }
    [style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
    [style*="borderBottom"] { margin-bottom: 0.5rem !important; padding-bottom: 0.25rem !important; }
    [style*="background: #fafafa"] { background: white !important; border: 1px solid #ccc !important; margin-bottom: 0.5rem !important; }
    .text-\[\#aaa\], .text-\[\#999\], [style*="color: #aaa"], [style*="color: #999"] { color: #333 !important; }
     { size: auto; margin: 0.5in; }
  }
  `}</style>
    </div>
  )

  // ── FORM ─────────────────────────────────────────────
  if (screen === "form") return (
    <div style={{ minHeight: "100vh", background: "#f5f5f3", fontFamily: "'Space Grotesk', sans-serif", color: "#111" }}>
      <Nav />
      <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
        <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.06" />
      </svg>
      <motion.div key="form" {...fade} style={{ maxWidth: "680px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem", position: "relative", zIndex: 1 }}>
        <motion.div variants={stagger} initial="initial" animate="animate">
          <motion.h2 variants={item} style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2rem", fontWeight: 700, marginBottom: "0.4rem" }}>
            CBC Values
          </motion.h2>
          <motion.p variants={item} style={{ fontSize: "0.82rem", color: "#999", marginBottom: "2.5rem" }}>
            Enter all values from your Complete Blood Count report — all fields required
          </motion.p>
          <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
            <div>
              <span style={lStyle}>Age <span style={{ textTransform: "none", letterSpacing: 0 }}>years</span></span>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="28" style={iStyle}
                onFocus={e => e.target.style.borderBottomColor = "#111"}
                onBlur={e => e.target.style.borderBottomColor = "#ddd"} />
            </div>
            <div>
              <span style={lStyle}>Gender</span>
              <div style={{ display: "flex", gap: "0.5rem", paddingTop: "0.25rem" }}>
                {["male","female"].map(g => (
                  <button key={g} onClick={() => setGender(g)} style={{ flex: 1, padding: "0.5rem", border: `1px solid ${gender === g ? "#111" : "#ddd"}`, background: gender === g ? "#111" : "transparent", color: gender === g ? "#f5f5f3" : "#999", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", borderRadius: "2px", transition: "all 0.2s" }}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
          <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.75rem", marginBottom: "2.5rem" }}>
            {FIELDS.map(f => (
              <motion.div key={f.key} variants={item}>
                <span style={lStyle}>{f.label} <span style={{ textTransform: "none", letterSpacing: 0, color: "#bbb" }}>{f.unit}</span></span>
                <input type="number" step="any" value={values[f.key] || ""} onChange={e => { setValues(v => ({ ...v, [f.key]: e.target.value })); setError("") }} placeholder="—" style={iStyle}
                  onFocus={e => e.target.style.borderBottomColor = "#111"}
                  onBlur={e => e.target.style.borderBottomColor = "#ddd"} />
              </motion.div>
            ))}
          </motion.div>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontSize: "0.82rem", color: "#111", marginBottom: "1.5rem", paddingLeft: "1rem", borderLeft: "2px solid #111" }}>
              {error}
            </motion.p>
          )}
          <motion.button variants={item} onClick={handleSubmit} style={{ width: "100%", padding: "1.1rem", background: "#111", color: "#f5f5f3", border: "none", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", borderRadius: "2px" }}>
            Analyze Report
          </motion.button>
          <p style={{ textAlign: "center", fontSize: "0.62rem", color: "#ccc", marginTop: "1rem", letterSpacing: "0.1em" }}>
            Second opinion only · Consult a physician before any health decisions
          </p>
        </motion.div>
      </motion.div>
    </div>
  )

  // ── LOADING ───────────────────────────────────────────
  if (screen === "loading") return (
    <div style={{ minHeight: "100vh", background: "#f5f5f3", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", padding: "2rem" }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        style={{ width: "36px", height: "36px", border: "2px solid #eee", borderTopColor: "#111", borderRadius: "50%", marginBottom: "2rem" }} />

      <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "1.8rem", fontWeight: 700, marginBottom: "1.75rem", textAlign: "center" }}>
        Analyzing
      </p>

      <div
        ref={stepsRef}
        style={{
          width: "100%", maxWidth: "420px",
          maxHeight: "none", overflowY: "visible",
          display: "flex", flexDirection: "column", gap: "0.5rem",
        }}
      >
        {visibleSteps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}
          >
            <span style={{
              fontSize: "0.65rem",
              color: step && (step.includes("complete") || step.includes("successfully")) ? "#111" : "#bbb",
              fontWeight: step && (step.includes("complete") || step.includes("successfully")) ? 700 : 400,
            }}>
              {step && (step.includes("complete") || step.includes("successfully")) ? "✓" : "→"}
            </span>
            <p style={{
              fontSize: "0.82rem",
              color: step && (step.includes("complete") || step.includes("successfully")) ? "#111" : "#888",
              fontWeight: step && (step.includes("complete") || step.includes("successfully")) ? 700 : 400,
              lineHeight: 1.4,
            }}>
              {step || ""}
            </p>
          </motion.div>
        ))}

        {visibleSteps.length < LOADING_STEPS.length && (
          <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}
            style={{ display: "flex", gap: "3px", paddingLeft: "1.3rem", marginTop: "0.25rem" }}>
            <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#bbb" }} />
            <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#bbb" }} />
            <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#bbb" }} />
          </motion.div>
        )}
      </div>
    </div>
  )

  // ── RESULT ────────────────────────────────────────────
  if (screen === "result" && result) {
    const l1   = result.layer1_infection
    const l2   = result.layer2_anemia
    const l3   = result.layer3_organ_stress
    const rx   = result.lifestyle_prescription
    const nutr = result.nutrition_data
    const p    = result.patient_profile

    const S: React.CSSProperties = { paddingBottom: "2.25rem", marginBottom: "2.25rem", borderBottom: "1px solid #eee" }
    const Label: React.CSSProperties = { fontSize: "0.65rem", color: "#aaa", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: "1rem", display: "block" }

    return (
      <div style={{ minHeight: "100vh", background: "#f5f5f3", fontFamily: "'Space Grotesk', sans-serif", color: "#111" }}>
        <Nav />
        <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
          <line x1="62%" y1="0" x2="38%" y2="100%" stroke="#111" strokeWidth="1" opacity="0.05" />
        </svg>

        {/* Print styles */}
        <style>{`
   pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:0.6}}
   print {
    nav, .no-print, svg, .fixed, [style*="position: fixed"], .print-hide { display: none !important; }
    body, #__next, [style*="background: #f5f5f3"] { background: white !important; color: black !important; }
    * { border-color: #ddd !important; box-shadow: none !important; background: white !important; }
    body, p, li, span, div { font-family: "Times New Roman", serif !important; font-size: 10pt !important; line-height: 1.3 !important; color: black !important; }
    h1 { font-size: 18pt !important; }
    h2 { font-size: 14pt !important; }
    .max-w-\[760px\], .max-w-\[680px\], [style*="max-width"] { max-width: 100% !important; margin: 0 auto !important; padding: 0.2in !important; }
    .grid, [style*="display: grid"] { display: block !important; }
    [style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
    [style*="borderBottom"] { margin-bottom: 0.5rem !important; padding-bottom: 0.25rem !important; }
    [style*="background: #fafafa"] { background: white !important; border: 1px solid #ccc !important; margin-bottom: 0.5rem !important; }
    .text-\[\#aaa\], .text-\[\#999\], [style*="color: #aaa"], [style*="color: #999"] { color: #333 !important; }
     { size: auto; margin: 0.5in; }
  }
  `}</style>

        <motion.div key="result" {...fade} style={{ maxWidth: "760px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem", position: "relative", zIndex: 1 }}>
          <motion.div variants={stagger} initial="initial" animate="animate">

            {/* Header */}
            <motion.div variants={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "3rem" }}>
              <div>
                <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  CDSS Report
                </p>
                <h1 style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2.2rem", fontWeight: 700 }}>
                  Analysis Complete
                </h1>
              </div>
              <div style={{ display: "flex", gap: "0.6rem" }} className="no-print">
                <button
                  onClick={() => window.print()}
                  style={{ padding: "0.6rem 1.2rem", background: "transparent", border: "1px solid #ddd", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", color: "#888", borderRadius: "2px" }}
                >
                  Print ↓
                </button>
                <button
                  onClick={reset}
                  style={{ padding: "0.6rem 1.2rem", background: "transparent", border: "1px solid #ddd", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", color: "#888", borderRadius: "2px" }}
                >
                  New →
                </button>
              </div>
            </motion.div>

            {/* Patient */}
            <motion.div variants={item} style={S}>
              <span style={Label}>Patient</span>
              <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2.5rem", fontWeight: 700 }}>
                {p.age} <span style={{ fontStyle: "italic", fontWeight: 400 }}>yrs</span>
                &nbsp;·&nbsp; {p.gender.toUpperCase()}
              </p>
            </motion.div>

            {/* Infection + Anemia */}
            <motion.div variants={item} style={{ ...S, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem" }}>
              <div>
                <span style={Label}>Infection · Layer 1</span>
                <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2.2rem", fontWeight: 700, marginBottom: "0.6rem" }}>
                  {l1.infection_detected ? "Detected" : "Clear"}
                </p>
                <p style={{ fontSize: "0.92rem", color: "#555", marginBottom: "0.4rem", lineHeight: 1.5 }}>
                  {l1.infection_type !== "None" ? l1.infection_type : "No active infection found"}
                </p>
                <p style={{ fontSize: "0.75rem", color: "#aaa" }}>
                  Risk: {l1.risk_level} · NLR {l1.nlr} · {l1.model_confidence}
                </p>
              </div>
              <div>
                <span style={Label}>Anemia · Layer 2</span>
                <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2.2rem", fontWeight: 700, marginBottom: "0.6rem" }}>
                  {l2.anemia_detected ? l2.anemia_type.replace(/_/g," ") : "Normal"}
                </p>
                <p style={{ fontSize: "0.75rem", color: "#aaa" }}>
                  Confidence: {l2.model_confidence}
                </p>
              </div>
            </motion.div>

            {/* Organ grid */}
            <motion.div variants={item} style={S}>
              <span style={Label}>
                Organ Stress · Layer 3 &nbsp;·&nbsp;
                <span style={{ color: "#111", fontWeight: 700 }}>{l3.alert_count} alert{l3.alert_count !== 1 ? "s" : ""}</span>
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.5rem" }}>
                {ORGANS.map(o => (
                  <div key={o.key} style={{ padding: "0.85rem 0.5rem", border: `1px solid ${l3[o.key] ? "#111" : "#e8e8e8"}`, textAlign: "center", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: l3[o.key] ? "#111" : "#ccc", background: l3[o.key] ? "#f0f0ee" : "transparent", borderRadius: "3px" }}>
                    {o.label}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Prescription */}
            <motion.div variants={item} style={S}>
              <span style={Label}>Prescription</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.5rem" }}>
                {[
                  { label: "Exercise",    data: rx.exercise_plan },
                  { label: "Meal Plan",   data: rx.meal_plan },
                  { label: "Environment", data: rx.environment_plan },
                ].map(c => (
                  <div key={c.label} style={{ background: "#fafafa", border: "1px solid #eee", borderRadius: "4px", padding: "1.1rem" }}>
                    <span style={{ ...Label, marginBottom: "0.6rem" }}>{c.label}</span>
                    <p style={{ fontSize: "0.95rem", fontWeight: 600, color: "#111", lineHeight: 1.6, marginBottom: "0.65rem" }}>
                      {c.data.english}
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "#999", lineHeight: 1.6, fontStyle: "italic" }}>
                      {c.data.hindi}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Warnings */}
            {rx.warnings?.length > 0 && (
              <motion.div variants={item} style={S}>
                <span style={Label}>Clinical Notes</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {rx.warnings.map((w: any, i: number) => (
                    <div key={i} style={{ borderLeft: "2px solid #111", paddingLeft: "1.1rem", paddingTop: "0.2rem", paddingBottom: "0.2rem" }}>
                      <p style={{ fontSize: "0.92rem", fontWeight: 700, color: "#111", marginBottom: "0.3rem", lineHeight: 1.5 }}>
                        {w.english.replace("INFO: ","").replace("WARNING: ","")}
                      </p>
                      <p style={{ fontSize: "0.8rem", color: "#aaa", fontStyle: "italic", lineHeight: 1.5 }}>{w.hindi}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Nutrition */}
            {nutr?.foods?.filter((f: any) => f.nutrients).length > 0 && (
              <motion.div variants={item} style={S}>
                <span style={Label}>Recommended Foods · USDA FoodData Central</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
                  {nutr.foods.filter((f: any) => f.nutrients).map((food: any, i: number) => (
                    <div key={i} style={{ border: "1px solid #eee", padding: "1.1rem", borderRadius: "3px", background: "#fafafa" }}>
                      <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "#111", marginBottom: "0.75rem" }}>{food.food}</p>
                      {Object.entries(food.nutrients).slice(0,5).map(([k,v]) => (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                          <span style={{ fontSize: "0.72rem", color: "#bbb" }}>{k}</span>
                          <span style={{ fontSize: "0.72rem", color: "#777", fontWeight: 600 }}>{v as string}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.p variants={item} style={{ textAlign: "center", fontSize: "0.65rem", color: "#ccc", letterSpacing: "0.1em" }}>
              COET Akola · Second opinion only · Consult a qualified physician
            </motion.p>
          </motion.div>
        </motion.div>
      </div>
    )
  }

  // ── HOW IT WORKS ─────────────────────────────────────
  if (screen === "tech") return (
    <div style={{ minHeight: "100vh", background: "#f5f5f3", fontFamily: "'Space Grotesk', sans-serif", color: "#111" }}>
      <Nav />
      <motion.div key="tech" {...fade} style={{ maxWidth: "720px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem" }}>
        <motion.div variants={stagger} initial="initial" animate="animate">
          <motion.h2 variants={item} style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2rem", fontWeight: 700, marginBottom: "0.4rem" }}>
            How CDSS Works
          </motion.h2>
          <motion.p variants={item} style={{ fontSize: "0.88rem", color: "#888", marginBottom: "3rem", lineHeight: 1.7 }}>
            Three real global medical datasets. Three trained ML models. Here is exactly what happens when you submit your blood report.
          </motion.p>

          <motion.div variants={item} style={{ marginBottom: "3rem" }}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "1.25rem" }}>The Three Datasets</p>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
              {DATASETS.map((d,i) => (
                <button key={i} onClick={() => setActiveDataset(i)} style={{ padding: "0.4rem 1rem", borderRadius: "2px", border: `1px solid ${activeDataset === i ? "#111" : "#ddd"}`, background: activeDataset === i ? "#111" : "transparent", color: activeDataset === i ? "#f5f5f3" : "#888", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                  {d.name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeDataset} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
                style={{ border: "1px solid #e8e8e8", borderRadius: "4px", padding: "1.75rem", background: "#fff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div>
                    <p style={{ fontSize: "1.1rem", fontWeight: 700 }}>{DATASETS[activeDataset].name}</p>
                    <p style={{ fontSize: "0.75rem", color: "#aaa" }}>{DATASETS[activeDataset].source} · {DATASETS[activeDataset].records}</p>
                  </div>
                  <span style={{ border: "1px solid #e8e8e8", borderRadius: "2px", padding: "0.25rem 0.75rem", fontSize: "0.7rem", fontWeight: 700, color: "#888" }}>
                    {DATASETS[activeDataset].purpose}
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  <div>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>What it is</p>
                    <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.7 }}>{DATASETS[activeDataset].what}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>Why we used it</p>
                    <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.7 }}>{DATASETS[activeDataset].why}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <motion.div variants={item} style={{ marginBottom: "3rem" }}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "1.25rem" }}>The Three ML Layers</p>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
              {LAYERS.map((l,i) => (
                <button key={i} onClick={() => setActiveLayer(i)} style={{ padding: "0.4rem 1rem", borderRadius: "2px", border: `1px solid ${activeLayer === i ? "#111" : "#ddd"}`, background: activeLayer === i ? "#111" : "transparent", color: activeLayer === i ? "#f5f5f3" : "#888", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                  Layer {l.number}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeLayer} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
                style={{ border: "1px solid #e8e8e8", borderRadius: "4px", padding: "1.75rem", background: "#fff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div>
                    <p style={{ fontSize: "0.7rem", color: "#aaa", marginBottom: "0.2rem" }}>Layer {LAYERS[activeLayer].number}</p>
                    <p style={{ fontSize: "1.2rem", fontWeight: 700 }}>{LAYERS[activeLayer].name}</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {[{ l: "Model", v: LAYERS[activeLayer].model },{ l: "Accuracy", v: LAYERS[activeLayer].accuracy },{ l: "Features", v: LAYERS[activeLayer].features }].map(tag => (
                      <div key={tag.l} style={{ border: "1px solid #e8e8e8", borderRadius: "2px", padding: "0.3rem 0.7rem", textAlign: "center" }}>
                        <p style={{ fontSize: "0.58rem", color: "#aaa", textTransform: "uppercase", letterSpacing: "0.08em" }}>{tag.l}</p>
                        <p style={{ fontSize: "0.82rem", fontWeight: 700 }}>{tag.v}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  <div>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>How it works</p>
                    <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.7 }}>{LAYERS[activeLayer].how}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>What it returns</p>
                    <p style={{ fontSize: "0.88rem", color: "#333", lineHeight: 1.7 }}>{LAYERS[activeLayer].output}</p>
                    <p style={{ fontSize: "0.72rem", color: "#bbb", marginTop: "0.75rem" }}>Training: {LAYERS[activeLayer].records} · {LAYERS[activeLayer].dataset}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <motion.div variants={item}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "1.25rem" }}>Complete Flow</p>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {[
                { step: "1", label: "Enter CBC values",        sub: "13 blood parameters from your report" },
                { step: "2", label: "Feature Engineering",     sub: "NLR · Mentzer Index · WHO threshold · Gender encoding" },
                { step: "3", label: "Layer 1 — Infection",     sub: "Random Forest on CBCovid19EC patterns" },
                { step: "4", label: "Layer 2 — Anemia",        sub: "Decision Tree with Mentzer Index and LabQAR thresholds" },
                { step: "5", label: "Layer 3 — Organ Stress",  sub: "11 Logistic Regression models in parallel" },
                { step: "6", label: "Prescription Generated",  sub: "Priority-ordered advice in English and Hindi" },
                { step: "7", label: "USDA Nutrition Fetched",  sub: "Live food nutrient data for your condition" },
                { step: "8", label: "Report returned",         sub: "Complete result in 2 to 5 seconds" },
              ].map((s, i, arr) => (
                <div key={i} style={{ display: "flex", gap: "1rem" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "#111", color: "#f5f5f3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 800, flexShrink: 0 }}>
                      {s.step}
                    </div>
                    {i < arr.length - 1 && <div style={{ width: "1px", height: "36px", background: "#eee", margin: "0.2rem 0" }} />}
                  </div>
                  <div style={{ paddingTop: "0.25rem" }}>
                    <p style={{ fontSize: "0.92rem", fontWeight: 700, color: "#111" }}>{s.label}</p>
                    <p style={{ fontSize: "0.78rem", color: "#aaa", marginBottom: "0.5rem" }}>{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )

  // ── ABOUT ────────────────────────────────────────────
  if (screen === "about") return (
    <div style={{ minHeight: "100vh", background: "#f5f5f3", fontFamily: "'Space Grotesk', sans-serif", color: "#111" }}>
      <Nav />
      <motion.div key="about" {...fade} style={{ maxWidth: "680px", margin: "0 auto", padding: "2.5rem 1.5rem 5rem" }}>
        <motion.div variants={stagger} initial="initial" animate="animate">
          <motion.h2 variants={item} style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "2rem", fontWeight: 700, marginBottom: "0.4rem" }}>
            About CDSS
          </motion.h2>
          <motion.p variants={item} style={{ fontSize: "0.88rem", color: "#888", marginBottom: "3rem", lineHeight: 1.7 }}>
            Built by a team of four final year Computer Science students at COET Akola. The goal — no patient in India should look at a blood report and feel lost.
          </motion.p>
          <motion.div variants={item} style={{ border: "1px solid #e8e8e8", borderRadius: "4px", padding: "1.5rem", background: "#fff", marginBottom: "2.5rem" }}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "0.75rem" }}>Mission</p>
            <p style={{ fontFamily: "'Playfair Display','Georgia',serif", fontSize: "1.1rem", fontStyle: "italic", color: "#111", marginBottom: "0.75rem" }}>
              "Intelligence over Ink"
            </p>
            <p style={{ fontSize: "0.88rem", color: "#555", lineHeight: 1.75 }}>
              India has a doctor-to-patient ratio of 1:1456. Millions receive blood reports they cannot interpret. CDSS uses three global medical datasets and six trained ML models to give any patient a clinical second opinion in their own language.
            </p>
          </motion.div>
          <motion.div variants={item} style={{ marginBottom: "2.5rem" }}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "1.25rem" }}>The Team</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              {TEAM.map((member, i) => (
                <div key={i} style={{ border: "1px solid #e8e8e8", borderRadius: "4px", padding: "1.25rem", background: "#fff" }}>
                  <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#f0f0ee", border: "1px solid #e8e8e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", fontWeight: 800, color: "#555", marginBottom: "0.75rem" }}>
                    {member.name.charAt(0)}
                  </div>
                  <p style={{ fontSize: "0.92rem", fontWeight: 700, marginBottom: "0.2rem" }}>{member.name}</p>
                  <p style={{ fontSize: "0.75rem", color: "#aaa", marginBottom: "0.6rem" }}>{member.role}</p>
                  <a href={member.linkedin} target="_blank" rel="noreferrer" style={{ fontSize: "0.7rem", color: "#111", fontWeight: 600, textDecoration: "none", letterSpacing: "0.05em" }}>
                    LinkedIn →
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div variants={item} style={{ border: "1px solid #e8e8e8", borderRadius: "4px", padding: "1.5rem", background: "#fff", marginBottom: "1.5rem" }}>
            <p style={{ fontSize: "0.62rem", letterSpacing: "0.3em", color: "#aaa", textTransform: "uppercase", marginBottom: "1rem" }}>Project Details</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
              {[
                { l: "Institution",   v: "COET Akola" },
                { l: "Department",    v: "Computer Science & Engg" },
                { l: "Academic Year", v: "2025–26" },
                { l: "Frontend",      v: "cdss.symbianslab.com" },
                { l: "Backend API",   v: "cdss-d40n.onrender.com" },
              ].map(it => (
                <div key={it.l}>
                  <p style={{ fontSize: "0.62rem", color: "#aaa", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.2rem" }}>{it.l}</p>
                  <p style={{ fontSize: "0.88rem", fontWeight: 600 }}>{it.v}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.a variants={item} href="https://github.com/sudnyesh-nehare/CDSS" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#111", color: "#f5f5f3", borderRadius: "2px", padding: "0.9rem", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none", letterSpacing: "0.15em", textTransform: "uppercase" }}>
            View on GitHub →
          </motion.a>
        </motion.div>
      </motion.div>
    </div>
  )

  return null
}
