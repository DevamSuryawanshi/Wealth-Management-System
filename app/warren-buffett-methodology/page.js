"use client";
import { useState, useRef, useEffect } from "react";
import AppShell from "../components/AppShell";
import { calculateBuffettMethodologyScore, MAX_SCORE } from "./scoring";

// ---------------------------------------------------------------------------
// Design tokens — match existing project styling from onboarding/page.js
// ---------------------------------------------------------------------------

const inputStyle = {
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

// ---------------------------------------------------------------------------
// Section definitions — maps to the 4 Buffett tenets
// ---------------------------------------------------------------------------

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
