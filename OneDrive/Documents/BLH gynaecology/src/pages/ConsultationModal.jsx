import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Plus, Trash2, Printer, Check, Save, Mic } from "lucide-react";
import "../css/consultationModal.css";

let uid = 0;
const nid = () => ++uid;
const mkItems = (labels, checked = []) =>
  labels.map((l) => ({ id: nid(), label: l, on: checked.includes(l) }));

const VITALS_PREG = [
  { k: "bp", l: "Blood pressure", ph: "120/78", u: "mmHg" },
  { k: "weight", l: "Weight", ph: "72.0", u: "kg" },
  { k: "fhr", l: "Fetal heart rate", ph: "146", u: "bpm" },
  { k: "fundal", l: "Fundal height", ph: "29", u: "cm" },
];
const VITALS_GEN = [
  { k: "bp", l: "Blood pressure", ph: "120/80", u: "mmHg" },
  { k: "pulse", l: "Pulse", ph: "78", u: "bpm" },
  { k: "weight", l: "Weight", ph: "70.0", u: "kg" },
  { k: "temp", l: "Temperature", ph: "98.6", u: "?F" },
];
const MED_PH = [
  ["Iron + Folic acid", "1 tab", "OD", "Continue"],
  ["Calcium + Vit D3", "1 tab", "BD", "Continue"],
  ["Drug name", "1 tab", "OD", "7 days"],
];

/* ---------- checklist group (Laboratory / Radiology / Vaccine) ---------- */
function CheckGroup({ title, items, setItems, addLabel, index }) {
  const [adding, setAdding] = useState(false);
  const [val, setVal] = useState("");

  const toggle = (id) => setItems(items.map((i) => (i.id === id ? { ...i, on: !i.on } : i)));
  const add = () => {
    const v = val.trim();
    if (v) setItems([...items, { id: nid(), label: v, on: true }]);
    setVal("");
    setAdding(false);
  };

  return (
    <div className="cm-grp cm-sec" style={{ "--i": index }}>
      <h5>{title}</h5>
      {items.map((i) => (
        <label key={i.id} className="cm-check">
          <input type="checkbox" checked={i.on} onChange={() => toggle(i.id)} />
          <span className="box"><Check size={11} strokeWidth={3.6} /></span>
          <span className="txt">{i.label}</span>
        </label>
      ))}
      {adding ? (
        <div className="cm-addrow">
          <input
            autoFocus
            value={val}
            placeholder={addLabel.replace("Add ", "") + " name"}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") add();
              if (e.key === "Escape") { e.stopPropagation(); setAdding(false); }
            }}
            onBlur={add}
          />
        </div>
      ) : (
        <button type="button" className="cm-chip" onClick={() => setAdding(true)}>
          <Plus size={12} /> {addLabel}
        </button>
      )}
    </div>
  );
}

