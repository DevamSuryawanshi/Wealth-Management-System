"use client";
import { useState, useRef, useEffect } from "react";
import AppShell from "../components/AppShell";
import { calculateBuffettMethodologyScore, MAX_SCORE } from "./scoring";

// ---------------------------------------------------------------------------
// Design tokens — match existing project styling from onboarding/page.js
// ---------------------------------------------------------------------------

<<<<<<< HEAD
const inputStyle = {
=======
const scoringCriteria = [
  { label: "ROE", pts: 25, desc: "Sustained return on equity", color: "#22C55E" },
  { label: "Debt/Equity", pts: 20, desc: "Financial strength", color: "#3B82F6" },
  { label: "Earnings Growth", pts: 20, desc: "5-year EPS CAGR", color: "#A855F7" },
  { label: "Valuation (PEG)", pts: 15, desc: "P/E vs growth rate", color: "#06B6D4" },
  { label: "Promoter Holding", pts: 10, desc: "Skin in the game", color: "#F59E0B" },
  { label: "Revenue Growth", pts: 10, desc: "Business expansion", color: "#F97316" },
];

const ratingBands = [
  { range: "80–100", label: "Strong Buy", color: "#22C55E", bg: "rgba(34,197,94,0.1)", desc: "Exceptional business at a fair price" },
  { range: "65–79", label: "Buy", color: "#3B82F6", bg: "rgba(59,130,246,0.1)", desc: "Good business, worth accumulating" },
  { range: "50–64", label: "Hold", color: "#F59E0B", bg: "rgba(245,158,11,0.1)", desc: "Decent but not compelling" },
  { range: "0–49", label: "Avoid", color: "#DC2626", bg: "rgba(220,38,38,0.1)", desc: "Does not meet Buffett's standards" },
];

const investorGuidance = {
  Conservative: {
    focus: ["Low Debt", "Margin of Safety", "Long-term Thinking"],
    avoid: "High-growth stocks with P/E > 20x",
    strategy: "Focus on dividend-paying large-caps with ROE > 15% and D/E < 0.5. FMCG and Power sectors suit you best.",
    color: "#3B82F6",
  },
  Balanced: {
    focus: ["Economic Moat", "Return on Equity", "Earnings Growth"],
    avoid: "Speculative micro-caps and high-debt cyclicals",
    strategy: "Mix of quality large-caps and select mid-caps. Look for PEG ≤ 1.5 with ROE > 18%. IT and FMCG are your core.",
    color: "#F59E0B",
  },
  "Wealth Builder": {
    focus: ["Return on Equity", "Earnings Growth", "Economic Moat"],
    avoid: "Low-ROE businesses and dividend traps",
    strategy: "Long-horizon compounders with ROE > 20% and EPS CAGR > 15%. Banking and IT quality names. Hold for 7–10 years.",
    color: "#A855F7",
  },
  "Aggressive Growth": {
    focus: ["Earnings Growth", "Economic Moat", "Return on Equity"],
    avoid: "Slow-growth defensives and low-ROE value traps",
    strategy: "High-conviction bets on quality compounders. PEG up to 2x acceptable if moat is wide and growth is 20%+. Microfinance and mid-cap IT.",
    color: "#22C55E",
  },
};

const INIT_FORM = {
  companyName: "",
  q1: "", q2: "", q3: "",
  q4: "", q5: "",
  roe: "", ownerEarnings: "", profitMargins: "",
  intrinsicValue: "", marketPrice: "", q10: "",
};

const TOOLTIPS = {
  q1: { why: "Buffett only invests in businesses he can fully understand. If you can't explain how it makes money in one sentence, he won't touch it.", good: "Yes — the business model is simple, predictable, and easy to explain." },
  q2: { why: "Consistent history proves the business model works across economic cycles, not just in good times.", good: "Yes — stable or growing revenues and profits over 5–10 years with no major disruptions." },
  q3: { why: "Buffett buys businesses he'd be comfortable holding for 20 years. The industry must have durable tailwinds.", good: "Yes — the industry is growing and the company has structural advantages that will persist." },
  q4: { why: "Rational managers allocate capital to its highest-return use — buybacks when cheap, reinvestment when ROE is high, dividends when neither applies.", good: "Yes — management has a clear, consistent capital allocation track record." },
  q5: { why: "Buffett values managers who report bad news as clearly as good news. Candour builds trust and signals integrity.", good: "Yes — annual reports acknowledge mistakes, explain failures, and set realistic expectations." },
  roe: { why: "ROE is Buffett's primary measure of management quality. It shows how much profit is generated per rupee of shareholder equity.", good: "≥ 20% sustained over 5 years without excessive debt is exceptional." },
  ownerEarnings: { why: "Owner Earnings = Net Profit + Depreciation − Capex. Buffett considers this the true cash a business generates for its owners.", good: "Positive and growing year-on-year. Higher is better." },
  profitMargins: { why: "High and stable margins signal pricing power and a strong moat. Buffett avoids commodity businesses with thin, volatile margins.", good: "≥ 20% net margin is excellent. ≥ 15% is strong. Below 10% is a concern." },
  intrinsicValue: { why: "Intrinsic value is what the business is truly worth based on future cash flows. Buffett never pays more than this.", good: "Enter your estimated fair value per share based on DCF or earnings power." },
  marketPrice: { why: "Margin of Safety = buying below intrinsic value. The gap between price and value is your protection against being wrong.", good: "A 20–30%+ discount to intrinsic value is Buffett's preferred entry zone." },
  q10: { why: "This is the final Buffett test. Even a perfect business is a bad investment at the wrong price. Margin of safety is non-negotiable.", good: "Yes — current market price is at least 20% below your intrinsic value estimate." },
};

function calcAssessmentScore(f) {
  const yesPartialNo = (v) => v === "Yes" ? 10 : v === "Partially" ? 5 : 0;
  const business = yesPartialNo(f.q1) + yesPartialNo(f.q2) + yesPartialNo(f.q3);
  const management = yesPartialNo(f.q4) + yesPartialNo(f.q5);
  const roe = Number(f.roe);
  const roeScore = roe >= 20 ? 15 : roe >= 15 ? 10 : roe >= 10 ? 5 : 0;
  const pm = Number(f.profitMargins);
  const pmScore = pm >= 20 ? 15 : pm >= 15 ? 10 : pm >= 10 ? 5 : 0;
  const financial = roeScore + pmScore;
  const valueScore = f.q10 === "Yes" ? 20 : f.q10 === "Not Sure" ? 10 : 0;
  const total = business + management + financial + valueScore;

  // Margin of Safety
  const iv = Number(f.intrinsicValue);
  const mp = Number(f.marketPrice);
  const mos = iv > 0 && mp > 0 ? ((iv - mp) / iv) * 100 : null;
  const mosLabel = mos === null ? null : mos >= 30 ? "Excellent Buying Opportunity" : mos >= 15 ? "Good Buying Opportunity" : mos >= 0 ? "Average Buying Opportunity" : "Overvalued — No Margin of Safety";
  const mosColor = mos === null ? "#A1A1AA" : mos >= 30 ? "#22C55E" : mos >= 15 ? "#84CC16" : mos >= 0 ? "#F59E0B" : "#DC2626";

  // Strengths & Weaknesses detail
  const strengths = [];
  const weaknesses = [];
  if (f.q1 === "Yes") strengths.push("Business model is simple and understandable");
  else if (f.q1 === "No") weaknesses.push("Business model is complex — outside Buffett's circle of competence");
  if (f.q2 === "Yes") strengths.push("Consistent operating history demonstrates resilience");
  else if (f.q2 === "No") weaknesses.push("Inconsistent operating history — earnings are unpredictable");
  if (f.q3 === "Yes") strengths.push("Favorable long-term industry prospects");
  else if (f.q3 === "No") weaknesses.push("Long-term prospects are uncertain or declining");
  if (f.q4 === "Yes") strengths.push("Management demonstrates rational capital allocation");
  else if (f.q4 === "No") weaknesses.push("Management capital allocation appears irrational");
  if (f.q5 === "Yes") strengths.push("Management is candid and transparent with shareholders");
  else if (f.q5 === "No") weaknesses.push("Management lacks transparency — a red flag for Buffett");
  if (roe >= 20) strengths.push(`Exceptional ROE of ${roe}% — well above Buffett's 15% threshold`);
  else if (roe < 12) weaknesses.push(`ROE of ${roe}% is below Buffett's minimum threshold of 15%`);
  if (pm >= 20) strengths.push(`Strong profit margins of ${pm}% indicate pricing power`);
  else if (pm < 10) weaknesses.push(`Thin profit margins of ${pm}% suggest weak competitive position`);
  if (f.q10 === "Yes") strengths.push("Available at a significant discount to intrinsic value");
  else if (f.q10 === "No") weaknesses.push("No margin of safety — stock is at or above intrinsic value");

  // Final summary
  const summary = total >= 80
    ? `This company is a strong Buffett-grade investment. It operates a simple, understandable business with a consistent track record and favorable long-term prospects. Management is rational and transparent. With an ROE of ${roe}% and profit margins of ${pm}%, the financial fundamentals are excellent. The stock is available at a discount to intrinsic value, providing the margin of safety Buffett demands. This is the type of wonderful company at a fair price that Buffett has built his career on.`
    : total >= 65
    ? `This company meets most of Buffett's investment criteria and represents a good investment opportunity. The business fundamentals are solid, though some areas need monitoring. With an ROE of ${roe}% and profit margins of ${pm}%, the financial profile is respectable. There are minor concerns in the weaker-scoring areas that should be reviewed before committing significant capital. Overall, this aligns reasonably well with Buffett's principles.`
    : total >= 50
    ? `This company passes some of Buffett's tests but falls short in key areas. An ROE of ${roe}% and profit margins of ${pm}% are below the standards Buffett typically demands. The business may be decent but lacks the exceptional quality Buffett seeks. If already owned, hold and monitor. As a new investment, wait for either the price to fall significantly or the fundamentals to improve before buying.`
    : `This company fails multiple Buffett criteria and does not meet his investment standards. With an ROE of ${roe}% and profit margins of ${pm}%, the financial fundamentals are weak. Buffett would avoid this business entirely until there is clear evidence of a fundamental turnaround. The risk of permanent capital loss outweighs any potential upside at this stage.`;

  return {
    total, business, management, financial, valueScore,
    breakdown: [
      { label: "Business Tenets", score: business, max: 30, color: "#22C55E" },
      { label: "Management Tenets", score: management, max: 20, color: "#3B82F6" },
      { label: "Financial Tenets", score: financial, max: 30, color: "#A855F7" },
      { label: "Value Tenets", score: valueScore, max: 20, color: "#F59E0B" },
    ],
    rating: total >= 80 ? "Strong Buy" : total >= 65 ? "Buy" : total >= 50 ? "Hold" : "Avoid",
    ratingEmoji: total >= 80 ? "🟢" : total >= 65 ? "🟢" : total >= 50 ? "🟡" : "🔴",
    ratingColor: total >= 80 ? "#22C55E" : total >= 65 ? "#3B82F6" : total >= 50 ? "#F59E0B" : "#DC2626",
    ratingBg: total >= 80 ? "rgba(34,197,94,0.1)" : total >= 65 ? "rgba(59,130,246,0.1)" : total >= 50 ? "rgba(245,158,11,0.1)" : "rgba(220,38,38,0.1)",
    advice: total >= 80
      ? "This company passes Buffett's core tests. Strong business fundamentals, trustworthy management, healthy financials, and available at a discount. Worth serious consideration."
      : total >= 65
      ? "A good business with most Buffett criteria met. Minor concerns exist — review the weaker areas before committing capital."
      : total >= 50
      ? "Mediocre on Buffett's checklist. Hold if already owned, but not a compelling new investment at this time."
      : "This company fails multiple Buffett criteria. Avoid until fundamentals improve significantly.",
    strengths, weaknesses, mos, mosLabel, mosColor, summary,
  };
}

const fieldStyle = {
>>>>>>> 1bc1979 (feat: enhance Warren Buffett methodology and add watchlist feature)
  background: "#1C2128",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#ffffff",
  borderRadius: "10px",
  padding: "12px 14px",
  fontSize: "14px",
  width: "100%",
  outline: "none",
  transition: "border-color 0.15s",
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: "500",
  color: "#A1A1AA",
  display: "block",
  marginBottom: "8px",
};

<<<<<<< HEAD
const sectionHeaderStyle = {
  fontSize: "11px",
  fontWeight: "600",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#D4AF37",
  marginBottom: "16px",
};

const cardStyle = {
  background: "#161B22",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "16px",
  padding: "24px",
};

const errorStyle = {
  fontSize: "12px",
  color: "#DC2626",
  marginTop: "6px",
};

const requiredStar = {
  color: "#DC2626",
  marginLeft: "2px",
};
=======
function Tooltip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex items-center ml-1.5" style={{ verticalAlign: "middle" }}>
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        style={{ color: "#A1A1AA", lineHeight: 1, background: "none", border: "none", cursor: "pointer", padding: 0 }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </button>
      {show && (
        <div
          className="absolute z-50 w-64 rounded-xl p-3 text-xs leading-relaxed"
          style={{
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#1C2128",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#A1A1AA",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            pointerEvents: "none",
          }}
        >
          <p className="font-semibold mb-1" style={{ color: "#D4AF37" }}>Why Buffett cares</p>
          <p className="mb-2">{text.why}</p>
          <p className="font-semibold mb-1" style={{ color: "#22C55E" }}>Good answer looks like</p>
          <p>{text.good}</p>
        </div>
      )}
    </span>
  );
}