/* ---------- Pregnancy pre-consultation questionnaire ---------- */
function PregnancyQuestionnaire({ meta, onClose, onSave }) {
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState(false);

  const update = (key, value) =>
    setForm(previous => ({ ...previous, [key]: value }));

  const toggle = (key, value) => {
    const current = form[key] || [];
    update(key, current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value]);
  };

  const field = (label, key, type = "text", options = [], placeholder = "") => (
    <label className="pq-field" key={key}>
      <span>{label}</span>
      {type === "textarea" ? (
        <textarea rows={3} value={form[key] || ""}
          placeholder={placeholder}
          onChange={e => update(key, e.target.value)} />
      ) : type === "select" ? (
        <select value={form[key] || ""}
          onChange={e => update(key, e.target.value)}>
          <option value="">Select {label.toLowerCase()}</option>
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key] || ""}
          placeholder={placeholder}
          onChange={e => update(key, e.target.value)} />
      )}
    </label>
  );

  const checks = (title, key, options) => (
    <div className="pq-check-section">
      <span className="pq-label">{title}</span>
      <div className="pq-check-grid">
        {options.map(option => (
          <label className="pq-check" key={option}>
            <input type="checkbox"
              checked={(form[key] || []).includes(option)}
              onChange={() => toggle(key, option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const section = (number, title, description, children) => (
    <section className="pq-section" key={number}>
      <div className="pq-section-heading">
        <span>{number}</span>
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );

  const save = () => {
    if (saved) return;
    onSave?.({
      pregnancyQuestionnaire: form,
      assessment: form.chiefComplaint || "",
      advice: form.additionalNotes || "",
      vitals: {
        bp: form.bloodPressure || "",
        weight: form.weight || "",
        fhr: form.fetalHeartRate || "",
        fundal: form.fundalHeight || ""
      },
      meds: []
    });
    setSaved(true);
    setTimeout(onClose, 650);
  };

  return (
    <div className="pq-modal" role="dialog" aria-modal="true"
      aria-label="Pregnancy pre-consultation questionnaire">
      <header className="pq-header">
        <div>
          <span className="pq-kicker">BLOOMLIFE HOSPITAL ? ANTENATAL CARE</span>
          <h2>Pre-Consultation Questionnaire</h2>
          <p>Pregnancy assessment and patient history</p>
        </div>
        <button type="button" className="pq-close" onClick={onClose}
          aria-label="Close questionnaire"><X size={19} /></button>
      </header>

      <div className="pq-patient-strip">
        <div className="pq-avatar">E</div>
        <div><small>Patient</small><strong>Emila</strong></div>
        <div><small>Consultation</small><strong>{meta}</strong></div>
        <div><small>Assessment</small><strong>Antenatal / Pregnancy</strong></div>
      </div>

      <div className="pq-content">
        {section("01", "Patient Information", "Confirm patient details before assessment.",
          <div className="pq-grid">
            {field("Full name", "patientName", "text", [], "Emila Arjun")}
            {field("Date of birth", "dob", "date")}
            {field("Age", "age", "number", [], "29")}
            {field("UHID / Patient ID", "uhid")}
            {field("Contact number", "phone", "tel")}
            {field("Emergency contact", "emergencyContact", "tel")}
            {field("Address", "address")}
            {field("Occupation", "occupation")}
          </div>
        )}

        {section("02", "Pregnancy Details", "Current pregnancy and antenatal information.",
          <>
            <div className="pq-grid">
              {field("Gestational age (weeks)", "gestationalWeeks", "number", [], "28")}
              {field("Additional days", "gestationalDays", "number", [], "3")}
              {field("Last menstrual period (LMP)", "lmp", "date")}
              {field("Expected delivery date (EDD)", "edd", "date")}
              {field("Date of first antenatal visit", "firstVisit", "date")}
              {field("Pregnancy type", "pregnancyType", "select", ["Singleton", "Twin", "Multiple", "Not confirmed"])}
              {field("Blood group", "bloodGroup", "select", ["A positive", "A negative", "B positive", "B negative", "AB positive", "AB negative", "O positive", "O negative", "Unknown"])}
              {field("Rh status", "rhStatus", "select", ["Positive", "Negative", "Unknown"])}
            </div>
            {checks("Pregnancy conception", "conception", ["Spontaneous", "Ovulation induction", "IVF", "Other"])}
          </>
        )}

        {section("03", "Obstetric History", "Previous pregnancies and outcomes.",
          <>
            <div className="pq-grid">
              {field("Gravida (G)", "gravida", "number")}
              {field("Para (P)", "para", "number")}
              {field("Abortions (A)", "abortions", "number")}
              {field("Living children (L)", "living", "number")}
              {field("Previous delivery type", "previousDelivery", "select", ["Vaginal", "Caesarean section", "Assisted vaginal", "Not applicable"])}
              {field("Previous pregnancy complications", "previousComplications", "textarea", [], "Describe previous complications")}
            </div>
            {checks("Previous pregnancy history", "obstetricHistory", ["Miscarriage", "Stillbirth", "Preterm delivery", "Gestational diabetes", "Pregnancy-induced hypertension", "Caesarean section", "Postpartum haemorrhage", "No known complications"])}
          </>
        )}

        {section("04", "Menstrual History",
          "Menstrual cycle and reproductive history.",
          <div className="pq-grid">
            {field("Age at menarche", "menarche", "number")}
            {field("Cycle regularity", "cycleRegularity", "select", ["Regular", "Irregular", "Not known"])}
            {field("Cycle duration (days)", "cycleDuration", "number")}
            {field("Flow", "menstrualFlow", "select", ["Light", "Moderate", "Heavy"])}
            {field("Previous contraception", "contraception")}
            {field("Menstrual concerns", "menstrualConcerns", "textarea")}
          </div>
        )}

        {section("05", "Medical and Surgical History",
          "Existing conditions, previous procedures and family history.",
          <>
            {checks("Medical conditions", "medicalHistory", ["Diabetes", "Hypertension", "Thyroid disorder", "Asthma", "Heart disease", "Epilepsy", "Anaemia", "Kidney disease", "None known"])}
            {checks("Previous surgeries", "surgeryHistory", ["Caesarean section", "Appendectomy", "Uterine surgery", "Other surgery", "No previous surgery"])}
            {checks("Family history", "familyHistory", ["Diabetes", "Hypertension", "Twins", "Congenital conditions", "Genetic conditions", "None known"])}
            <div className="pq-grid">
              {field("Other medical history", "otherMedical", "textarea")}
              {field("Current allergies", "allergies", "textarea")}
            </div>
          </>
        )}

        {section("06", "Current Complaints and Symptoms",
          "Record symptoms experienced by the patient.",
          <>
            {checks("Current symptoms", "symptoms", ["Nausea / vomiting", "Abdominal pain", "Back pain", "Headache", "Dizziness", "Swelling of feet", "Heartburn", "Constipation", "Fatigue", "Reduced fetal movements", "Vaginal bleeding", "Fluid leakage", "None"])}
            <div className="pq-grid">
              {field("Chief complaint", "chiefComplaint", "textarea", [], "Describe the main concern")}
              {field("Duration and severity", "symptomDuration", "textarea")}
            </div>
          </>
        )}

        {section("07", "Pregnancy Warning Signs",
          "Document symptoms requiring clinical assessment.",
          <>
            {checks("Warning signs reported", "warningSigns", ["Severe headache", "Blurred vision", "Severe abdominal pain", "Vaginal bleeding", "Fluid leakage", "Fever", "Breathlessness", "Reduced fetal movements", "Sudden swelling", "None reported"])}
            {field("Additional observations", "warningNotes", "textarea")}
          </>
        )}

        {section("08", "Antenatal Care and Investigations",
          "Previous antenatal visits, screening and investigation history.",
          <>
            {checks("Investigations completed", "investigations", ["CBC", "Blood group and Rh", "Urine routine", "Blood glucose / OGTT", "HIV screening", "HBsAg", "VDRL", "Thyroid profile", "Ultrasound scan", "Anomaly scan", "Growth scan"])}
            {checks("Antenatal supplements", "supplements", ["Iron", "Folic acid", "Calcium", "Vitamin D", "Other", "None"])}
            <div className="pq-grid">
              {field("Last ultrasound date", "ultrasoundDate", "date")}
              {field("Last scan findings", "scanFindings", "textarea")}
              {field("Previous investigation findings", "investigationFindings", "textarea")}
              {field("Immunisation history", "immunisation", "textarea")}
            </div>
          </>
        )}

        {section("09", "Medication and Allergy History",
          "Current medicines and relevant reactions.",
          <>
            <div className="pq-grid">
              {field("Current medications", "currentMedications", "textarea")}
              {field("Medication dosage", "medicationDosage", "textarea")}
              {field("Known drug allergies", "drugAllergies", "textarea")}
              {field("Food / other allergies", "otherAllergies", "textarea")}
            </div>
            {checks("Medication adherence", "medicationAdherence", ["Taking regularly", "Occasionally missed", "Stopped medication", "Not applicable"])}
          </>
        )}

        {section("10", "Nutrition and Lifestyle",
          "Diet, activity, sleep and lifestyle information.",
          <>
            <div className="pq-grid">
              {field("Diet type", "dietType", "select", ["Vegetarian", "Non-vegetarian", "Vegan", "Mixed"])}
              {field("Appetite", "appetite", "select", ["Good", "Reduced", "Increased"])}
              {field("Daily water intake", "waterIntake")}
              {field("Sleep pattern", "sleepPattern", "select", ["Good", "Disturbed", "Poor"])}
              {field("Physical activity", "physicalActivity", "select", ["Low", "Moderate", "Active"])}
              {field("Occupation / daily activity", "dailyActivity")}
            </div>
            {checks("Lifestyle history", "lifestyle", ["No tobacco use", "Tobacco use", "No alcohol use", "Alcohol use", "Regular exercise", "Stress concerns"])}
            {field("Nutrition concerns and counselling notes", "nutritionNotes", "textarea")}
          </>
        )}

        {section("11", "Clinical Examination",
          "Enter observations from the current clinical assessment.",
          <>
            <div className="pq-grid">
              {field("Blood pressure (mmHg)", "bloodPressure", "text", [], "120/80")}
              {field("Pulse (bpm)", "pulse", "number")}
              {field("Weight (kg)", "weight", "number")}
              {field("Temperature (?C)", "temperature", "number")}
              {field("Fetal heart rate (bpm)", "fetalHeartRate", "number")}
              {field("Fundal height (cm)", "fundalHeight", "number")}
              {field("Oedema", "oedema", "select", ["Absent", "Present"])}
              {field("Presentation", "presentation", "select", ["Cephalic", "Breech", "Transverse", "Not assessed"])}
            </div>
            {field("General examination and findings", "examinationNotes", "textarea")}
          </>
        )}

        {section("12", "Assessment and Care Plan",
          "Clinician's assessment and recommended follow-up.",
          <>
            <div className="pq-grid">
              {field("Clinical assessment", "clinicalAssessment", "textarea")}
              {field("Risk assessment", "riskAssessment", "select", ["Low risk", "Moderate risk", "High risk", "Pending assessment"])}
              {field("Care plan", "carePlan", "textarea")}
              {field("Next appointment", "nextAppointment", "date")}
            </div>
            {checks("Counselling provided", "counselling", ["Nutrition", "Exercise and rest", "Warning signs", "Birth preparedness", "Breastfeeding", "Medication guidance", "Follow-up schedule"])}
            {field("Additional notes", "additionalNotes", "textarea")}
          </>
        )}

        {section("13", "Consent and Declaration",
          "Document acknowledgement and consent.",
          <>
            {checks("Patient acknowledgement", "acknowledgements", ["I confirm that the information provided is accurate to the best of my knowledge.", "I have discussed my current symptoms and medical history.", "I understand that further clinical assessment may be required."])}
            <div className="pq-grid">
              {field("Patient / guardian name", "consentName")}
              {field("Relationship (if applicable)", "consentRelationship")}
              {field("Date", "consentDate", "date")}
              {field("Staff / clinician name", "clinicianName")}
            </div>
            {field("Consent remarks", "consentRemarks", "textarea")}
          </>
        )}
      </div>

      <footer className="pq-footer">
        <span>BloomLife Hospital ? Pregnancy pre-consultation</span>
        <div>
          <button type="button" className="pq-cancel" onClick={onClose}>Cancel</button>
          <button type="button" className="pq-save" onClick={save} disabled={saved}>
            {saved ? <><Check size={15} /> Saved</> : <><Save size={15} /> Save questionnaire</>}
          </button>
        </div>
      </footer>
    </div>
  );
}
/* ---------- main modal ---------- */
export default function ConsultationModal({
  meta = "",
  pregnancy = false,
  labOptions = [],
  defaultNext = "",
  onClose,
  onSave,
}) {
  const [closing, setClosing] = useState(false);
  const [saved, setSaved] = useState(false);
  const closingRef = useRef(false);
  const firstRef = useRef(null);

  const vitalFields = pregnancy ? VITALS_PREG : VITALS_GEN;
  const [vitals, setVitals] = useState({});
  const [assessment, setAssessment] = useState("");
  const [meds, setMeds] = useState([
    { id: nid(), drug: "", dose: "", freq: "", dur: "" },
    { id: nid(), drug: "", dose: "", freq: "", dur: "" },
  ]);
  const [referral, setReferral] = useState(false);
  const [advice, setAdvice] = useState("");
  const [next, setNext] = useState("");

  const [labs, setLabs] = useState(() =>
    mkItems(labOptions.length ? labOptions : ["CBC", "Blood glucose", "Urine routine"])
  );
  const [rads, setRads] = useState(() => mkItems(["CT scan", "Ultra sound", "MRI"]));
  const [vacc, setVacc] = useState(() =>
    mkItems(pregnancy ? ["1st Trimester", "2nd Trimester", "3rd Trimester"] : ["Tetanus", "Influenza", "Hepatitis B"])
  );

  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    setTimeout(onClose, 220);
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line
  }, []);

  const setMed = (id, k, v) => setMeds((m) => m.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const addMed = () => setMeds((m) => [...m, { id: nid(), drug: "", dose: "", freq: "", dur: "" }]);
  const delMed = (id) => setMeds((m) => (m.length > 1 ? m.filter((r) => r.id !== id) : m));

  const printConsultationRx = () => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      alert("Please allow popups to print the prescription.");
      return;
    }

    const esc = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);

    const medicineRows = meds.filter(m => m.drug.trim()).map((m, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(m.drug)}</td>
        <td>${esc(m.dose)}</td>
        <td>${esc(m.freq)}</td>
        <td>${esc(m.dur)}</td>
      </tr>
    `).join("");

    win.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>BloomLife - Prescription</title>
        <style>
          body{font-family:Arial,sans-serif;color:#263b50;padding:35px}
          h1{color:#258ebc;margin-bottom:4px}
          .sub{color:#718496;border-bottom:2px solid #cce7f7;padding-bottom:15px}
          h3{margin-top:25px;color:#258ebc}
          table{width:100%;border-collapse:collapse;margin-top:15px}
          th,td{padding:12px;border:1px solid #d9e8f2;text-align:left}
          th{background:#eaf6fd}
          .block{padding:12px;background:#f3faff;border-radius:8px;margin-top:12px}
          @media print{body{padding:10px}}
        </style>
      </head>
      <body>
        <h1>BloomLife Hospital</h1>
        <div class="sub">Consultation Prescription</div>
        <p><b>Consultation:</b> ${esc(meta)}</p>
        <h3>Vitals</h3>
        <div class="block">${Object.entries(vitals).map(([k,v]) => `<b>${esc(k)}:</b> ${esc(v)} &nbsp;`).join("") || "Not recorded"}</div>
        <h3>Assessment / Diagnosis</h3>
        <div class="block">${esc(assessment) || "Not entered"}</div>
        <h3>Medications prescribed</h3>
        <table>
          <thead><tr><th>No.</th><th>Medicine</th><th>Dose</th><th>Frequency</th><th>Duration</th></tr></thead>
          <tbody>${medicineRows || "<tr><td colspan='5'>No medicines entered</td></tr>"}</tbody>
        </table>
        <h3>Advice / Notes</h3>
        <div class="block">${esc(advice) || "Not entered"}</div>
        <p><b>Next visit:</b> ${esc(next) || "Not scheduled"}</p>
        <p><small>Printed from BloomLife Hospital.</small></p>
        <script>window.onload=()=>window.print();<\/script>
      </body>
      </html>
    `);
    win.document.close();
  };
  const save = () => {
    if (saved) return;
    const pick = (a) => a.filter((x) => x.on).map((x) => x.label);
    onSave?.({
      vitals, assessment,
      meds: meds.filter((m) => m.drug.trim()),
      referral, advice, next,
      labs: pick(labs), radiology: pick(rads), vaccines: pick(vacc),
    });
    setSaved(true);
    setTimeout(close, 800);
  };

  return createPortal(
    <div
      className={`cm-overlay${closing ? " out" : ""}`}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div className="cm-modal" role="dialog" aria-modal="true" aria-label="Today's consultation form">
        <>
        {/* ---------- header ---------- */}
        <header className="cm-head">
          <h2>Today's consultation form</h2>
          <button type="button" className="cm-mic cm-mic-center" aria-label="Microphone">
            <Mic size={17} />
            <span>Today Consultation</span>
          </button>
          <div className="cm-headr">
            {meta && <span className="cm-meta">{meta}</span>}
            
             <button className="cm-x" onClick={close} aria-label="Close"><X size={16} /></button>
          </div>
        </header>

        <div className="cm-body">
          {/* ================= LEFT ================= */}
          <div className="cm-left">
            <section className="cm-sec" style={{ "--i": 0 }}>
              <h4>Vitals recorded today</h4>
              <div className="cm-vgrid">
                {vitalFields.map((f, i) => (
                  <label key={f.k} className="cm-field">
                    <small>{f.l}</small>
                    <div className="cm-unit">
                      <input
                        ref={i === 0 ? firstRef : null}
                        value={vitals[f.k] ?? ""}
                        placeholder={f.ph}
                        onChange={(e) => setVitals({ ...vitals, [f.k]: e.target.value })}
                      />
                      <span>{f.u}</span>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            <section className="cm-sec" style={{ "--i": 1 }}>
              <h4>Assessment / Diagnosis</h4>
              <textarea
                rows={3}
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                placeholder="e.g. 28w singleton, cephalic. Anaemia improving, BP normal, no PIH features..."
              />
            </section>

            <section className="cm-sec" style={{ "--i": 2 }}>
              <h4>Medications prescribed today</h4>
              <div className="cm-meds">
                <div className="cm-mrow head">
                  <span>Drug</span><span>Dose</span><span>Frequency</span><span>Duration</span><span />
                </div>
                {meds.map((m, i) => {
                  const ph = MED_PH[i % MED_PH.length];
                  return (
                    <div key={m.id} className="cm-mrow cm-mnew">
                      <input value={m.drug} placeholder={ph[0]} onChange={(e) => setMed(m.id, "drug", e.target.value)} />
                      <input value={m.dose} placeholder={ph[1]} onChange={(e) => setMed(m.id, "dose", e.target.value)} />
                      <input value={m.freq} placeholder={ph[2]} onChange={(e) => setMed(m.id, "freq", e.target.value)} />
                      <input value={m.dur} placeholder={ph[3]} onChange={(e) => setMed(m.id, "dur", e.target.value)} />
                      <button type="button" className="cm-del" onClick={() => delMed(m.id)} aria-label="Remove medication" disabled={meds.length === 1}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="cm-medfoot">
                <button type="button" className="cm-chip" onClick={addMed}><Plus size={12} /> Add medication</button>
                <label className="cm-check sm">
                  <input type="checkbox" checked={referral} onChange={() => setReferral(!referral)} />
                  <span className="box"><Check size={10} strokeWidth={3.6} /></span>
                  <span className="txt">Move to Referral</span>
                </label>
              </div>
            </section>

            <section className="cm-sec" style={{ "--i": 3 }}>
              <h4>Advice / Notes</h4>
              <textarea
                rows={3}
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                placeholder="Kick count, warning signs, diet, follow-up instructions..."
              />
            </section>

            <section className="cm-sec" style={{ "--i": 4 }}>
              <h4>Next visit</h4>
              <input
                className="cm-single"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                placeholder={defaultNext || "e.g. 26 Jul 2026 ? 32w"}
              />
            </section>
          </div>

          {/* ================= RIGHT ================= */}
          <aside className="cm-right">
            <div className="cm-panel">
              <CheckGroup index={1} title="Laboratory" items={labs} setItems={setLabs} addLabel="Add test" />
              <CheckGroup index={2} title="Radiology" items={rads} setItems={setRads} addLabel="Add Radiology" />
              <CheckGroup index={3} title="Vaccine" items={vacc} setItems={setVacc} addLabel="Add vaccine" />
            </div>

            <div className="cm-actions cm-sec" style={{ "--i": 5 }}>
              <div className="cm-btns">
                <button type="button" className={`cm-save${saved ? " done" : ""}`} onClick={save}>
                  {saved ? <><Check size={15} /> Saved</> : <><Save size={14} /> Save to record</>}
                </button>
                <button type="button" className="cm-print" onClick={printConsultationRx}>
                  <Printer size={14} /> Print Rx
                </button>
              </div>
              <p>Saving adds this visit to the timeline. You can edit it anytime from the record.</p>
            </div>
          </aside>
        </div>
        </>
      </div>
    </div>,
    document.body
  );
}