function SectionCard({ title, icon, color, bg, border, children }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: "#161B22", border: `1px solid ${border}` }}>
      <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: bg }}>
        <span className="text-lg">{icon}</span>
        <p className="text-sm font-semibold" style={{ color }}>{title}</p>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function DropdownField({ label, value, onChange, options, tooltip }) {
  return (
    <div>
      <label style={labelStyle}>
        {label}{tooltip && <Tooltip text={tooltip} />}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...fieldStyle, cursor: "pointer" }}
        onFocus={(e) => { e.target.style.borderColor = "rgba(34,197,94,0.5)"; }}
        onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
      >
        <option value="" style={{ background: "#1C2128" }}>Select an answer</option>
        {options.map((o) => <option key={o} value={o} style={{ background: "#1C2128" }}>{o}</option>)}
      </select>
    </div>
  );
}

function NumberField({ label, value, onChange, placeholder, prefix, suffix, tooltip }) {
  return (
    <div>
      <label style={labelStyle}>
        {label}{tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: "#A1A1AA" }}>{prefix}</span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ ...fieldStyle, paddingLeft: prefix ? "28px" : "14px", paddingRight: suffix ? "36px" : "14px" }}
          onFocus={(e) => { e.target.style.borderColor = "rgba(34,197,94,0.5)"; }}
          onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: "#A1A1AA" }}>{suffix}</span>
        )}
      </div>
    </div>
  );
}

export default function WarrenBuffettMethodology() {
  const { profile } = useUser();
  const [expanded, setExpanded] = useState(null);
  const [activeTab, setActiveTab] = useState("principles");
  const [form, setForm] = useState(INIT_FORM);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState([]);
  const [watchlistMsg, setWatchlistMsg] = useState("");
>>>>>>> 1bc1979 (feat: enhance Warren Buffett methodology and add watchlist feature)

// ---------------------------------------------------------------------------
// Section definitions — maps to the 4 Buffett tenets
// ---------------------------------------------------------------------------

<<<<<<< HEAD
const SECTIONS = [
  {
    key: "business",
    title: "Business Tenets",
    icon: "🏢",
    description: "Evaluate the fundamental nature of the business",
    fields: [
      { name: "simpleUnderstandable", label: "Is the business simple and understandable?", type: "select", options: ["Yes", "No", "Partially"] },
      { name: "consistentHistory", label: "Does the business have a consistent operating history?", type: "select", options: ["Yes", "No", "Partially"] },
      { name: "favorableProspects", label: "Does the business have favorable long-term prospects?", type: "select", options: ["Yes", "No", "Partially"] },
    ],
  },
  {
    key: "management",
    title: "Management Tenets",
    icon: "👔",
    description: "Assess the quality and integrity of leadership",
    fields: [
      { name: "rationalManagement", label: "Is management rational?", type: "select", options: ["Yes", "No", "Partially"] },
      { name: "candidManagement", label: "Is management candid with shareholders?", type: "select", options: ["Yes", "No", "Partially"] },
    ],
  },
  {
    key: "financial",
    title: "Financial Tenets",
    icon: "📊",
    description: "Analyze the company\u2019s financial health",
    fields: [
      { name: "roe", label: "Return on Equity (ROE)", type: "number", placeholder: "Example: 24", suffix: "%", min: 0, max: 100 },
      { name: "ownerEarnings", label: "Owner Earnings", type: "autocomplete", options: ["Excellent", "Good", "Average", "Poor"], placeholder: "Search or type..." },
      { name: "profitMargins", label: "Profit Margins", type: "number", placeholder: "Example: 28", suffix: "%", min: 0, max: 100 },
    ],
  },
  {
    key: "value",
    title: "Value Tenets",
    icon: "💎",
    description: "Determine if the price is right",
    fields: [
      { name: "intrinsicValue", label: "Intrinsic Value", type: "number", placeholder: "Example: 2500", prefix: "₹", min: 0 },
      { name: "marginOfSafety", label: "Can the company be purchased at a significant discount to its intrinsic value?", type: "select", options: ["Yes", "No", "Not Sure"] },
    ],
  },
];

// ---------------------------------------------------------------------------
// AutocompleteInput — searchable dropdown for Owner Earnings
// ---------------------------------------------------------------------------
=======
  function handleAddToWatchlist() {
    if (!result) return;
    const entry = {
      id: Date.now(),
      companyName: form.companyName || "Unnamed Company",
      score: result.total,
      rating: result.rating,
      ratingColor: result.ratingColor,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    };
    const existing = JSON.parse(localStorage.getItem("wm_watchlist") || "[]");
    const alreadyExists = existing.some((e) => e.companyName.toLowerCase() === entry.companyName.toLowerCase());
    if (alreadyExists) { setWatchlistMsg("already"); return; }
    localStorage.setItem("wm_watchlist", JSON.stringify([entry, ...existing]));
    setWatchlistMsg("added");
  }

  function handleAnalyze() {
    const missing = [];
    if (!form.companyName) missing.push("Company Name");
    if (!form.q1) missing.push("Q1: Simple & understandable");
    if (!form.q2) missing.push("Q2: Consistent operating history");
    if (!form.q3) missing.push("Q3: Favorable long-term prospects");
    if (!form.q4) missing.push("Q4: Rational management");
    if (!form.q5) missing.push("Q5: Candid with shareholders");
    if (!form.roe) missing.push("ROE (%)");
    if (!form.ownerEarnings) missing.push("Owner Earnings");
    if (!form.profitMargins) missing.push("Profit Margins (%)");
    if (!form.intrinsicValue) missing.push("Intrinsic Value");
    if (!form.marketPrice) missing.push("Current Market Price");
    if (!form.q10) missing.push("Q10: Discount to intrinsic value");
    if (missing.length > 0) { setErrors(missing); setResult(null); return; }
    setErrors([]);
    setResult(calcAssessmentScore(form));
  }

  function handleReset() {
    setForm(INIT_FORM);
    setResult(null);
    setErrors([]);
    setWatchlistMsg("");
  }
>>>>>>> 1bc1979 (feat: enhance Warren Buffett methodology and add watchlist feature)

function AutocompleteInput({ value, onChange, options, placeholder, onFocus: extOnFocus, onBlur: extOnBlur, hasError }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(value || "");
  const ref = useRef(null);

  // Sync external value changes
  useEffect(() => { setSearch(value || ""); }, [value]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = options.filter((o) => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={(e) => {
          setOpen(true);
          e.target.style.borderColor = hasError ? "#DC2626" : "#22C55E50";
          extOnFocus?.();
        }}
        onBlur={(e) => {
          // Delay close so click on option registers
          setTimeout(() => setOpen(false), 150);
          e.target.style.borderColor = hasError ? "#DC262680" : "rgba(255,255,255,0.1)";
          extOnBlur?.();
        }}
        placeholder={placeholder}
        style={{
          ...inputStyle,
          borderColor: hasError ? "#DC262680" : undefined,
        }}
      />
      {open && filtered.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            background: "#1C2128",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "10px",
            overflow: "hidden",
            zIndex: 50,
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
        >
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setSearch(opt);
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 text-sm transition-colors"
              style={{
                color: search === opt ? "#22C55E" : "#ffffff",
                background: search === opt ? "rgba(34,197,94,0.08)" : "transparent",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = search === opt ? "rgba(34,197,94,0.08)" : "transparent"; }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScoreBreakdownBar — reusable bar for the results breakdown
// ---------------------------------------------------------------------------

function ScoreBreakdownBar({ label, pts, max }) {
  const pct = (pts / max) * 100;
  const barColor = pct >= 75 ? "#22C55E" : pct >= 50 ? "#3B82F6" : pct >= 25 ? "#F59E0B" : "#DC2626";
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-white">{label}</span>
        <span className="text-xs font-semibold text-white">{pts}/{max}</span>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page Component
// ---------------------------------------------------------------------------

export default function WarrenBuffettMethodology() {
  // Form state — one field per question
  const [form, setForm] = useState({
    simpleUnderstandable: "",
    consistentHistory: "",
    favorableProspects: "",
    rationalManagement: "",
    candidManagement: "",
    roe: "",
    ownerEarnings: "",
    profitMargins: "",
    intrinsicValue: "",
    marginOfSafety: "",
  });

  // Track which fields have been interacted with (for validation display)
  const [touched, setTouched] = useState({});

  // Score result (null until "Analyze" is clicked)
  const [result, setResult] = useState(null);

  // Ref for scrolling to results
  const resultRef = useRef(null);

  // --- Helpers ---

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear result when form changes
    if (result) setResult(null);
  };

  const touch = (key) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  /** Validate a single field — returns error message or null */
  function getError(field) {
    const val = form[field.name];

    if (field.type === "select") {
      if (!val) return "Please select an option";
    } else if (field.type === "number") {
      if (val === "" || val === undefined || val === null) return "This field is required";
      const num = Number(val);
      if (isNaN(num)) return "Please enter a valid number";
      if (field.min !== undefined && num < field.min) return `Minimum value is ${field.min}`;
      if (field.max !== undefined && num > field.max) return `Maximum value is ${field.max}`;
    } else if (field.type === "autocomplete") {
      if (!val || val.trim() === "") return "Please select or enter a value";
    }

    return null;
  }

  /** Check if entire form is valid */
  const allFields = SECTIONS.flatMap((s) => s.fields);
  const isFormValid = allFields.every((f) => getError(f) === null);

  /** Handle form submission */
  function handleAnalyze() {
    // Touch all fields to trigger validation display
    const allTouched = {};
    allFields.forEach((f) => { allTouched[f.name] = true; });
    setTouched(allTouched);

    if (!isFormValid) return;

    const scoreResult = calculateBuffettMethodologyScore(form);
    setResult(scoreResult);

    // Scroll to results after a brief delay for render
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  // --- Render ---

  return (
    <AppShell pageTitle="Warren Buffett Methodology" pageSubtitle="Analyze a company using Warren Buffett's investment principles">
      <div className="px-6 py-6 max-w-4xl mx-auto space-y-6">

        {/* Intro Card */}
        <div
          className="rounded-xl p-5"
          style={{ background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.12)" }}
        >
          <div className="flex items-start gap-3">
            <span className="text-lg mt-0.5" style={{ color: "#D4AF37" }}>&ldquo;</span>
            <div>
              <p className="text-sm leading-relaxed italic text-white">
                The key to investing is not assessing how much an industry is going to affect society,
                or how much it will grow, but rather determining the competitive advantage of any given company
                and, above all, the durability of that advantage.
              </p>
              <p className="text-xs mt-2 font-medium" style={{ color: "#D4AF37" }}>— Warren Buffett</p>
            </div>
          </div>
        </div>

        {/* Section Cards */}
        {SECTIONS.map((section) => (
          <div key={section.key} style={cardStyle}>
            {/* Section Header */}
            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-lg">{section.icon}</span>
              <p style={sectionHeaderStyle} className="mb-0">{section.title}</p>
            </div>
            <p className="text-xs mb-5" style={{ color: "#A1A1AA" }}>{section.description}</p>

            {/* Fields */}
            <div className="space-y-5">
              {section.fields.map((field) => {
                const error = getError(field);
                const showError = touched[field.name] && error;

                return (
                  <div key={field.name}>
                    {/* Label */}
                    <label style={labelStyle}>
                      {field.label}
                      <span style={requiredStar}>*</span>
                    </label>

                    {/* Select Dropdown */}
                    {field.type === "select" && (
                      <select
                        value={form[field.name]}
                        onChange={(e) => set(field.name, e.target.value)}
                        onFocus={(e) => {
                          touch(field.name);
                          e.target.style.borderColor = showError ? "#DC2626" : "#22C55E50";
                        }}
                        onBlur={(e) => {
                          touch(field.name);
                          e.target.style.borderColor = showError ? "#DC262680" : "rgba(255,255,255,0.1)";
                        }}
                        style={{
                          ...inputStyle,
                          cursor: "pointer",
                          color: form[field.name] ? "#ffffff" : "#A1A1AA",
                          borderColor: showError ? "#DC262680" : undefined,
                        }}
                      >
                        <option value="" style={{ background: "#1C2128", color: "#A1A1AA" }}>Select an option</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt} style={{ background: "#1C2128", color: "#ffffff" }}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {/* Number Input */}
                    {field.type === "number" && (
                      <div style={{ position: "relative" }}>
                        {field.prefix && (
                          <span
                            style={{
                              position: "absolute",
                              left: "14px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              color: "#A1A1AA",
                              fontSize: "14px",
                              pointerEvents: "none",
                            }}
                          >
                            {field.prefix}
                          </span>
                        )}
                        <input
                          type="number"
                          value={form[field.name]}
                          onChange={(e) => set(field.name, e.target.value)}
                          onFocus={(e) => {
                            touch(field.name);
                            e.target.style.borderColor = showError ? "#DC2626" : "#22C55E50";
                          }}
                          onBlur={(e) => {
                            touch(field.name);
                            e.target.style.borderColor = showError ? "#DC262680" : "rgba(255,255,255,0.1)";
                          }}
                          placeholder={field.placeholder}
                          min={field.min}
                          max={field.max}
                          style={{
                            ...inputStyle,
                            paddingLeft: field.prefix ? "30px" : "14px",
                            paddingRight: field.suffix ? "36px" : "14px",
                            borderColor: showError ? "#DC262680" : undefined,
                          }}
                        />
                        {field.suffix && (
                          <span
                            style={{
                              position: "absolute",
                              right: "14px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              color: "#A1A1AA",
                              fontSize: "14px",
                              pointerEvents: "none",
                            }}
                          >
                            {field.suffix}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Autocomplete Input */}
                    {field.type === "autocomplete" && (
                      <AutocompleteInput
                        value={form[field.name]}
                        onChange={(val) => set(field.name, val)}
                        options={field.options}
                        placeholder={field.placeholder}
                        onFocus={() => touch(field.name)}
                        onBlur={() => touch(field.name)}
                        hasError={showError}
                      />
                    )}

                    {/* Validation Error */}
                    {showError && (
                      <p style={errorStyle}>{error}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Analyze Button */}
        <button
          onClick={handleAnalyze}
          className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-150"
          style={{
            background: isFormValid ? "#22C55E" : "rgba(34,197,94,0.3)",
            color: isFormValid ? "#000" : "rgba(0,0,0,0.4)",
            cursor: isFormValid ? "pointer" : "pointer",
          }}
        >
          📊 Analyze Company
        </button>

        {/* Results Panel */}
        {result && (
          <div ref={resultRef} className="space-y-4">

            {/* Score Header Card */}
            <div
              className="rounded-2xl p-6 text-center"
              style={{ background: result.recommendation.bg, border: `1px solid ${result.recommendation.border}` }}
            >
              {/* Score Ring */}
              <div className="flex justify-center mb-4">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                  style={{
                    background: `conic-gradient(${result.recommendation.color} ${result.percentage * 3.6}deg, rgba(255,255,255,0.06) 0deg)`,
                  }}
                >
<<<<<<< HEAD
=======
                  <button
                    className="w-full text-left p-5"
                    onClick={() => setExpanded(isExpanded ? null : p.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                          style={{ background: p.bg }}
                        >
                          {p.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-semibold text-white text-sm">
                              Principle {p.id} — {p.title}
                            </span>
                            {isRelevant && (
                              <span
                                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                                style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E" }}
                              >
                                ✓ Key for You
                              </span>
                            )}
                          </div>
                          <p className="text-xs" style={{ color: "#A1A1AA" }}>{p.subtitle}</p>
                        </div>
                      </div>
                      <span className="text-sm flex-shrink-0" style={{ color: "#A1A1AA" }}>
                        {isExpanded ? "▲" : "▼"}
                      </span>
                    </div>

                    {/* Quote preview */}
                    <div
                      className="mt-3 pl-4 py-2"
                      style={{ borderLeft: `2px solid ${p.color}60` }}
                    >
                      <p className="text-sm italic leading-relaxed" style={{ color: "#A1A1AA" }}>
                        &quot;{p.quote}&quot;
                      </p>
                    </div>
                  </button>

                  {isExpanded && (
                    <div
                      className="p-5 space-y-5"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
                    >
                      {/* Description */}
                      <p className="text-sm leading-relaxed text-white">{p.description}</p>

                      {/* Tiers */}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#A1A1AA" }}>
                          How to evaluate
                        </p>
                        <div className="space-y-2">
                          {p.types.map((t, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-3 rounded-lg p-3"
                              style={{ background: "rgba(255,255,255,0.03)" }}
                            >
                              <span
                                className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5"
                                style={{ background: p.bg, color: p.color }}
                              >
                                {t.label}
                              </span>
                              <p className="text-xs" style={{ color: "#A1A1AA" }}>{t.example}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Indian Context */}
                      <div
                        className="rounded-xl p-4"
                        style={{ background: "rgba(212,175,55,0.07)", border: "1px solid rgba(212,175,55,0.15)" }}
                      >
                        <p className="text-xs font-semibold mb-2" style={{ color: "#D4AF37" }}>
                          🇮🇳 Indian Market Context
                        </p>
                        <p className="text-sm leading-relaxed text-white">{p.indianContext}</p>
                      </div>

                      {/* Check Question */}
                      <div
                        className="rounded-xl p-4"
                        style={{ background: p.bg, border: `1px solid ${p.border}` }}
                      >
                        <p className="text-xs font-semibold mb-1" style={{ color: p.color }}>
                          Buffett&apos;s Check Question
                        </p>
                        <p className="text-sm italic text-white">{p.checkQuestion}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Assessment Tab */}
        {activeTab === "assessment" && (
          <div className="space-y-5">

            {/* Company Name */}
            <div>
              <label style={labelStyle}>Company Name</label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => set("companyName", e.target.value)}
                placeholder="e.g. Infosys, TCS, Asian Paints"
                style={fieldStyle}
                onFocus={(e) => { e.target.style.borderColor = "rgba(34,197,94,0.5)"; }}
                onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            </div>

            {/* Section 1 */}
            <SectionCard title="Section 1 — Business Tenets" icon="🏢" color="#22C55E" bg="rgba(34,197,94,0.06)" border="rgba(34,197,94,0.15)">
              <DropdownField label="1. Is the business simple and understandable?" value={form.q1} onChange={(v) => set("q1", v)} options={["Yes", "Partially", "No"]} tooltip={TOOLTIPS.q1} />
              <DropdownField label="2. Does the business have a consistent operating history?" value={form.q2} onChange={(v) => set("q2", v)} options={["Yes", "Partially", "No"]} tooltip={TOOLTIPS.q2} />
              <DropdownField label="3. Does the business have favorable long-term prospects?" value={form.q3} onChange={(v) => set("q3", v)} options={["Yes", "Partially", "No"]} tooltip={TOOLTIPS.q3} />
            </SectionCard>

            {/* Section 2 */}
            <SectionCard title="Section 2 — Management Tenets" icon="👔" color="#3B82F6" bg="rgba(59,130,246,0.06)" border="rgba(59,130,246,0.15)">
              <DropdownField label="4. Is management rational?" value={form.q4} onChange={(v) => set("q4", v)} options={["Yes", "Partially", "No"]} tooltip={TOOLTIPS.q4} />
              <DropdownField label="5. Is management candid with shareholders?" value={form.q5} onChange={(v) => set("q5", v)} options={["Yes", "Partially", "No"]} tooltip={TOOLTIPS.q5} />
            </SectionCard>

            {/* Section 3 */}
            <SectionCard title="Section 3 — Financial Tenets" icon="📊" color="#A855F7" bg="rgba(168,85,247,0.06)" border="rgba(168,85,247,0.15)">
              <NumberField label="6. Return on Equity (ROE)" value={form.roe} onChange={(v) => set("roe", v)} placeholder="e.g. 18" suffix="%" tooltip={TOOLTIPS.roe} />
              <NumberField label="7. Owner Earnings (₹)" value={form.ownerEarnings} onChange={(v) => set("ownerEarnings", v)} placeholder="e.g. 25000000" prefix="₹" tooltip={TOOLTIPS.ownerEarnings} />
              <NumberField label="8. Profit Margins" value={form.profitMargins} onChange={(v) => set("profitMargins", v)} placeholder="e.g. 22" suffix="%" tooltip={TOOLTIPS.profitMargins} />
            </SectionCard>

            {/* Section 4 */}
            <SectionCard title="Section 4 — Value Tenets" icon="💰" color="#F59E0B" bg="rgba(245,158,11,0.06)" border="rgba(245,158,11,0.15)">
              <NumberField label="9. Intrinsic Value (₹ per share)" value={form.intrinsicValue} onChange={(v) => set("intrinsicValue", v)} placeholder="e.g. 3200" prefix="₹" tooltip={TOOLTIPS.intrinsicValue} />
              <NumberField label="Current Market Price (₹ per share)" value={form.marketPrice} onChange={(v) => set("marketPrice", v)} placeholder="e.g. 2400" prefix="₹" tooltip={TOOLTIPS.marketPrice} />
              <DropdownField label="10. Can the company be purchased at a significant discount to its intrinsic value?" value={form.q10} onChange={(v) => set("q10", v)} options={["Yes", "No", "Not Sure"]} tooltip={TOOLTIPS.q10} />
            </SectionCard>

            {/* Validation Errors */}
            {errors.length > 0 && (
              <div className="rounded-xl p-4" style={{ background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.2)" }}>
                <p className="text-xs font-semibold mb-2" style={{ color: "#DC2626" }}>Please fill in all required fields:</p>
                <ul className="space-y-1">
                  {errors.map((e) => (
                    <li key={e} className="text-xs flex items-center gap-2" style={{ color: "#A1A1AA" }}>
                      <span style={{ color: "#DC2626" }}>✕</span> {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Analyze Button */}
            <div className="flex gap-3">
              <button
                onClick={handleAnalyze}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                style={{ background: "#22C55E", color: "#000" }}
              >
                Analyze Company →
              </button>
              <button
                onClick={handleReset}
                className="px-5 py-3 rounded-xl font-semibold text-sm transition-all"
                style={{ background: "rgba(255,255,255,0.06)", color: "#A1A1AA", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                Reset
              </button>
            </div>

            {/* Result Dashboard */}
            {result && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { handleAddToWatchlist(); }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{ background: "rgba(212,175,55,0.12)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.25)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(212,175,55,0.2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(212,175,55,0.12)"; }}
                >
                  ⭐ Add to Watchlist
                </button>
                {watchlistMsg === "added" && (
                  <span className="text-xs font-medium" style={{ color: "#22C55E" }}>✓ Added to Watchlist</span>
                )}
                {watchlistMsg === "already" && (
                  <span className="text-xs font-medium" style={{ color: "#F59E0B" }}>Already in Watchlist</span>
                )}
              </div>
            )}
            {result && (
              <div className="space-y-4">

                {/* Header: Score + Rating + Progress Bar */}
                <div className="rounded-xl p-6" style={{ background: result.ratingBg, border: `1px solid ${result.ratingColor}30` }}>
                  <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#A1A1AA" }}>Overall Buffett Score</p>
                      <p className="text-5xl font-bold" style={{ color: result.ratingColor }}>
                        {result.total}<span className="text-xl text-white font-normal">/100</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#A1A1AA" }}>Recommendation</p>
                      <span className="text-xl font-bold px-4 py-2 rounded-xl" style={{ background: result.ratingBg, color: result.ratingColor, border: `1px solid ${result.ratingColor}40` }}>
                        {result.ratingEmoji} {result.rating}
                      </span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs" style={{ color: "#A1A1AA" }}>Buffett Score</span>
                      <span className="text-xs font-bold" style={{ color: result.ratingColor }}>{result.total}%</span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${result.total}%`, background: result.ratingColor }} />
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-white">{result.advice}</p>
                </div>

                {/* Category Scores */}
                <div className="rounded-xl p-5" style={{ background: "#161B22", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "#A1A1AA" }}>Category-wise Score Breakdown</p>
                  <div className="space-y-3">
                    {result.breakdown.map((b) => (
                      <div key={b.label}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm text-white">{b.label}</span>
                          <span className="text-sm font-bold" style={{ color: b.color }}>{b.score}/{b.max}</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <div className="h-full rounded-full" style={{ width: `${(b.score / b.max) * 100}%`, background: b.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl p-4" style={{ background: "rgba(34,197,94,0.07)", border: "1px solid rgba(34,197,94,0.15)" }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#22C55E" }}>✓ Key Strengths</p>
                    <ul className="space-y-2">
                      {result.strengths.length === 0
                        ? <li className="text-xs" style={{ color: "#A1A1AA" }}>No strong areas identified</li>
                        : result.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-white">
                            <span className="flex-shrink-0 mt-0.5" style={{ color: "#22C55E" }}>→</span>{s}
                          </li>
                        ))
                      }
                    </ul>
                  </div>
                  <div className="rounded-xl p-4" style={{ background: "rgba(220,38,38,0.07)", border: "1px solid rgba(220,38,38,0.15)" }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#DC2626" }}>✕ Key Weaknesses</p>
                    <ul className="space-y-2">
                      {result.weaknesses.length === 0
                        ? <li className="text-xs" style={{ color: "#A1A1AA" }}>No weak areas — excellent!</li>
                        : result.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-white">
                            <span className="flex-shrink-0 mt-0.5" style={{ color: "#DC2626" }}>→</span>{w}
                          </li>
                        ))
                      }
                    </ul>
                  </div>
                </div>

                {/* Margin of Safety */}
                {result.mos !== null && (
                  <div className="rounded-xl p-5" style={{ background: "#161B22", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "#A1A1AA" }}>Margin of Safety Calculator</p>
                    <div className="flex items-center justify-between flex-wrap gap-4 mb-3">
                      <div>
                        <p className="text-xs mb-1" style={{ color: "#A1A1AA" }}>Intrinsic Value − Market Price ÷ Intrinsic Value</p>
                        <p className="text-3xl font-bold" style={{ color: result.mosColor }}>
                          {result.mos.toFixed(1)}%
                        </p>
                      </div>
                      <span className="text-sm font-semibold px-3 py-1.5 rounded-lg" style={{ background: `${result.mosColor}18`, color: result.mosColor }}>
                        {result.mosLabel}
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(Math.max(result.mos, 0), 100)}%`, background: result.mosColor }} />
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-xs" style={{ color: "#A1A1AA" }}>0% (At fair value)</span>
                      <span className="text-xs" style={{ color: "#A1A1AA" }}>30%+ (Buffett zone)</span>
                    </div>
                  </div>
                )}

                {/* Final Summary */}
                <div className="rounded-xl p-5" style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.15)" }}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#D4AF37" }}>Final Investment Summary</p>
                  <p className="text-sm leading-relaxed text-white">{result.summary}</p>
                </div>

              </div>
            )}

          </div>
        )}

        {/* Scoring Tab */}
        {activeTab === "scoring" && (
          <div className="space-y-5">

            {/* Score Bar Breakdown */}
            <div
              className="rounded-xl p-5"
              style={{ background: "#161B22", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "#A1A1AA" }}>
                How the 100-point score is calculated
              </p>
              <div className="space-y-4">
                {scoringCriteria.map((c) => (
                  <div key={c.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <span className="text-sm font-semibold text-white">{c.label}</span>
                        <span className="text-xs ml-2" style={{ color: "#A1A1AA" }}>{c.desc}</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: c.color }}>{c.pts} pts</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${c.pts}%`, background: c.color }}
                      />
                    </div>
                  </div>
                ))}
                <div
                  className="flex justify-between items-center pt-3"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <span className="text-sm font-semibold" style={{ color: "#A1A1AA" }}>Total</span>
                  <span className="text-lg font-bold text-white">100 pts</span>
                </div>
              </div>
            </div>

            {/* Rating Bands */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#A1A1AA" }}>
                Rating bands
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ratingBands.map((r) => (
>>>>>>> 1bc1979 (feat: enhance Warren Buffett methodology and add watchlist feature)
                  <div
                    className="w-20 h-20 rounded-full flex flex-col items-center justify-center"
                    style={{ background: "#161B22" }}
                  >
                    <span className="text-2xl font-bold text-white">{result.score}</span>
                    <span className="text-xs" style={{ color: "#A1A1AA" }}>/ {result.maxScore}</span>
                  </div>
                </div>
              </div>

              {/* Percentage */}
              <p className="text-3xl font-bold text-white mb-1">{result.percentage}%</p>

              {/* Recommendation Label */}
              <span
                className="inline-block text-sm font-bold px-4 py-1.5 rounded-full"
                style={{ background: result.recommendation.color, color: "#000" }}
              >
                {result.recommendation.label}
              </span>
            </div>

            {/* Score Breakdown */}
            <div style={cardStyle}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "#A1A1AA" }}>
                Score Breakdown
              </p>

              {/* Group by section */}
              {SECTIONS.map((section) => {
                const sectionItems = result.breakdown.filter((b) => b.section === section.title);
                return (
                  <div key={section.key} className="mb-4 last:mb-0">
                    <p className="text-xs font-semibold mb-2.5" style={{ color: "#D4AF37" }}>
                      {section.icon} {section.title}
                    </p>
                    <div className="space-y-2.5">
                      {sectionItems.map((item) => (
                        <ScoreBreakdownBar key={item.label} {...item} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Total */}
              <div
                className="flex justify-between items-center mt-4 pt-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <span className="text-xs font-semibold" style={{ color: "#A1A1AA" }}>Total Score</span>
                <span className="text-sm font-bold">
                  <span className="text-white">{result.score}/{result.maxScore} — </span>
                  <span style={{ color: result.recommendation.color }}>{result.recommendation.label}</span>
                </span>
              </div>
            </div>

            {/* Buffett Wisdom */}
            <div
              className="rounded-xl p-5"
              style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.15)" }}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg mt-0.5" style={{ color: "#D4AF37" }}>&ldquo;</span>
                <div>
                  <p className="text-sm leading-relaxed italic text-white">
                    {result.percentage >= 80
                      ? "It's far better to buy a wonderful company at a fair price than a fair company at a wonderful price."
                      : result.percentage >= 60
                        ? "The investor of today does not profit from yesterday's growth. Focus on future potential."
                        : result.percentage >= 40
                          ? "Risk comes from not knowing what you are doing. Understand the business before investing."
                          : "The most important thing to do if you find yourself in a hole is to stop digging."
                    }
                  </p>
                  <p className="text-xs mt-2 font-medium" style={{ color: "#D4AF37" }}>— Warren Buffett</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </AppShell>
  );
}
