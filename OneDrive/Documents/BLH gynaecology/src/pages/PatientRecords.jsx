import { useEffect, useRef, useState, useId } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  HeartPulse, ClipboardList, Info, ScanLine, ShieldCheck, TrendingUp, Shirt, Cog,
  Plus, AlertTriangle, Clock, User, Stethoscope, CalendarDays, BarChart3, ArrowLeft, X,
  Activity, Bell, FlaskConical, Beaker, Pill, Droplet, Bone, MessageCircle, Send,
  Heart, Camera, Download, Printer, FileText, Search,
  UserRound, Contact, Clock3
} from "lucide-react";
import ConsultationModal from "./ConsultationModal";
import bloomLifeLogo from "../assets/logo.png";
import "../css/patientRecords.css";

/* =====================================================
   ULTRASOUND IMAGE (auto-generated SVG)
   src illa-na idhu kaattum. Real image vennumna scans-la src kudunga.
   ===================================================== */
function ScanArt({ kind }) {
  const id = useId().replace(/:/g, "");
  const edge = "#e6e9ec";
  return (
    <svg className="scan" viewBox="0 0 100 100" role="img" aria-label={kind}>
      <defs>
        <filter id={`n${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="linear" slope="0.55" /></feComponentTransfer>
        </filter>
        <filter id={`b${id}`}><feGaussianBlur stdDeviation="1.1" /></filter>
        <radialGradient id={`g${id}`} cx="50%" cy="38%" r="65%">
          <stop offset="0" stopColor="#a3aab1" />
          <stop offset=".45" stopColor="#3d434a" />
          <stop offset="1" stopColor="#060708" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="#050607" />
      {/* ultrasound fan */}
      <path d="M50 3 L97 82 A62 62 0 0 1 3 82 Z" fill={`url(#g${id})`} />
      <g filter={`url(#b${id})`} fill="none" stroke={edge} strokeLinecap="round">
        {kind === "full" && (
          <>
            <circle cx="42" cy="34" r="13" strokeWidth="3" fill="#59616a" />
            <ellipse cx="55" cy="63" rx="15" ry="19" strokeWidth="3" fill="#4a5159" />
            <path d="M62 78 Q72 82 76 70" strokeWidth="4" />
            <path d="M45 50 Q40 60 44 66" strokeWidth="2.5" />
          </>
        )}
        {kind === "leg" && (
          <>
            <path d="M28 24 L52 66" strokeWidth="6" />
            <path d="M52 66 L74 46" strokeWidth="5" />
            <ellipse cx="52" cy="48" rx="26" ry="9" transform="rotate(25 52 48)" strokeWidth="1.5" opacity=".5" />
            <circle cx="78" cy="42" r="3" fill={edge} />
          </>
        )}
        {kind === "head" && (
          <>
            <ellipse cx="50" cy="46" rx="25" ry="29" strokeWidth="4.5" fill="#2b3036" />
            <path d="M50 20 L50 72" strokeWidth="1.8" opacity=".8" />
            <ellipse cx="42" cy="46" rx="5" ry="9" strokeWidth="1.5" opacity=".6" />
            <ellipse cx="58" cy="46" rx="5" ry="9" strokeWidth="1.5" opacity=".6" />
          </>
        )}
      </g>
      <rect width="100" height="100" filter={`url(#n${id})`} opacity=".55" style={{ mixBlendMode: "screen" }} />
    </svg>
  );
}

/* =====================================================
   DATA  (patient name lowercase -> records)
   Medical values ellam SAMPLE. Real data-va inga maathikonga.
   ===================================================== */
const ICONS = { user: User, heart: Heart, flask: FlaskConical, clip: ClipboardList, pill: Pill, cam: Camera, cal: CalendarDays, scan: ScanLine };

/* consultation timeline (6 cards) */
const VISIT_BASE = [
  { title: "Initial Consultation", sub: "Routine checkup",     tag: "Completed", tone: "teal",   icon: "user"  },
  { title: "Follow-up",            sub: "Progress reviewed",   tag: "Completed", tone: "pink",   icon: "heart" },
  { title: "Lab Test",             sub: "Blood & urine tests", tag: "Completed", tone: "purple", icon: "flask" },
  { title: "Report Review",        sub: "Reports discussed",   tag: "Reviewed",  tone: "orange", icon: "clip"  },
  { title: "Treatment Plan",       sub: "Medication advised",  tag: "Active",    tone: "blue",   icon: "pill"  },
  { title: "Next Appointment",     sub: "Review visit",        tag: "Upcoming",  tone: "green",  icon: "cam"   },
];
const visitsOf = (dates) => VISIT_BASE.map((v, i) => ({ ...v, date: dates[i] }));

/* vitals helper (non-pregnancy patients) */
const vit = (bp, pulse, weight, temp, bmi, spo2) => [
  { l: "Blood pressure", v: bp, u: "mmHg", big: true },
  { l: "Pulse", v: pulse, u: "bpm", big: true, inline: true },
  { l: "Weight", v: weight, u: "kg", inline: true },
  { l: "Temperature", v: temp, u: "°F", inline: true },
  { l: "BMI", v: bmi, u: "", inline: true, warn: Number(bmi) >= 25 },
  { l: "SpO2", v: spo2, u: "%", inline: true },
];

const CBC = { t: "Complete Blood Count", d: "Check haemoglobin, red blood cells, white cells, and platelets.", Icon: Droplet, tone: "red" };
const GLU = { t: "Blood Glucose Test", d: "Measure blood sugar levels to screen for diabetes.", Icon: FlaskConical, tone: "orange" };
const URN = { t: "Urine Routine & Culture", d: "Detects urinary tract infection, protein, glucose, and other abnormalities.", Icon: Beaker, tone: "lime" };

/* ---------- templates ---------- */
const CHECKUP = {
  alerts: [{ id: 1, level: "mid", title: "Review Due", text: "Follow-up review is due. Please confirm the next visit with the patient." }],
  labs: [CBC, GLU],
  rx: [
    { t: "Multivitamin", d: "Daily multivitamin to support general health and immunity.", Icon: Pill, tone: "orange" },
    { t: "Calcium Supplements", d: "Support healthy bone development and bone health.", Icon: Bone, tone: "none" },
  ],
  journey: [
    { tag: "ROUTINE CHECKUP", title: "General health stable", sub: "Vitals normal", badge: "Scan", tone: "teal", node: "cal", day: "30", mon: "Aug 2026" },
    { tag: "LAB REVIEW", title: "Blood report within range", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "18", mon: "Aug 2026" },
    { tag: "FOLLOW-UP", title: "Advised diet and exercise", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "05", mon: "Aug 2026" },
    { tag: "FIRST VISIT", title: "Initial assessment done", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "21", mon: "Jul 2026" },
  ],
  visits: visitsOf(["21 Jul 2026", "05 Aug 2026", "18 Aug 2026", "25 Aug 2026", "30 Aug 2026", "15 Oct 2026"]),
  stats: [6, 4, 1, 1],
  next: { date: "Thu, 15 Oct", sub: "Review visit - 10:30 AM - Room 2", tag: "General review" },
  history: [], historyNote: "",
  impression: "No acute abnormality detected. Findings are consistent with the clinical picture.",
  scans: [],
};

const SUGAR = {
  ...CHECKUP,
  alerts: [{ id: 1, level: "mid", title: "High Fasting Sugar", text: "Fasting glucose above normal range. Review diet and medication." }],
  labs: [GLU, { t: "Complete Blood Count", d: "Evaluates red blood cells, white blood cells and platelets.", Icon: Droplet, tone: "red" }],
  rx: [
    { t: "Metformin", d: "Helps control blood sugar levels.", Icon: Pill, tone: "orange" },
    { t: "Glimepiride", d: "Stimulates insulin release to lower blood sugar.", Icon: Droplet, tone: "red" },
  ],
  journey: [
    { tag: "ROUTINE REVIEW", title: "Sugar levels slightly high", sub: "Diet advised", badge: "Lab", tone: "pink", node: "lab", day: "15", mon: "Sep 2026" },
    { tag: "FOLLOW-UP", title: "Medication adjusted", sub: "HbA1c planned", badge: "Scan", tone: "teal", node: "cal", day: "01", mon: "Oct 2026" },
    { tag: "LAB REVIEW", title: "Fasting sugar elevated", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "02", mon: "Sep 2026" },
    { tag: "FIRST VISIT", title: "Diabetes screening done", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "21", mon: "Aug 2026" },
  ],
  next: { date: "Thu, 15 Oct", sub: "Follow-up - 10:00 AM - Room 2", tag: "HbA1c recheck" },
  impression: "No acute abnormality. Advise lifestyle modification and glycaemic control.",
};

const COLD = {
  ...CHECKUP,
  alerts: [{ id: 1, level: "mid", title: "High Fever", text: "If fever stays above 101Ã‚°F for more than 3 days, contact the doctor." }],
  labs: [CBC, { t: "CRP", d: "Checks for infection or inflammation in the body.", Icon: FlaskConical, tone: "orange" }],
  rx: [
    { t: "Paracetamol", d: "Reduces fever and relieves body pain.", Icon: Pill, tone: "orange" },
    { t: "Cetirizine", d: "Relieves sneezing, runny nose and watery eyes.", Icon: Pill, tone: "red" },
    { t: "Steam Inhalation", d: "Helps clear blocked nose and ease congestion.", Icon: Droplet, tone: "none" },
  ],
  journey: [
    { tag: "COLD & COUGH", title: "Symptoms improving", sub: "Rest advised", badge: "Scan", tone: "teal", node: "cal", day: "28", mon: "Sep 2026" },
    { tag: "LAB REVIEW", title: "Mild infection markers", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "25", mon: "Sep 2026" },
    { tag: "FIRST VISIT", title: "Fever with sore throat", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "23", mon: "Sep 2026" },
    { tag: "CHEST CHECK", title: "Chest clear on exam", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "23", mon: "Sep 2026" },
  ],
  visits: visitsOf(["23 Sep 2026", "25 Sep 2026", "25 Sep 2026", "28 Sep 2026", "28 Sep 2026", "05 Oct 2026"]),
  stats: [4, 3, 1, 1],
  next: { date: "Mon, 05 Oct", sub: "Review visit - 12:00 PM - Room 1", tag: "Cold follow-up" },
  impression: "Chest X-ray not required. Upper respiratory tract infection, clinically.",
};

const VACC = {
  ...CHECKUP,
  alerts: [{ id: 1, level: "mid", title: "Vaccine Due", text: "Next dose is due on schedule. Check the immunisation card before the visit." }],
  labs: [{ t: "Haemoglobin", d: "Checks iron levels and screens for anaemia.", Icon: Droplet, tone: "red" }],
  rx: [
    { t: "Paracetamol", d: "Given after vaccination if fever or pain occurs.", Icon: Pill, tone: "orange" },
    { t: "Vitamin D3", d: "Supports healthy bones.", Icon: Bone, tone: "none" },
  ],
  journey: [
    { tag: "VACCINATION", title: "Dose given, no reaction", sub: "Observed 30 min", badge: "Scan", tone: "teal", node: "cal", day: "10", mon: "Sep 2026" },
    { tag: "GROWTH CHECK", title: "Weight and height normal", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "10", mon: "Aug 2026" },
    { tag: "VACCINATION", title: "Previous dose completed", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "10", mon: "Jul 2026" },
    { tag: "FIRST VISIT", title: "Immunisation plan made", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "10", mon: "Jun 2026" },
  ],
  visits: visitsOf(["10 Jun 2026", "10 Jul 2026", "10 Aug 2026", "10 Sep 2026", "10 Sep 2026", "10 Oct 2026"]),
  stats: [6, 4, 1, 1],
  next: { date: "Sat, 10 Oct", sub: "Vaccination - 12:00 PM - Room 4", tag: "Next dose" },
  impression: "Growth parameters are normal for age. Immunisation on schedule.",
};

const SURGERY = {
  ...CHECKUP,
  alerts: [{ id: 1, level: "high", title: "Wound Infection Signs", text: "Redness, swelling, pus or fever near the surgical site needs immediate attention." }],
  labs: [CBC, { t: "Wound Swab Culture", d: "Checks for bacterial infection at the surgical site.", Icon: Beaker, tone: "lime" }],
  rx: [
    { t: "Amoxicillin", d: "Antibiotic course to prevent post-surgical infection.", Icon: Pill, tone: "orange" },
    { t: "Diclofenac", d: "Relieves post-operative pain and swelling.", Icon: Droplet, tone: "red" },
  ],
  journey: [
    { tag: "POST-OP CHECK", title: "Wound healing well", sub: "Sutures intact", badge: "Scan", tone: "teal", node: "cal", day: "26", mon: "Sep 2026" },
    { tag: "LAB REVIEW", title: "No infection markers", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "20", mon: "Sep 2026" },
    { tag: "SURGERY", title: "Procedure done under anaesthesia", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "14", mon: "Sep 2026" },
    { tag: "PRE-OP VISIT", title: "Fitness for surgery cleared", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "08", mon: "Sep 2026" },
  ],
  visits: visitsOf(["08 Sep 2026", "14 Sep 2026", "20 Sep 2026", "26 Sep 2026", "26 Sep 2026", "08 Oct 2026"]),
  stats: [6, 4, 1, 1],
  next: { date: "Thu, 08 Oct", sub: "Surgery checkup - 1:00 PM - Room 3", tag: "Suture removal" },
  history: [{ t: "SURGERY", date: "14.09.2026", d: "A planned surgical procedure performed under anaesthesia with post-operative monitoring." }],
  impression: "Post-operative site healing well. No collection or abnormality noted.",
};

const RECORDS = {
  /* ================= EMILA (pregnancy) ================= */
  emila: {
    sex: "F", dob: "14 Mar 1996", age: 29, mrn: "OG-24-08817", blood: "B positive", phone: "+91 98*****204",
    grav: 3, para: 1, abor: 1, living: 1,
    lmp: "17 Dec 2024", edd: "23 Sep 2025", week: 28, day: 3,
    tags: [
      { t: "Pregnant - 28w 3d", c: "rose" },
      { t: "Prev. LSCS - High-risk", c: "amber" },
      { t: "Allergy: Penicillin", c: "red" },
    ],
    vitalsDate: "04 Jul",
    vitals: [
      { l: "Blood pressure", v: "118/76", u: "mmHg", big: true },
      { l: "Fetal heart rate", v: "148", u: "bpm", big: true, inline: true },
      { l: "Weight", v: "71.4", u: "kg", inline: true },
      { l: "Fundal height", v: "28", u: "cm", inline: true },
      { l: "BMI", v: "27.9", u: "", inline: true, warn: true },
      { l: "Wt. gain", v: "+9.2", u: "kg", inline: true },
    ],
    uhid: "12345", doctor: "Dr. Kavitha", quals: "MBBS, MD (OG)",
    time: "10:30 AM", date: "10 May 2026", type: "Regular Checkup", typeSub: "OPD Consultation",
    alerts: [
      { id: 1, level: "high", title: "Severe Bleeding", text: "Heavy vaginal bleeding or passing large blood clots requires immediate medical attention." },
      { id: 2, level: "mid", title: "Baby Movement Reduced", text: "If you notice significantly fewer baby movements than usual, contact your doctor immediately." },
      { id: 3, level: "info", title: "Severe Headache & Blurred Vision", text: "Persistent headache, or sudden swelling may indicate high blood pressure during pregnancy." },
    ],
    labs: [
      CBC,
      { t: "Blood Glucose Test", d: "Measure blood sugar levels to screen for gestational diabetes.", Icon: FlaskConical, tone: "orange" },
      URN,
    ],
    rx: [
      { t: "Prenatal Vitamins", d: "Daily multivitamin containing folic acid and essential nutrients.", Icon: Pill, tone: "orange" },
      { t: "Iron Supplements", d: "Helps prevent and treat iron deficiency during pregnancy.", Icon: Droplet, tone: "red" },
      { t: "Calcium Supplements", d: "Supports healthy bone development for the baby and maintains maternal bone health.", Icon: Bone, tone: "none" },
    ],
    visits: visitsOf(["05 Jan 2026", "02 Feb 2026", "03 Mar 2026", "21 Apr 2026", "30 Jun 2026", "26 Jul 2026"]),
    stats: [8, 5, 3, 2],
    journey: [
      { tag: "ROUTINE ANC - GROWTH SCAN", title: "Growth appropriate for age", sub: "Dopplers normal", badge: "Scan", tone: "teal", node: "cal", day: "30", mon: "Jun 2026" },
      { tag: "ROUTINE ANC", title: "Stable - fetal movements good", sub: "OGTT planned", badge: "Lab", tone: "pink", node: "lab", day: "10", mon: "Jun 2026" },
      { tag: "ROUTINE ANC", title: "Anaemia improving on iron therapy", sub: "", badge: "Lab", tone: "pink", node: "lab", day: "02", mon: "Jun 2026" },
      { tag: "ANOMALY SCAN VISIT", title: "No structural anomaly, anatomy normal", sub: "", badge: "Scan", tone: "cyan", node: "scan", day: "21", mon: "Apr 2026" },
    ],
    next: { date: "Sat, 26 Jul", sub: "32-week visit - 11:30 AM - Room 3", tag: "OGTT + Growth scan" },
    history: [
      { t: "IVF", date: "28.07.2026", d: "A complex series of assisted reproductive technology (ART) procedures where mature eggs are fertilised outside the body." },
      { t: "EGG RETRIEVAL", date: "01.07.2026", d: "A minor surgical procedure performed under anesthesia where a needle is guided via ultrasound to remove the mature eggs from the follicles." },
    ],
    historyNote: "IVF is primarily used to treat infertility, but it can also be used for family planning and genetic preservation. It is often recommended.",
    impression: "Single live intrauterine pregnancy is identified. Fetal biometric measurements are consistent with gestational age.",
    scans: [
      { l: "Full baby", kind: "full", src: "/scans/full-baby.webp" },
      { l: "Baby Leg",  kind: "leg",  src: "/scans/baby-leg.webp" },
      { l: "Baby Head", kind: "head", src: "/scans/baby-head.webp" },
      /* real image vennumna: { l: "Full baby", kind: "full", src: "/scans/full-baby.jpg" } */
    ],
  },

  /* ================= OTHER PATIENTS ================= */
  Janani:  { ...SUGAR,   sex: "F", dob: "12 Aug 1998", mrn: "GM-24-03321", blood: "O positive", phone: "+91 98*****112", vitalsDate: getTodayLabel(), vitals: vit("122/80", "78", "72", "98.6", "23.4", "99") },
  Roshini:{ ...CHECKUP, sex: "F", dob: "03 Feb 1981", mrn: "GM-24-04410", blood: "A positive", phone: "+91 97*****540", vitals: vit("128/84", "82", "81", "98.4", "26.8", "98") },
  steve:    { ...CHECKUP, sex: "F", dob: "19 Nov 1990", mrn: "GM-24-05127", blood: "B positive", phone: "+91 96*****318", vitals: vit("120/78", "76", "70", "98.6", "23.9", "99") },
  "Emma Wilson": { ...CHECKUP, sex: "F", dob: "25 Jun 1992", mrn: "GM-24-05893", blood: "AB positive", phone: "+91 95*****776", vitals: vit("116/74", "80", "58", "98.4", "21.6", "99") },
  Kavitha: { ...COLD,    sex: "F", dob: "07 Apr 2004", mrn: "GM-24-06102", blood: "O positive", phone: "+91 90*****451", vitals: vit("118/76", "88", "64", "100.2", "21.2", "98") },
  Keerthana:   { ...VACC,    sex: "F", dob: "02 Jan 2002", mrn: "GM-24-00731", blood: "B positive", phone: "+91 94*****902", vitals: vit("116/76", "78", "58", "98.4", "22.1", "99") },
  Fathima:    { ...SURGERY, sex: "F", dob: "15 Sep 2003", mrn: "GS-24-02215", blood: "A positive", phone: "+91 93*****267", vitals: vit("124/80", "80", "74", "98.6", "24.1", "99") },
  Ananya:     { ...COLD,    sex: "F", dob: "28 Oct 2003", mrn: "GM-24-06377", blood: "O negative", phone: "+91 92*****845", vitals: vit("120/80", "90", "68", "99.8", "22.4", "98") },
  Vaishnavi:    { ...VACC,    sex: "F", dob: "11 Mar 2003", mrn: "GM-24-06619", blood: "B positive", phone: "+91 91*****693", vitals: vit("122/78", "74", "70", "98.4", "23.0", "99") },
  Ramya:  { ...COLD,    sex: "F", dob: "30 Jul 2003", mrn: "GM-24-06840", blood: "A positive", phone: "+91 98*****159", vitals: vit("118/74", "86", "66", "100.0", "21.9", "98") },
  Srilakshmi:      { ...CHECKUP, sex: "F", dob: "16 Dec 2003", mrn: "GM-24-07052", blood: "AB negative", phone: "+91 97*****024", vitals: vit("120/76", "72", "62", "98.4", "21.0", "99") },
};
RECORDS["Sneha Ramesh"] = RECORDS.steve;
// PATIENT_SPECIFIC_VISIT_HISTORIES
// Illustrative demo histories only. Replace with verified clinical records.
const PATIENT_VISIT_HISTORIES = {
  emila: [
    { t: "Initial Antenatal Consultation", date: "12 May 2026", d: "Pregnancy history reviewed. Initial antenatal assessment completed and routine investigations advised." },
    { t: "First Trimester Review", date: "26 May 2026", d: "Early pregnancy progress reviewed. Ultrasound findings and prescribed supplements discussed." },
    { t: "Maternal Health Assessment", date: "09 Jun 2026", d: "Maternal blood pressure, weight and general wellbeing reviewed. Routine antenatal monitoring continued." },
    { t: "Fetal Growth Monitoring", date: "23 Jun 2026", d: "Fetal growth and heart rate reviewed. Pregnancy progress assessed and follow-up monitoring advised." },
    { t: "Antenatal Follow-up", date: "04 Jul 2026", d: "Maternal and fetal wellbeing reviewed. Current medication and next antenatal appointment discussed." }
  ],

  Janani: [
    { t: "Diabetes Consultation", date: "12 Aug 2026", d: "Diabetes history reviewed. Fasting glucose and current treatment plan assessed." },
    { t: "Blood Glucose Review", date: "05 Sep 2026", d: "Blood glucose readings reviewed. Dietary habits and daily monitoring discussed." },
    { t: "Diabetes Follow-up", date: "01 Oct 2026", d: "Glycemic control reviewed. Medication adherence and repeat HbA1c assessment discussed." }
  ],

  steve: [
    { t: "General Health Checkup", date: "19 Jul 2026", d: "General health history reviewed. Routine physical examination and baseline observations completed." },
    { t: "Preventive Health Review", date: "18 Aug 2026", d: "Lifestyle, sleep and physical activity discussed. Preventive health recommendations provided." },
    { t: "Routine Follow-up", date: "19 Sep 2026", d: "General health status reviewed. No new concerns reported during this illustrative follow-up." }
  ],

  "Emma Wilson": [
    { t: "Women's Wellness Consultation", date: "25 Jul 2026", d: "General health and wellness concerns reviewed. Relevant history and routine screening discussed." },
    { t: "Laboratory Review", date: "22 Aug 2026", d: "Available laboratory results reviewed. General wellness and preventive care discussed." },
    { t: "Follow-up Consultation", date: "25 Sep 2026", d: "Previous recommendations reviewed. Routine health monitoring and follow-up advised." }
  ],

  Kavitha: [
    { t: "Cold and Cough Consultation", date: "07 Aug 2026", d: "Respiratory symptoms and duration reviewed. Supportive care and symptom monitoring discussed." },
    { t: "Respiratory Follow-up", date: "14 Aug 2026", d: "Cough and nasal symptoms reassessed. Recovery progress and treatment response reviewed." },
    { t: "Recovery Review", date: "28 Aug 2026", d: "Respiratory symptoms reviewed. Further supportive care instructions discussed." }
  ],

  Keerthana: [
    { t: "Health Assessment", date: "02 Jan 2026", d: "General health and vaccination history reviewed." },
    { t: "First Immunisation Visit", date: "02 Feb 2026", d: "Immunisation schedule reviewed. Age-appropriate vaccination documented." },
    { t: "Follow-up Visit", date: "02 Apr 2026", d: "Tolerance of the previous dose and general health reviewed." },
    { t: "Vaccination Follow-up", date: "02 Jul 2026", d: "Vaccination status reviewed and the next dose discussed." }
  ],

  Fathima: [
    { t: "Pre-operative Assessment", date: "08 Sep 2026", d: "Surgical history and pre-operative fitness reviewed. Procedure preparation documented." },
    { t: "Surgical Procedure", date: "14 Sep 2026", d: "Procedure performed under the documented anaesthesia plan. Post-operative monitoring initiated." },
    { t: "Post-operative Review", date: "20 Sep 2026", d: "Recovery progress and wound condition reviewed. Post-operative care instructions reinforced." },
    { t: "Wound Healing Assessment", date: "26 Sep 2026", d: "Wound healing and recovery progress assessed. Further follow-up recommendations discussed." }
  ],

  Ananya: [
    { t: "Respiratory Consultation", date: "28 Aug 2026", d: "Cold symptoms, cough and respiratory history reviewed. Supportive treatment plan discussed." },
    { t: "Symptom Review", date: "05 Sep 2026", d: "Respiratory symptoms and temperature reassessed. Response to supportive care reviewed." },
    { t: "Recovery Follow-up", date: "12 Sep 2026", d: "Recovery progress reviewed. Hydration, rest and symptom monitoring discussed." }
  ],

  Vaishnavi: [
    { t: "Immunisation Assessment", date: "11 Jun 2026", d: "Vaccination history reviewed. Age-appropriate immunisation requirements assessed." },
    { t: "Vaccination Visit", date: "11 Jul 2026", d: "Scheduled immunisation documented. Post-vaccination observation and care instructions discussed." },
    { t: "Preventive Health Review", date: "11 Aug 2026", d: "Immunisation status and general preventive health requirements reviewed." },
    { t: "Immunisation Follow-up", date: "11 Sep 2026", d: "Vaccination schedule reviewed. Upcoming doses and routine preventive care discussed." }
  ],

  Ramya: [
    { t: "Cold and Fever Consultation", date: "30 Aug 2026", d: "Fever, respiratory symptoms and general condition assessed. Supportive treatment discussed." },
    { t: "Temperature Review", date: "06 Sep 2026", d: "Temperature and respiratory symptoms reassessed. Clinical progress reviewed." },
    { t: "Follow-up Consultation", date: "13 Sep 2026", d: "Recovery progress reviewed. Continued symptom monitoring and supportive care advised." }
  ],

  Srilakshmi: [
    { t: "General Health Consultation", date: "16 Jul 2026", d: "General medical history reviewed. Baseline health assessment and routine investigations discussed." },
    { t: "Laboratory Investigation Review", date: "16 Aug 2026", d: "Available laboratory findings reviewed. Routine health monitoring recommendations discussed." },
    { t: "Preventive Health Follow-up", date: "16 Sep 2026", d: "General health status and previous recommendations reviewed. Further routine follow-up discussed." }
  ]
};

Object.entries(PATIENT_VISIT_HISTORIES).forEach(([key, history]) => {
  if (RECORDS[key]) {
    RECORDS[key].history = history;
    RECORDS[key].historyNote = "";
  }
});

// SORT_ALL_VISITS_NEWEST_FIRST
Object.values(RECORDS).forEach((record) => {
  if (Array.isArray(record.history)) {
    record.history = [...record.history].sort((a, b) => {
      const dateA = Date.parse(a.date || "") || 0;
      const dateB = Date.parse(b.date || "") || 0;
      return dateB - dateA;
    });
  }
});
// Roshini is a newly registered patient: no previous visit history.
RECORDS.Roshini.history = [];
RECORDS.Roshini.historyNote = "";

/* ---------- antenatal timeline (design x-positions, 1330px base) ---------- */
const BASE = 1330;
const MILESTONES = [
  { w: 6,  x: 117,  t: "Early Heartbeat",           Icon: HeartPulse,    tone: "teal" },
  { w: 12, x: 240,  t: "End of 1st Trimester",      Icon: ClipboardList, tone: "teal" },
  { w: 14, x: 464,  t: "Start of 2nd Trimester",    Icon: Info,          tone: "mauve" },
  { w: 18, x: 598,  t: "Anomaly scan window",       Icon: ScanLine,      tone: "mauve" },
  { w: 24, x: 758,  t: "Viability Milestone",       Icon: ShieldCheck,   tone: "mauve" },
  { w: 32, x: 1055, t: "Growth & Monitoring Focus", Icon: TrendingUp,    tone: "amber", future: true },
  { w: 36, x: 1207, t: "Preparation Phase",         Icon: Shirt,         tone: "amber", future: true },
  { w: 40, x: 1302, t: "Expected Delivery",         Icon: Cog,           tone: "amber", future: true, bare: true },
];
const ANCHORS = [[0, 0], [6, 117], [12, 240], [14, 464], [18, 598], [24, 758], [28, 901], [32, 1055], [36, 1207], [40, 1302]];
const CHIPS = [{ w: 11, x: 315 }, { w: 20, x: 678 }, { w: 28, x: 901, now: true }, { w: 32, x: 1124, future: true }];
const TICKS = [{ l: "0w", x: 6 }, { l: "8w", x: 179 }, { l: "16w", x: 542 }, { l: "26w", x: 830 }, { l: "30w", x: 987 }, { l: "40w", x: 1302 }];

const pct = (x) => `${(x / BASE) * 100}%`;
const posOf = (w) => {
  for (let i = 1; i < ANCHORS.length; i++) {
    const [w0, x0] = ANCHORS[i - 1], [w1, x1] = ANCHORS[i];
    if (w <= w1) return x0 + ((w - w0) / (w1 - w0)) * (x1 - x0);
  }
  return ANCHORS[ANCHORS.length - 1][1];
};

const NODE_ICON = { cal: CalendarDays, lab: FlaskConical, scan: ScanLine };
const todayLabel = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
const two = (n) => String(n).padStart(2, "0");
const DESIGN_W = 1388; // Figma-la card area width (1440 - 2x26)

function getTodayLabel() {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
function getOneMonthAgoLabel(referenceDate) {
  const raw = String(referenceDate || "").trim();
  let date;

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-").map(Number);
    date = new Date(year, month - 1, day);
  } else {
    date = new Date(`${raw} ${new Date().getFullYear()}`);
  }

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  const year = date.getFullYear();
  const month = date.getMonth() - 1;
  const day = date.getDate();
  const targetMonth = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0).getDate();

  return new Date(year, month, Math.min(day, lastDay))
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
function VitalTrendChart({ values = [], previousValues = [], color = "#2878f0", label, unit = "", latestValue, previousValue, latestDate, previousDate, mode = "current" }) {
  const latestDateLabel = latestDate || getTodayLabel();
  const previousDateLabel = previousDate || latestDateLabel;
  const dates = [previousDateLabel, previousDateLabel, previousDateLabel, latestDateLabel];
  const parse = (value) => {
    const raw = String(value ?? "").replace(/,/g, "").trim();
    const bp = raw.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
    if (bp) return { systolic: Number(bp[1]), diastolic: Number(bp[2]) };
    const n = Number(raw.match(/-?\d+(?:\.\d+)?/)?.[0]);
    return Number.isFinite(n) ? { value: n } : null;
  };
  const toScalar = (items) => (Array.isArray(items) ? items : []).map((item, i) => ({
    value: Number(typeof item === "object" ? item.value ?? item.v : item),
    date: typeof item === "object" ? item.date || item.recordedAt || dates[i % dates.length] : dates[i % dates.length],
  })).filter(p => Number.isFinite(p.value));
  const currentRaw = toScalar(values);
  const prevRaw = toScalar(previousValues);
  const latest = parse(latestValue);
  const prev = parse(previousValue);
  const isBP = Boolean(latest?.systolic != null);


  // Extract scalar values for normal vitals and systolic values for BP
  const latestScalar = isBP
    ? latest?.systolic
    : Number.isFinite(latest?.value)
      ? latest.value
      : currentRaw.length ? currentRaw[currentRaw.length - 1].value : null;

  const previousScalar = isBP
    ? prev?.systolic
    : Number.isFinite(prev?.value)
      ? prev.value
      : prevRaw.length ? prevRaw[prevRaw.length - 1].value : null;

  const makePoint = (value, date) =>
    Number.isFinite(value) ? [{ value, date }] : [];

  const latestPoint = makePoint(latestScalar, latestDateLabel);
  const previousPoint = makePoint(previousScalar, previousDateLabel);

  const currentPoints = latestPoint;
  const previousPoints = previousPoint;

  const currentDia = makePoint(latest?.diastolic, latestDateLabel);
  const previousDia = makePoint(prev?.diastolic, previousDateLabel);

  const allSeries = isBP
    ? [
        {
          name: "Systolic",
          points: mode === "compare"
            ? [...previousPoints, ...currentPoints]
            : mode === "previous" ? previousPoints : currentPoints,
          color: "#2878f0",
        },
        {
          name: "Diastolic",
          points: mode === "compare"
            ? [...previousDia, ...currentDia]
            : mode === "previous" ? previousDia : currentDia,
          color: "#e83e3e",
        },
      ]
    : [{
        name: mode === "previous" ? "Previous" : "Latest",
        points: mode === "compare"
          ? [...previousPoint, ...latestPoint]
          : mode === "previous" ? previousPoint : latestPoint,
        color: mode === "previous" ? "#2878f0" : color,
      }];

  const displayedSeries = allSeries;
  const visible = displayedSeries.flatMap(series => series.points);

  // Use systolic dates for the BP X-axis and scalar dates for other vitals
  const axisSeries = isBP
    ? (mode === "compare"
        ? [...previousPoints, ...currentPoints]
        : mode === "previous" ? previousPoints : currentPoints)
    : (mode === "compare"
        ? [...previousPoint, ...latestPoint]
        : mode === "previous" ? previousPoint : latestPoint);

  const axisDates = axisSeries.map(point => point.date);
  const hasDemo = visible.some(p => p.demo);
  const unitLabel = unit || (isBP ? "mmHg" : /pulse|heart rate/i.test(label || "") ? "bpm" : "");

  // Restore chart calculations for all vital types
  const vals = visible.map(point => point.value);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const padding = (rawMax - rawMin) * 0.22 || Math.max(Math.abs(rawMax) * 0.08, 1);
  const min = rawMin - padding;
  const max = rawMax + padding;

  const tickValues = Array.from(
    { length: 5 },
    (_, i) => max - (i * (max - min)) / 4
  );

  const chartTop = 12;
  const chartBottom = 88;
  const chartHeight = chartBottom - chartTop;

  const y = value =>
    chartBottom - ((value - min) / (max - min)) * chartHeight;

  const pointCount = Math.max(
    2,
    ...displayedSeries.map(series => series.points.length)
  );

  const x = i => 64 + (i * 316) / Math.max(1, pointCount - 1);
  const formatTick = value => {
    const digits = Math.abs(max - min) < 5 ? 1 : 0;
    return Number(value.toFixed(digits)).toString();
  };

  return (
    <div className={`vital-trend-chart vital-trend-${mode}`} role="group" aria-label={`${label} ${mode} trend`}>
      <svg className="vital-chart-svg" viewBox="0 0 400 104" preserveAspectRatio="none">
        {tickValues.map((tick, i) => {
          const gridY = chartTop + (i * chartHeight) / 4;
          return (
            <g key={`tick-${i}`}>
              <line x1="58" x2="390" y1={gridY} y2={gridY} className="vital-chart-gridline" />
              <text x="51" y={gridY + 3} textAnchor="end" className="vital-chart-y-label">
                {formatTick(tick)}
              </text>
            </g>
          );
        })}
        <line x1="58" x2="58" y1={chartTop} y2={chartBottom} className="vital-chart-y-axis" />

        <defs>
          <linearGradient id="vitalTrendLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1685e8" />
            <stop offset="100%" stopColor="#e83e3e" />
          </linearGradient>
          <linearGradient id="vitalTrendAreaGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1685e8" stopOpacity="0.30" />
            <stop offset="50%" stopColor="#9b668f" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#e83e3e" stopOpacity="0.30" />
          </linearGradient>
        </defs>

        {!isBP && mode === "compare" && displayedSeries[0]?.points.length >= 2 && (() => {
          const points = displayedSeries[0].points;
          const first = points[0];
          const last = points[points.length - 1];
          const x1 = x(0);
          const x2 = x(points.length - 1);
          const y1 = y(first.value);
          const y2 = y(last.value);

          return (
            <g>
              <path
                d={`M ${x1} ${chartBottom} L ${x1} ${y1} L ${x2} ${y2} L ${x2} ${chartBottom} Z`}
                fill="url(#vitalTrendAreaGradient)"
              />
              <line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="url(#vitalTrendLineGradient)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {[first, last].map((point, i) => {
                const px = i === 0 ? x1 : x2;
                const py = i === 0 ? y1 : y2;
                const pointColor = i === 0 ? "#1685e8" : "#e83e3e";

                return (
                  <g key={`comparison-point-${i}`}>
                    <rect
                      x={px - 27}
                      y={Math.max(1, py - 34)}
                      width="54"
                      height="23"
                      rx="11"
                      fill={i === 0 ? "#d9edff" : "#ffe0e0"}
                    />
                    <text
                      x={px}
                      y={Math.max(1, py - 34) + 15}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill={pointColor}
                    >
                      {point.value}{unitLabel}
                    </text>
                    <circle
                      cx={px}
                      cy={py}
                      r="5"
                      fill="#fff"
                      stroke={pointColor}
                      strokeWidth="3"
                      className="vital-chart-point"
                      tabIndex="0"
                      aria-label={`${point.value} ${unitLabel}, ${point.date}`}
                    >
                      <title>{`${point.date}: ${point.value}${unitLabel ? ` ${unitLabel}` : ""}`}</title>
                    </circle>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {(isBP || mode !== "compare") && displayedSeries.map(series => (
          <g key={series.name}>
            <polyline
              points={series.points.map((point, i) => `${x(i)},${y(point.value)}`).join(" ")}
              fill="none"
              stroke={series.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {series.points.map((point, i) => (
              <circle
                key={`${series.name}-${i}`}
                cx={x(i)}
                cy={y(point.value)}
                r="4.5"
                fill="#fff"
                stroke={series.color}
                strokeWidth="2.8"
                className="vital-chart-point"
                tabIndex="0"
                aria-label={`${series.name}: ${point.value} ${unitLabel}, ${point.date}`}
              >
                <title>{`${series.name}\nDate: ${point.date}\nValue: ${point.value}${unitLabel ? ` ${unitLabel}` : ""}`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <div className="vital-chart-dates">
        {axisDates.map((date, i) => <span key={`${date}-${i}`}>{date}</span>)}
      </div>
      <div className="vital-chart-legend">
        {displayedSeries.map(series => <span key={series.name}><i style={{ background: series.color }} />{series.name}</span>)}
      </div>
      
    </div>
  );
}



const LAB_REPORTS = {
  "Complete Blood Count (CBC)": {
    subtitle: "Complete blood count",
    specimen: "EDTA Whole Blood",
    parameters: [
      { name: "Hemoglobin", result: "12.0", unit: "g/dL", range: "11.0 - 16.0", status: "Normal" },
      { name: "RBC", result: "3.3", unit: "10^6/Ã‚ÂµL", range: "3.5 - 5.50", status: "Low" },
      { name: "HCT", result: "36", unit: "%", range: "37.0 - 50.0", status: "Low" },
      { name: "MCV", result: "83", unit: "fL", range: "82 - 95", status: "Normal" },
      { name: "MCH", result: "28", unit: "pg", range: "27 - 31", status: "Normal" },
      { name: "MCHC", result: "33", unit: "g/dL", range: "32.0 - 36.0", status: "Normal" },
      { name: "RDW-CV", result: "12", unit: "%", range: "11.5 - 14.5", status: "Normal" },
      { name: "RDW-SD", result: "44", unit: "fL", range: "35 - 56", status: "Normal" },
      { name: "WBC", result: "6.7", unit: "10^3/Ã‚ÂµL", range: "4.5 - 11.0", status: "Normal" },
      { name: "NEU%", result: "60", unit: "%", range: "40 - 70", status: "Normal" },
      { name: "LYM%", result: "30", unit: "%", range: "20 - 45", status: "Normal" },
      { name: "MON%", result: "8", unit: "%", range: "2 - 10", status: "Normal" },
      { name: "EOS%", result: "2", unit: "%", range: "1 - 6", status: "Normal" },
      { name: "BAS%", result: "0", unit: "%", range: "0 - 2", status: "Normal" },
      { name: "LYM#", result: "2.0", unit: "10^3/Ã‚ÂµL", range: "1.5 - 4.0", status: "Normal" },
      { name: "GRA#", result: "4.7", unit: "10^3/Ã‚ÂµL", range: "2.0 - 7.5", status: "Normal" },
      { name: "PLT", result: "256", unit: "10^3/Ã‚ÂµL", range: "150 - 450", status: "Normal" },
      { name: "ESR", result: "2", unit: "mm/hr", range: "Up to 15", status: "Normal" },
      { name: "MPV", result: "9.2", unit: "fL", range: "7.5 - 11.5", status: "Normal" },
      { name: "PCT", result: "0.24", unit: "%", range: "0.19 - 0.39", status: "Normal" },
    ],
  },
  "Blood Glucose Test": {
    subtitle: "Extended glucose and glycemic assessment (demo panel)",
    specimen: "Multiple specimens may be required depending on the ordered assay",
    parameters: [
      { name: "Fasting Blood Glucose", result: "96", unit: "mg/dL", range: "70 - 100", status: "Normal" },
      { name: "Postprandial Blood Glucose", result: "128", unit: "mg/dL", range: "Below 140", status: "Normal" },
      { name: "Random Blood Glucose", result: "112", unit: "mg/dL", range: "Typically below 140 in people without diabetes (interpret with timing)", status: "Normal" },
      { name: "1-Hour OGTT Glucose", result: "165", unit: "mg/dL", range: "Interpret using the ordered OGTT protocol", status: "Normal" },
      { name: "2-Hour OGTT Glucose", result: "118", unit: "mg/dL", range: "Below 140", status: "Normal" },
      { name: "Glycated Hemoglobin (HbA1c)", result: "5.4", unit: "%", range: "Below 5.7", status: "Normal" },
      { name: "Estimated Average Glucose", result: "108", unit: "mg/dL", range: "Derived from HbA1c; interpret clinically", status: "Normal" },
      { name: "Fasting Insulin", result: "8.2", unit: "Ã‚ÂµIU/mL", range: "Laboratory-specific reference interval", status: "Normal" },
      { name: "C-Peptide", result: "1.8", unit: "ng/mL", range: "Laboratory-specific reference interval", status: "Normal" },
      { name: "Fructosamine", result: "242", unit: "Ã‚Âµmol/L", range: "Approximately 205 - 285", status: "Normal" },
      { name: "Glycated Albumin", result: "13.8", unit: "%", range: "Laboratory-specific reference interval", status: "Normal" },
      { name: "2-Hour Post-Meal Glucose", result: "126", unit: "mg/dL", range: "Below 140", status: "Normal" },
    ],
  },
  HbA1c: {
    subtitle: "Average blood glucose over the last 2-3 months",
    specimen: "EDTA Whole Blood",
    parameters: [
      { name: "HbA1c", result: "5.6", unit: "%", range: "Below 5.7", status: "Normal" },
      { name: "Estimated Average Glucose", result: "114", unit: "mg/dL", range: "80 -  < 117", status: "Normal" },
    ],
  },

  "Urine Routine & Culture": {
    subtitle: "Urine routine examination", specimen: "Midstream Urine",
    parameters: [
      { name: "Colour", result: "Pale Yellow", unit: "", range: "Pale Yellow", status: "Normal" },
      { name: "Appearance", result: "Clear", unit: "", range: "Clear", status: "Normal" },
      { name: "Specific Gravity", result: "1.020", unit: "", range: "1.005 - 1.030", status: "Normal" },
      { name: "pH", result: "6.0", unit: "", range: "4.5 - 8.0", status: "Normal" },
      { name: "Protein", result: "Negative", unit: "", range: "Negative", status: "Normal" },
      { name: "Glucose", result: "Negative", unit: "", range: "Negative", status: "Normal" },
      { name: "Ketones", result: "Negative", unit: "", range: "Negative", status: "Normal" },
      { name: "Blood", result: "Negative", unit: "", range: "Negative", status: "Normal" },
      { name: "Pus Cells", result: "1-2", unit: "/HPF", range: "0 - 5", status: "Normal" },
      { name: "RBC", result: "0-1", unit: "/HPF", range: "0 - 2", status: "Normal" },
      { name: "Epithelial Cells", result: "2-3", unit: "/HPF", range: "0 - 5", status: "Normal" },
      { name: "Bacteria", result: "Nil", unit: "", range: "Nil", status: "Normal" },
    ],
  },
  "CRP": { subtitle: "C-reactive protein", specimen: "Serum", parameters: [
    { name: "C-Reactive Protein (CRP)", result: "4.2", unit: "mg/L", range: "0 - 5", status: "Normal" },
  ] },
  "Haemoglobin": { subtitle: "Haemoglobin estimation", specimen: "EDTA Whole Blood", parameters: [
    { name: "Hemoglobin", result: "13.2", unit: "g/dL", range: "12.0 - 16.0", status: "Normal" },
  ] },
  "Wound Swab Culture": { subtitle: "Wound swab microbiology", specimen: "Wound Swab", parameters: [
    { name: "Gram Stain", result: "No organisms seen", unit: "", range: "No organisms seen", status: "Normal" },
    { name: "Pus Cells", result: "Few", unit: "", range: "None / Few", status: "Normal" },
    { name: "Culture", result: "No growth after 48 hours", unit: "", range: "No significant growth", status: "Normal" },
  ] },

};


// Stable patient + test-specific demo results. Production values should come from the lab API.
function getPatientSpecificLabReport(testName, patientName, rec, period = "present") {
  const requested = String(testName || "Complete Blood Count (CBC)").trim().toLowerCase();
  const aliases = [
    [/complete blood count|\bcbc\b/, "Complete Blood Count (CBC)"],
    [/blood glucose|glucose test/, "Blood Glucose Test"],
    [/hba1c|haemoglobin a1c|hemoglobin a1c/, "HbA1c"],
    [/urine|urinalysis/, "Urine Routine & Culture"],
    [/\bcrp\b|c-reactive protein/, "CRP"],
    [/^haemoglobin$|^hemoglobin$/, "Haemoglobin"],
    [/wound|swab culture/, "Wound Swab Culture"],
  ];
  const matched = aliases.find(([pattern]) => pattern.test(requested));
  const key = matched ? matched[1] : (LAB_REPORTS[testName] ? testName : "Complete Blood Count (CBC)");
  const base = LAB_REPORTS[key] || LAB_REPORTS["Complete Blood Count (CBC)"];
  const identity = `${rec?.mrn || rec?.uhid || patientName || "patient"}|${key}|${period}`.toLowerCase();
  const hash = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
  const varied = base.parameters.map((parameter, index) => {
    const seed = hash(`${identity}|${parameter.name}|${index}`);
    const direction = (seed & 1) ? 1 : -1;
    const magnitude = 0.012 + ((seed >>> 1) % 55) / 1000;
    const raw = String(parameter.result);
    // Preserve qualitative results but vary them consistently by patient where clinically neutral alternatives exist.
    if (!/^-?\d+(?:\.\d+)?$/.test(raw)) {
      const choices = {
        "Negative": ["Negative", "Negative", "Nil"],
        "Nil": ["Nil", "Nil", "Absent"],
        "Clear": ["Clear", "Clear", "Clear"],
        "Pale Yellow": ["Pale Yellow", "Straw Yellow", "Pale Yellow"],
        "No organisms seen": ["No organisms seen", "No organisms seen"],
        "Few": ["Few", "Occasional"],
        "No growth after 48 hours": ["No growth after 48 hours", "No growth after 48 hours"],
      };
      const options = choices[raw];
      return options ? { ...parameter, result: options[(seed >>> 4) % options.length] } : { ...parameter };
    }
    const value = Number(raw);
    const precision = raw.includes(".") ? Math.min(2, raw.split(".")[1].length) : 0;
    let next = value === 0 ? ((seed >>> 5) % 3) * (precision ? 0.1 : 1) : value * (1 + direction * magnitude);
    if (parameter.status === "Low") next = Math.min(next, value + Math.abs(value) * 0.015);
    if (parameter.status === "High") next = Math.max(next, value - Math.abs(value) * 0.015);
    return { ...parameter, result: next.toFixed(precision) };
  });
  return { ...base, parameters: varied, testTitle: key };
}


const LAB_PARAMETER_GUIDES = {
  "Hemoglobin": { group:"Red blood cells", what:"Hemoglobin is the protein in red blood cells that carries oxygen from the lungs to the body's tissues.", why:"Doctors check it to assess oxygen-carrying capacity and screen for conditions such as anemia.", high:"A higher result can be associated with dehydration or other conditions and needs context.", low:"A lower result can occur with anemia, blood loss, or nutritional deficiencies.", improve:"Discuss the cause with your clinician. Depending on the cause, nutrition, treatment of an underlying condition, or further tests may be recommended.", related:["RBC","HCT","MCV"] },
  "RBC": { group:"Red blood cells", what:"RBC is the red blood cell count: the number of red blood cells in a measured volume of blood.", why:"It helps assess the number of cells carrying oxygen around the body.", high:"A higher count may be seen with dehydration or some blood or lung conditions.", low:"A lower count may occur with anemia, blood loss, or reduced red cell production.", improve:"Your clinician may review hemoglobin, hematocrit, iron, vitamin B12, folate, and symptoms before recommending treatment.", related:["Hemoglobin","HCT","MCV"] },
  "HCT": { group:"Red blood cells", what:"Hematocrit (HCT) is the percentage of blood volume made up by red blood cells.", why:"It helps evaluate red cell levels and hydration status alongside other CBC measurements.", high:"A higher result can occur with dehydration or increased red cell concentration.", low:"A lower result can occur with anemia, blood loss, or overhydration.", improve:"Interpret it with hemoglobin and RBC count; follow your clinician's advice on any further evaluation.", related:["Hemoglobin","RBC","MCV"] },
  "MCV": { group:"Red blood cells", what:"Mean corpuscular volume (MCV) describes the average size of your red blood cells.", why:"It helps clinicians classify different patterns of anemia.", high:"A higher MCV can be associated with vitamin B12 or folate deficiency and other causes.", low:"A lower MCV can be associated with iron deficiency or inherited blood conditions.", improve:"The next steps depend on the full blood count and may include iron, B12, or folate testing.", related:["MCH","MCHC","RDW-CV"] },
  "MCH": { group:"Red blood cells", what:"Mean corpuscular hemoglobin (MCH) is the average amount of hemoglobin in each red blood cell.", why:"It helps describe red blood cell characteristics when evaluating anemia.", high:"A higher value is interpreted with MCV and other red cell indices.", low:"A lower value may be seen when red blood cells contain less hemoglobin, including in some iron deficiency patterns.", improve:"Discuss related red cell indices and any additional tests with your clinician.", related:["MCV","MCHC","Hemoglobin"] },
  "MCHC": { group:"Red blood cells", what:"Mean corpuscular hemoglobin concentration (MCHC) estimates the concentration of hemoglobin inside red blood cells.", why:"It supports evaluation of red cell and anemia patterns.", high:"A high value is less common and should be checked against the laboratory range and other indices.", low:"A low value may occur when red cells have a reduced hemoglobin concentration, such as in iron deficiency.", improve:"Your clinician may correlate it with MCV, MCH, RDW, and iron studies.", related:["MCH","MCV","RDW-CV"] },
  "RDW-CV": { group:"Red blood cells", what:"RDW-CV measures variation in the size of red blood cells.", why:"It helps identify differences in red cell size that may support anemia evaluation.", high:"A higher RDW can occur with iron, B12, or folate deficiency and mixed red cell populations.", low:"A low RDW is usually not clinically significant on its own.", improve:"Interpret it alongside hemoglobin, MCV, and other tests rather than treating the number alone.", related:["RDW-SD","MCV","Hemoglobin"] },
  "RDW-SD": { group:"Red blood cells", what:"RDW-SD is another measure of how much red blood cell sizes vary.", why:"It provides additional information about red cell size distribution.", high:"A higher value means there is a wider spread of red blood cell sizes and may be seen in several types of anemia.", low:"A low value is generally not important by itself.", improve:"Your clinician will interpret it with MCV, hemoglobin, and the rest of the CBC.", related:["RDW-CV","MCV","RBC"] },
  "WBC": { group:"White blood cells", what:"White blood cells (WBC) are immune cells that help the body respond to infections and other stresses.", why:"The count helps assess immune cell levels and can support investigation of infection, inflammation, or blood disorders.", high:"A higher count can occur with infection, inflammation, certain medicines, or other conditions.", low:"A lower count can occur with some infections, medicines, or bone marrow and immune conditions.", improve:"The differential count, symptoms, medicines, and clinical history help determine whether follow-up is needed.", related:["NEU%","LYM%","MON%"] },
  "NEU%": { group:"White blood cells", what:"NEU% is the percentage of white blood cells that are neutrophils, which help respond to many bacterial infections.", why:"It helps clinicians understand the mix of white blood cells.", high:"A higher percentage can occur with infection, inflammation, stress, or some medicines.", low:"A lower percentage may occur with some viral illnesses, medicines, or other conditions.", improve:"Review the absolute neutrophil count and total WBC with your clinician; percentages alone can be misleading.", related:["WBC","LYM%","GRA#"] },
  "LYM%": { group:"White blood cells", what:"LYM% is the percentage of white blood cells that are lymphocytes, which are involved in immune responses.", why:"It helps assess the distribution of white blood cell types.", high:"A higher percentage can occur with some viral infections and other immune responses.", low:"A lower percentage can occur during acute illness, with certain medicines, or other conditions.", improve:"Interpret with the absolute lymphocyte count and total WBC, not in isolation.", related:["WBC","LYM#","NEU%"] },
  "MON%": { group:"White blood cells", what:"MON% is the percentage of white blood cells that are monocytes, cells involved in clearing damaged cells and supporting immune defence.", why:"It adds detail to the white blood cell differential.", high:"A higher percentage can occur during recovery from infection or with ongoing inflammation and other conditions.", low:"A low percentage is usually not meaningful on its own.", improve:"Your clinician will compare it with the absolute monocyte count, total WBC, and symptoms.", related:["WBC","NEU%","LYM%"] },
  "EOS%": { group:"White blood cells", what:"EOS% is the percentage of white blood cells that are eosinophils, which can be involved in allergic responses and reactions to parasites.", why:"It can help investigate allergy-related symptoms and selected infections or inflammatory conditions.", high:"A higher percentage may occur with allergies, asthma, some medication reactions, or parasitic infections.", low:"A low percentage is usually not significant by itself.", improve:"Management depends on symptoms and the cause; do not start treatment based on this result alone.", related:["WBC","BAS%","NEU%"] },
  "BAS%": { group:"White blood cells", what:"BAS% is the percentage of white blood cells that are basophils, a small cell group involved in allergic and inflammatory responses.", why:"It completes the white blood cell differential.", high:"A higher value is uncommon and may be associated with allergic or inflammatory conditions and some blood disorders.", low:"A zero or low basophil percentage is commonly seen and is usually not concerning alone.", improve:"Interpret with the full differential and clinical history.", related:["WBC","EOS%","LYM%"] },
  "LYM#": { group:"White blood cells", what:"LYM# is the absolute lymphocyte count, the measured number of lymphocytes in the blood.", why:"The absolute count can be more informative than the lymphocyte percentage alone.", high:"A higher count can occur with some infections and immune or blood conditions.", low:"A lower count can occur with some infections, medicines, or immune conditions.", improve:"Your clinician may review the trend, medicines, symptoms, and other white cell counts.", related:["LYM%","WBC","NEU%"] },
  "GRA#": { group:"White blood cells", what:"GRA# is the absolute granulocyte count. Granulocytes include neutrophils and other white blood cell types.", why:"It helps assess cells involved in the body's defence against infection and inflammation.", high:"A higher count can occur with infection, inflammation, stress, or certain medicines.", low:"A lower count may increase infection risk depending on which granulocytes are reduced and by how much.", improve:"Review the laboratory's specific differential and discuss any persistent abnormality with your clinician.", related:["WBC","NEU%","LYM#"] },
  "PLT": { group:"Platelets", what:"Platelets are small blood components that help form clots and stop bleeding.", why:"The platelet count helps assess clotting-related cell levels.", high:"A higher count can occur with inflammation, iron deficiency, or other conditions.", low:"A lower count can occur with infections, medicines, immune conditions, or reduced platelet production.", improve:"Avoid self-medicating; your clinician will consider bleeding symptoms, medicines, and repeat testing if needed.", related:["MPV","PCT","Hemoglobin"] },
  "ESR": { group:"Inflammation marker", what:"Erythrocyte sedimentation rate (ESR) measures how quickly red blood cells settle in a tube over one hour.", why:"It is a non-specific marker that may help assess inflammation when considered with symptoms and other tests.", high:"A higher ESR can occur with inflammation, infection, autoimmune conditions, and many other causes.", low:"A low ESR is generally not a concern by itself.", improve:"ESR does not identify a specific disease; your clinician interprets it with symptoms and other investigations.", related:["WBC","Hemoglobin","CRP"] },
  "MPV": { group:"Platelets", what:"Mean platelet volume (MPV) estimates the average size of platelets in the blood.", why:"It adds context to the platelet count and platelet production.", high:"A higher MPV means larger average platelets and may be seen when platelet production or turnover changes.", low:"A lower MPV means smaller average platelets and is interpreted with the platelet count.", improve:"MPV should not be interpreted alone; discuss it together with PLT and clinical history.", related:["PLT","PCT","WBC"] },
  "PCT": { group:"Platelets", what:"Plateletcrit (PCT) is the proportion of blood volume occupied by platelets.", why:"It combines information about platelet count and average platelet size.", high:"A higher PCT can reflect a higher platelet count or larger platelets.", low:"A lower PCT can reflect a lower platelet count or smaller platelets.", improve:"Review PCT alongside PLT and MPV; the underlying cause determines any next steps.", related:["PLT","MPV","WBC"] },
  "Fasting Blood Glucose": { group:"Blood glucose", what:"Fasting blood glucose measures the amount of glucose in blood after fasting for the period advised by the laboratory or clinician.", why:"It is used to screen for and monitor problems with blood sugar regulation.", high:"A higher fasting result may need repeat testing or a separate diagnostic test; one result alone may not establish a diagnosis.", low:"A low result may be related to medicines, prolonged fasting, or other causes and should be assessed in context.", improve:"Follow your clinician's advice on meal planning, Activity, Bell, medicines, and repeat testing.", related:["Postprandial Blood Glucose","Random Blood Glucose","HbA1c"] },
  "Postprandial Blood Glucose": { group:"Blood glucose", what:"Postprandial blood glucose measures blood sugar after a meal, at the time specified by the test order.", why:"It helps show how the body handles glucose after eating.", high:"A higher result may need review of meal timing, symptoms, and additional glucose testing.", low:"A low result may be relevant if accompanied by symptoms such as sweating, shakiness, or confusion.", improve:"Discuss meal patterns, medicines, and the timing of the sample with your healthcare professional.", related:["Fasting Blood Glucose","Random Blood Glucose","HbA1c"] },
  "Random Blood Glucose": { group:"Blood glucose", what:"Random blood glucose measures blood sugar at the time the sample is taken, without requiring fasting.", why:"It can provide a snapshot of blood sugar and may be used when symptoms are present.", high:"A high result may prompt confirmatory testing depending on the value, symptoms, and clinical context.", low:"A low result should be assessed with symptoms, medicines, and the circumstances of the test.", improve:"Your clinician may recommend fasting glucose or HbA1c for a clearer assessment.", related:["Fasting Blood Glucose","Postprandial Blood Glucose","HbA1c"] },
  "HbA1c": { group:"Blood glucose", what:"HbA1c reflects the average level of blood glucose over roughly the previous two to three months.", why:"It is commonly used to screen for and monitor diabetes.", high:"A higher result can indicate higher average blood glucose and may require confirmation and clinical review.", low:"A lower result is often expected, but some blood conditions can affect HbA1c accuracy.", improve:"Follow an individual plan for food, Activity, Bell, medication, and monitoring advised by your clinician.", related:["Fasting Blood Glucose","Postprandial Blood Glucose","Random Blood Glucose"] },
  "Estimated Average Glucose": { group:"Blood glucose", what:"Estimated average glucose converts the HbA1c result into an approximate average blood sugar value.", why:"It presents the HbA1c result in units that are familiar from daily glucose monitoring.", high:"A higher estimated average glucose corresponds to a higher HbA1c.", low:"A lower value generally corresponds to a lower HbA1c; interpretation may be affected by conditions that alter red blood cells.", improve:"Use it as supporting information alongside HbA1c and your clinician's advice.", related:["HbA1c","Fasting Blood Glucose","Random Blood Glucose"] },

  "1-Hour OGTT Glucose": { group:"Blood glucose", what:"The glucose level measured one hour after a standardized oral glucose drink during an oral glucose tolerance test.", why:"It helps clinicians assess the body's response to a glucose load when this timed test is specifically ordered.", high:"Interpret only against the laboratory's protocol-specific thresholds; pregnancy and non-pregnancy protocols differ.", low:"A low value should be interpreted with symptoms, timing, and the complete test sequence.", improve:"Follow the preparation and timing instructions supplied for the ordered OGTT.", related:["Fasting Blood Glucose","2-Hour OGTT Glucose","HbA1c"] },
  "2-Hour OGTT Glucose": { group:"Blood glucose", what:"The glucose level measured two hours after a standardized oral glucose drink.", why:"It is an important timed measurement in an oral glucose tolerance test.", high:"A higher value may indicate impaired glucose tolerance, but interpretation depends on the test protocol and clinical context.", low:"A low value should be considered with symptoms and the other timed samples.", improve:"Discuss the complete OGTT curve with your clinician rather than interpreting one value alone.", related:["Fasting Blood Glucose","1-Hour OGTT Glucose","HbA1c"] },
  "Glycated Hemoglobin (HbA1c)": { group:"Blood glucose", what:"HbA1c estimates average blood glucose over approximately two to three months.", why:"It is used in diabetes screening and monitoring.", high:"A high value may indicate elevated average glucose and needs clinical interpretation.", low:"Some blood disorders or altered red-cell turnover can affect the result.", improve:"Review the result with your clinician and follow the agreed monitoring plan.", related:["Estimated Average Glucose","Fasting Blood Glucose","Random Blood Glucose"] },
  "Fasting Insulin": { group:"Insulin and glucose regulation", what:"Fasting insulin measures insulin in blood after the specified fasting period.", why:"It may be ordered with glucose measurements to assess insulin production and resistance in selected clinical settings.", high:"A higher result can have several causes and requires interpretation with fasting glucose and clinical context.", low:"A lower result may reflect reduced insulin production or other factors; it is not diagnostic alone.", improve:"Follow the clinician's instructions for fasting and interpretation.", related:["C-Peptide","Fasting Blood Glucose","HbA1c"] },
  "C-Peptide": { group:"Insulin and glucose regulation", what:"C-peptide is released when the pancreas produces its own insulin.", why:"It can help assess the body's endogenous insulin production.", high:"A higher value may be associated with increased insulin production and needs context.", low:"A lower value may indicate reduced insulin production; interpretation depends on concurrent glucose and medicines.", improve:"Discuss this result with the clinician who ordered it, alongside glucose and insulin measurements.", related:["Fasting Insulin","Fasting Blood Glucose","HbA1c"] },
  "Fructosamine": { group:"Blood glucose", what:"Fructosamine reflects average blood glucose over roughly the previous two to three weeks.", why:"It may be used when a shorter-term view is useful or HbA1c may be less reliable.", high:"A higher result can suggest higher recent average glucose; albumin levels can affect interpretation.", low:"A lower result may reflect lower recent glucose or altered protein levels.", improve:"Review with your clinician alongside albumin and other glucose results.", related:["Glycated Albumin","HbA1c","Estimated Average Glucose"] },
  "Glycated Albumin": { group:"Blood glucose", what:"Glycated albumin measures the proportion of albumin with glucose attached and reflects recent glucose exposure.", why:"It can provide a shorter-term view of glucose control in selected situations.", high:"A higher value may indicate higher recent glucose, but albumin turnover affects interpretation.", low:"A lower value should be interpreted with albumin concentration and relevant medical conditions.", improve:"Discuss the result with your clinician and consider albumin-related factors.", related:["Fructosamine","HbA1c","Fasting Blood Glucose"] },
  "2-Hour Post-Meal Glucose": { group:"Blood glucose", what:"This is a glucose measurement taken two hours after a meal, following the timing specified by the test order.", why:"It helps assess the glucose response after an ordinary meal.", high:"Interpret with meal timing, meal composition, symptoms, and the clinician's chosen reference criteria.", low:"A low value should be considered with symptoms and glucose-lowering medicines.", improve:"Follow the testing instructions and discuss repeated abnormal results with your clinician.", related:["Postprandial Blood Glucose","Fasting Blood Glucose","HbA1c"] },

};

function LabParameterDetailModal({ item, onClose, onRelatedSelect, viewPeriod = "present" }) {
  const previousItem = viewPeriod === "compare" ? (item.previousItem || null) : null;
  const guide = LAB_PARAMETER_GUIDES[item.name] || {
    group:"Laboratory measurement",
    what:`${item.name} is a measurement included in this laboratory test. The laboratory reports it with a result and a reference interval.`,
    why:"Clinicians use this measurement together with symptoms, medical history, and other test results.",
    high:"A result above the laboratory reference interval may need clinical review. The meaning depends on the test and the person's circumstances.",
    low:"A result below the laboratory reference interval may need clinical review. The meaning depends on the test and the person's circumstances.",
    improve:"There is no single action for this result. Follow your healthcare professional's advice based on the full report.",
    related:[]
  };
  const abnormal = item.status !== "Normal";
  const toNumericResult = value => {
    const match = String(value ?? "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : NaN;
  };
  const resultNumber = toNumericResult(item.result);
  const previousResultNumber = previousItem ? toNumericResult(previousItem.result) : NaN;
  const rangeText = String(item.range ?? "");
const rangeNumbers = rangeText.match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];

let referenceLow = NaN;
let referenceHigh = NaN;
let hasUpperLimit = false;
let hasLowerLimit = false;

if (rangeNumbers.length >= 2 && rangeNumbers[1] > rangeNumbers[0]) {
  referenceLow = rangeNumbers[0];
  referenceHigh = rangeNumbers[1];
} else if (rangeNumbers.length === 1) {
  const limit = rangeNumbers[0];

  if (/below|less than|up to|maximum|at most|</i.test(rangeText)) {
    referenceHigh = limit;
    hasUpperLimit = true;
  } else if (/above|greater than|more than|at least|minimum|>/i.test(rangeText)) {
    referenceLow = limit;
    hasLowerLimit = true;
  }
}

const hasNumericRange =
  Number.isFinite(referenceLow) &&
  Number.isFinite(referenceHigh) &&
  referenceHigh > referenceLow;

const measuredValues = [resultNumber, previousResultNumber]
  .filter(Number.isFinite);

let displayLow;
let displayHigh;
let rangeLabel;

if (hasNumericRange) {
  displayLow = referenceLow;
  displayHigh = referenceHigh;
  rangeLabel = "Reference range";
} else if (hasUpperLimit) {
  const limit = referenceHigh;
  const deviation = measuredValues.length
    ? Math.max(0, ...measuredValues.map(v => Math.abs(v - limit)))
    : 0;
  const padding = Math.max(Math.abs(limit) * 0.20, deviation * 0.25, 1);

  displayLow = limit - padding;
  displayHigh = limit;
  rangeLabel = "Estimated display range";
} else if (hasLowerLimit) {
  const limit = referenceLow;
  const deviation = measuredValues.length
    ? Math.max(0, ...measuredValues.map(v => Math.abs(v - limit)))
    : 0;
  const padding = Math.max(Math.abs(limit) * 0.20, deviation * 0.25, 1);

  displayLow = limit;
  displayHigh = limit + padding;
  rangeLabel = "Estimated display range";
} else {
  const minValue = measuredValues.length ? Math.min(...measuredValues) : 0;
  const maxValue = measuredValues.length ? Math.max(...measuredValues) : 1;
  const span = maxValue - minValue;
  const padding = Math.max(span * 0.20, Math.abs(minValue) * 0.10, 1);

  displayLow = minValue - padding;
  displayHigh = maxValue + padding;
  rangeLabel = "Estimated display range";
}

const scaleSpan = Math.max(displayHigh - displayLow, 1);
const scalePadding = scaleSpan * 0.20;

const scaleMin = Math.min(
  displayLow,
  ...(measuredValues.length ? measuredValues : [displayLow])
) - scalePadding;

const scaleMax = Math.max(
  displayHigh,
  ...(measuredValues.length ? measuredValues : [displayHigh])
) + scalePadding;

const markerPosition = value => {
  if (!Number.isFinite(value) || scaleMax <= scaleMin) return 50;

  return Math.max(
    0,
    Math.min(100, ((value - scaleMin) / (scaleMax - scaleMin)) * 100)
  );
};

const previousPosition = markerPosition(previousResultNumber);
const presentPosition = markerPosition(resultNumber);
const getMarkerColor = value => {
  if (!Number.isFinite(value)) return "#8996a3";
  if (value < displayLow) return "#e5ad36";
  if (value > displayHigh) return "#df5964";
  return "#20a568";
};


const referenceStart =
  ((displayLow - scaleMin) / (scaleMax - scaleMin)) * 100;

const referenceEnd =
  ((displayHigh - scaleMin) / (scaleMax - scaleMin)) * 100;

const hasPreviousRange =
  previousItem && Number.isFinite(previousResultNumber) && Number.isFinite(resultNumber); previousItem && Number.isFinite(previousResultNumber) && Number.isFinite(resultNumber);
  const [expanded, setExpanded] = useState(-1);
  const faqs = [
    [`What does ${item.name} measure?`, guide.what],
    [`Why do doctors order this test?`, guide.why],
    [`What happens if it is high or low?`, `${guide.high} ${guide.low}`],
    [`How can it be improved?`, guide.improve],
  ];
  return (
    <div className="lab-detail-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
      <section className="lab-detail-modal" role="dialog" aria-modal="true" aria-label={`${item.name} parameter details`}>
        <header className="lab-detail-header">
          <div><h2>{item.name}</h2><div className="lab-detail-meta"><strong>{item.result} {item.unit}</strong><span className={abnormal?"detail-status abnormal":"detail-status"}>{item.status}</span><span>{guide.group}</span></div></div>
          <button type="button" onClick={onClose} aria-label="Close parameter details"><X size={18}/></button>
        </header>
        <div className="lab-detail-scroll">
          <section className="lab-detail-section">
            <h3><Info size={14}/> What is {item.name}?</h3><p>{guide.what}</p><p>{guide.why}</p>
          </section>
          {viewPeriod === "compare" && previousItem && <section className="lab-detail-compare-values">
            <div><small>Previous Result - 20 Apr 2025</small><strong>{previousItem.result} {previousItem.unit}</strong><span>{previousItem.status}</span></div>
            <div><small>Present Result - 20 May 2025</small><strong>{item.result} {item.unit}</strong><span>{item.status}</span></div>
          </section>}
          <section className="lab-detail-section">
            <h3><Activity size={14}/> Your Result</h3>
            <div className="lab-detail-result-card">
              <div className="lab-detail-result-top"><span>LOW</span><strong className={abnormal?"abnormal":"normal"}>{item.status.toUpperCase()}</strong><span>HIGH</span></div>
              <div className="lab-detail-track" style={{background: `linear-gradient(90deg, #e5ad36 0%, #e5ad36 ${referenceStart}%, #39b879 ${referenceStart}%, #39b879 ${referenceEnd}%, #df5964 ${referenceEnd}%, #df5964 100%)`}}>
                {viewPeriod === "compare" && hasPreviousRange && <span className="lab-detail-marker lab-detail-marker-previous" style={{left:`${previousPosition}%`, "--marker-color":getMarkerColor(previousResultNumber)}} title={`Previous result: ${previousItem.result} ${previousItem.unit || item.unit}`}>
                  <span className="lab-detail-marker-label">Previous - {previousItem.result} {previousItem.unit || item.unit}</span>
                </span>}
                <span className="lab-detail-marker lab-detail-marker-present" style={{left:`${presentPosition}%`, "--marker-color":getMarkerColor(resultNumber)}} title={`Present result: ${item.result} ${item.unit}`}>
                  <span className="lab-detail-marker-label">{viewPeriod === "previous" ? "Previous" : "Present"} {item.result} {item.unit}</span>
                </span>
              </div>
              <div className="lab-detail-range">
  <span className="lab-range-low" style={{left: `${referenceStart}%`}}>
    {displayLow}
  </span>
  <span className="lab-range-description">
    {rangeLabel}: {Number(displayLow.toFixed(2))} - {Number(displayHigh.toFixed(2))} {item.unit}
  </span>
  <span className="lab-range-high" style={{left: `${referenceEnd}%`}}>
    {displayHigh}
  </span>
</div>
            </div>
            <p className="lab-detail-note">Reference intervals can vary by laboratory, age, sex, and clinical context. Use the range printed on this report.</p>
          </section>
          <section className="lab-detail-section">
            <h3><Activity size={14}/> Clinical Interpretation</h3>
            <p>{abnormal ? (item.status==="Low" ? guide.low : guide.high) : `Your ${item.name} result is within the reference interval shown on this report. This is one part of the overall clinical picture and should be interpreted with symptoms and other findings.`}</p>
          </section>
          <section className="lab-detail-summary">
            <h3><ShieldCheck size={14}/> Overall Summary</h3>
            <p>{abnormal ? `${item.name} is marked ${item.status.toLowerCase()} against this report's reference interval. This result alone does not establish a diagnosis; clinical correlation is recommended.` : `${item.name} is within the stated reference interval. No abnormality is flagged for this parameter in this sample report.`}</p>
          </section>
          {guide.related.length>0 && <section className="lab-detail-section"><h3><Info size={14}/> Related Parameters</h3><div className="lab-detail-related">{guide.related.map(name=><button type="button" key={name} onClick={()=>onRelatedSelect(name)}>{name}</button>)}</div></section>}
          <section className="lab-detail-section">
            <h3><Info size={14}/> Learn More</h3>
            <div className="lab-detail-faq">
  {faqs.map(([question, answer], i) => (
    <div key={question}>
      <button type="button" onClick={() => setExpanded(expanded === i ? -1 : i)}>
        {question}
        <span>{expanded === i ? "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â" : "+"}</span>
      </button>
      {expanded === i && <p>{answer}</p>}
    </div>
  ))}
</div>
</section>
          <p className="lab-detail-disclaimer">This information is educational only and is not a diagnosis or a substitute for consultation with a qualified healthcare professional.</p>
        </div>
      </section>
    </div>
  );
}

function LabTestParametersModal({ testName, patientName, rec, onClose }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showReport, setShowReport] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [activeParameter, setActiveParameter] = useState(null);
  const [returnToComparison, setReturnToComparison] = useState(false);
  const [labPeriod, setLabPeriod] = useState("present");
  const [reportPeriod, setReportPeriod] = useState("present");
  const report = getPatientSpecificLabReport(testName, patientName, rec, labPeriod);
  const presentReport = getPatientSpecificLabReport(testName, patientName, rec, "present");
  const previousReport = getPatientSpecificLabReport(testName, patientName, rec, "previous");
  const previousByName = Object.fromEntries(previousReport.parameters.map(item => [item.name, item]));
  const parameters = report.parameters.filter((item) => {
    const matchesSearch = `${item.name} ${item.result} ${item.unit}`.toLowerCase().includes(search.toLowerCase());
    const abnormal = item.status !== "Normal";
    return matchesSearch && (filter === "All" || (filter === "Abnormal" ? abnormal : !abnormal));
  });
  const abnormalCount = report.parameters.filter(item => item.status !== "Normal").length;
  const normalCount = report.parameters.length - abnormalCount;
  const reportDate = labPeriod === "previous" ? "20 Apr 2025, 04:15 PM" : "20 May 2025, 04:15 PM";

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (activeParameter) setActiveParameter(null);
      else if (showReport) setShowReport(false);
      else if (showComparison) setShowComparison(false);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showReport, showComparison, activeParameter, onClose]);

  if (showReport) {
    return <LabReportModal testName={testName} patientName={patientName} rec={rec} period={reportPeriod} onBack={() => setShowReport(false)} onClose={onClose} />;
  }
  if (showComparison) {
    return <LabComparisonModal testName={testName} patientName={patientName} rec={rec} onBack={() => { setShowComparison(false); setLabPeriod("present"); setActiveParameter(null); }} onClose={onClose} onSelectParameter={(name) => { const current = presentReport.parameters.find(p => p.name === name); const previous = previousByName[name]; if (current) { setReturnToComparison(true); setActiveParameter({ ...current, previousItem: previous }); setShowComparison(false); } }} onViewReport={() => { setReportPeriod("compare"); setShowReport(true); setShowComparison(false); }} />;
  }

  return (
    <div className="lab-parameters-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="lab-parameters-modal" role="dialog" aria-modal="true" aria-label="Laboratory test parameters">
        <header className="lab-parameters-topbar">
          <div className="lab-parameters-title"><span className="lab-topbar-dot" /> Laboratory Test</div>
          <div className="lab-parameters-top-actions"><span className="lab-notification"><Bell size={19} /></span><span className="lab-user-avatar">{(patientName || "R").charAt(0).toUpperCase()}</span><button type="button" className="lab-parameters-close" onClick={onClose} aria-label="Close laboratory test"><X size={19}/></button></div>
        </header>

        <div className="lab-parameters-content">
          <div className="lab-patient-summary">
            <div className="lab-patient-avatar"><User size={22} /></div>
            <div className="lab-patient-name"><strong>{patientName}</strong><span>UHID: {rec.uhid || rec.mrn || "12345-1"} &nbsp; | &nbsp; {"Female"} &nbsp; | &nbsp; {rec.age || 35} Years</span></div>
            <div className="lab-test-summary"><FlaskConical size={22}/><div><strong>{report.testTitle || testName}</strong><span>Hematology</span></div></div>
            <div className="lab-date-summary"><CalendarDays size={21}/><div><strong>Report Date</strong><span>{reportDate}</span></div></div>
            <div className="lab-period-switch" role="group" aria-label="Laboratory report period">
              <button type="button" className={labPeriod === "previous" ? "active" : ""} onClick={() => { setLabPeriod("previous"); setActiveParameter(null); }}>Previous</button>
              <button type="button" className={labPeriod === "present" ? "active" : ""} onClick={() => { setLabPeriod("present"); setActiveParameter(null); }}>Present</button>
            </div>
            <button className="lab-compare-btn" type="button" onClick={() => { setShowComparison(true); setActiveParameter(null); }}><Activity size={15}/> Compare</button>
          </div>

          <section className="lab-parameters-panel">
            <div className="lab-parameters-toolbar">
              <h2><FlaskConical size={25}/> Test Parameters</h2><button className="lab-view-report-btn lab-toolbar-report-btn" type="button" onClick={() => { setReportPeriod(labPeriod); setShowReport(true); }}><FileText size={14}/> {labPeriod === "previous" ? "Previous Report" : "Present Report"}</button>
              <label className="lab-parameter-search"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search parameters..." /></label>
              <div className="lab-parameter-filters">
                {[
                  { name: "All", count: report.parameters.length },
                  { name: "Abnormal", count: abnormalCount },
                  { name: "Normal", count: normalCount },
                ].map(item => <button key={item.name} type="button" className={filter === item.name ? "active" : ""} onClick={() => setFilter(item.name)}>{item.name} ({item.count})</button>)}
              </div>
            </div>
            <div className="lab-parameter-grid">
              {parameters.map((item) => (
                <article className={`lab-parameter-card ${item.status === "Normal" ? "normal" : "abnormal"}`} key={item.name} role="button" tabIndex={0} onClick={() => setActiveParameter({ ...(labPeriod === "previous" ? previousReport.parameters.find(p => p.name === item.name) : presentReport.parameters.find(p => p.name === item.name)), previousItem: labPeriod === "compare" ? previousByName[item.name] : null })} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveParameter({ ...(labPeriod === "previous" ? previousReport.parameters.find(p => p.name === item.name) : presentReport.parameters.find(p => p.name === item.name)), previousItem: null }); } }} aria-label={`View details for ${item.name}`}>
                  <div className="lab-parameter-card-top"><strong>{item.name}</strong><span className={item.status === "Normal" ? "status-normal" : "status-abnormal"}>{item.status}</span></div>
                  <div className="lab-parameter-result">{item.result}<small>{item.unit}</small></div>
                  <div className="lab-parameter-reference">Ref: {item.range}</div>
                </article>
              ))}
              {parameters.length === 0 && <p className="lab-no-parameters">No matching parameters found.</p>}
            </div>
          </section>
        </div>
        {activeParameter && <LabParameterDetailModal item={activeParameter} viewPeriod={activeParameter.previousItem ? "compare" : labPeriod} onClose={() => { setActiveParameter(null); if (returnToComparison) { setReturnToComparison(false); setShowComparison(true); } }} onRelatedSelect={(name) => { const related = report.parameters.find(p => p.name === name); if (related) setActiveParameter(related); }} />}
        <footer className="lab-parameters-footer"><span><ShieldCheck size={15}/> Laboratory test parameters</span><button type="button" onClick={onClose}>Done</button></footer>
      </section>
    </div>
  );
}


function LabComparisonModal({ testName, patientName, rec, onBack, onClose, onSelectParameter, onViewReport }) {
  const present = getPatientSpecificLabReport(testName, patientName, rec, "present");
  const previous = getPatientSpecificLabReport(testName, patientName, rec, "previous");
  const previousByName = Object.fromEntries(previous.parameters.map(item => [item.name, item]));
  const [search, setSearch] = useState("");
  const rows = present.parameters.filter(item => `${item.name} ${item.result} ${item.unit}`.toLowerCase().includes(search.toLowerCase()));
  const abnormal = present.parameters.filter(item => item.status !== "Normal").length;
  const normal = present.parameters.length - abnormal;
  return <div className="lab-report-backdrop">
    <section className="lab-comparison-modal" role="dialog" aria-modal="true" aria-label="Laboratory comparison">
      <header className="lab-comparison-header">
        <button type="button" onClick={onBack}><ArrowLeft size={16}/> Back</button>
        <h2>Laboratory Comparison</h2>
        <div><button type="button" onClick={() => window.print()}><Printer size={15}/> Print</button><button type="button" onClick={onBack} aria-label="Back to laboratory test"><X size={17}/></button></div>
      </header>
      <div className="lab-comparison-scroll">
        <section className="lab-comparison-patient">
          <div className="lab-patient-avatar"><User size={22}/></div>
          <div><strong>{patientName}</strong><span>UHID: {rec.uhid || rec.mrn || "N/A"} &nbsp; | &nbsp; {"Female"} &nbsp; | &nbsp; {rec.age || 35} Years</span></div>
          <div><FlaskConical size={20}/><strong>{present.testTitle || testName}</strong><small>{present.specimen}</small></div>
          <div><CalendarDays size={20}/><strong>10 May 2025 vs 20 May 2025</strong></div>
        </section>
        <div className="lab-comparison-toolbar"><button type="button" className="lab-view-report-btn lab-toolbar-report-btn" onClick={onViewReport}><FileText size={14}/> Compare Report</button><label><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search parameters..."/></label><span className="lab-comparison-count">All ({rows.length})</span><span>Abnormal ({abnormal})</span><span>Normal ({normal})</span></div>
        <div className="lab-comparison-grid">
          {rows.map(item => {
            const old = previousByName[item.name] || item;
            const a = Number(String(old.result).replace(/,/g,""));
            const b = Number(String(item.result).replace(/,/g,""));
            const change = Number.isFinite(a) && Number.isFinite(b) ? (b-a) : null;
            const pct = change !== null && a !== 0 ? (change/Math.abs(a))*100 : null;
            return <button type="button" className={`lab-comparison-card ${item.status !== "Normal" ? "abnormal" : ""}`} key={item.name} onClick={()=>onSelectParameter(item.name)}>
              <div><strong>{item.name}</strong><small>{pct === null ? "Compared results" : `${change > 0 ? "+" : ""}${pct.toFixed(1)}%`}</small></div>
              <div className="lab-comparison-values"><strong>{old.result}<small>{old.unit}</small></strong><span className="lab-comparison-arrow">-</span><strong>{item.result}<small>{item.unit}</small></strong></div>
              <footer><span>10 May 2025</span><span>20 May 2025</span></footer>
            </button>;
          })}
        </div>
         <div className="lab-comparison-summary"><span>{normal} Parameters Within Normal Range</span><span>{abnormal} Parameters Abnormal / Out of Range</span></div>
      </div>
      <footer className="lab-comparison-footer"><button type="button" onClick={onBack}>Done</button></footer>
    </section>
  </div>;
}

function LabReportModal({ testName, patientName, rec, period = "present", onBack, onClose }) {
  const presentReport = getPatientSpecificLabReport(testName, patientName, rec, "present");
  const previousReport = getPatientSpecificLabReport(testName, patientName, rec, "previous");
  const report = period === "previous" ? previousReport : presentReport;
  const previousByName = Object.fromEntries(previousReport.parameters.map(item => [item.name, item]));
  const reportDate = period === "previous" ? "10 May 2025, 10:30 AM" : period === "present" ? "20 May 2025, 04:15 PM" : "10 May 2025 vs 20 May 2025";
  const reportId = `BL-${String(rec.mrn || "0000").replace(/[^A-Za-z0-9]/g, "").slice(-8)}-LAB`;
  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && onBack();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onBack]);

  return (
    <div className="lab-report-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="lab-report-modal" role="dialog" aria-modal="true" aria-labelledby="lab-report-title">
        <header className="lab-report-toolbar">
          <div className="lab-toolbar-title"><span className="lab-status-dot" /> Laboratory Test Report</div>
          <div className="lab-toolbar-actions">
            <button type="button" className="lab-report-back" onClick={onBack} aria-label="Back to test parameters"><ArrowLeft size={15}/> Back</button>
            <button type="button" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF</button>
            <button type="button" className="lab-close" onClick={onClose} aria-label="Close laboratory report"><X size={19} /></button>
          </div>
        </header>

        <div className="lab-report-scroll">
          <article className="lab-report-paper">
            <header className="lab-reference-header">
              <div className="lab-reference-brand">
                <img src={bloomLifeLogo} alt="BloomLife Hospital" />
                <div><strong>BloomLife</strong><span>H O S P I T A L</span></div>
              </div>
              <div className="lab-reference-contact">
                <strong>BloomLife Hospital</strong>
                <span>Laboratory Services</span>
                <span>Laboratory Test Report</span>
              </div>
              <div className="lab-reference-symbol" aria-hidden="true"><ShieldCheck size={27} strokeWidth={2}/></div>
            </header>

            <div className="lab-reference-titlebar">
              <strong>{period === "compare" ? "LABORATORY COMPARISON REPORT" : period === "previous" ? "PREVIOUS LABORATORY REPORT" : "LABORATORY REPORT"}</strong>
              <span>{reportId}</span>
            </div>

            <div className="lab-reference-patient-grid">
              <div><small>NAME</small><strong>{patientName}</strong></div>
              <div><small>GENDER</small><strong>{rec.sex === "F" ? "Female" : rec.sex === "M" ? "Male" : "-"}</strong></div>
              <div><small>UHID</small><strong>{rec.uhid || rec.mrn || "-"}</strong></div>
              <div><small>AGE</small><strong>{rec.age ? `${rec.age} Years` : "-"}</strong></div>
              <div><small>COMPARISON</small><strong>{reportDate}</strong></div>
              <div><small>SPECIMEN</small><strong>{report.specimen}</strong></div>
              <div><small>DOCTOR</small><strong>{rec.doctor || "Consultant"}</strong></div>
              <div><small>TEST ID</small><strong>{reportId}</strong></div>
            </div>

            <div className="lab-reference-test-banner">
              <span className="lab-reference-test-icon"><FlaskConical size={19} strokeWidth={2}/></span>
              <strong>{report.testTitle || testName}</strong>
            </div>

            <div className="lab-reference-results">
              <table className="lab-reference-table">
                <thead><tr><th>Parameter</th>{(period === "previous" || period === "compare") && <th>Previous Result<br/>10 May 2025</th>}{(period === "present" || period === "compare") && <th>Present Result<br/>20 May 2025</th>}<th>Units</th><th>Reference Range</th><th>Status</th></tr></thead>
                <tbody>
                  {report.parameters.map((parameter) => {
                    const previous = previousByName[parameter.name] || parameter;
                    return <tr key={parameter.name}>
                      <td>{parameter.name}</td>
                      {period === "previous" && <td className={parameter.status === "Normal" ? "" : "lab-result-abnormal"}>{parameter.result}</td>}{period === "compare" && <td className={previous.status === "Normal" ? "" : "lab-result-abnormal"}>{previous.result}</td>}
                      {(period === "present" || period === "compare") && <td className={parameter.status === "Normal" ? "" : "lab-result-abnormal"}>{parameter.result}</td>}
                      <td>{parameter.unit || "-"}</td>
                      <td>{parameter.range}</td>
                      <td className={(period === "previous" ? parameter.status : parameter.status) === "Normal" ? "" : "lab-result-abnormal"}>{parameter.status}</td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>

            <div className="lab-reference-footer">
              <div className="lab-reference-remarks"><strong><FileText size={15} />&nbsp; Remarks</strong><p>Demonstration sample values for UI preview only. Replace with verified laboratory results before clinical use.</p></div>
              <div className="lab-reference-signature"><span>Digitally signed by</span><strong>BloomLife Laboratory</strong><small>Authorized Laboratory Report</small></div>
            </div>


          </article>
        </div>
        <footer className="lab-report-footer">
          <span><ShieldCheck size={15} /> Laboratory report preview</span>
          <button type="button" onClick={onClose}>Done</button>
        </footer>
      </section>
    </div>
  );
}

function VitalDetailsModal({ patientName, rec, onClose }) {
  const [viewMode, setViewMode] = useState("current");
  const lastRecorded = rec.vitalsRecordedAt || rec.vitalsDate || todayLabel();
  const previousRecordedDate = rec.previousVitalsDate || getOneMonthAgoLabel(lastRecorded);
  const previousRecord = rec.previousVitals || rec.previousVitalRecord || rec.previous_vitals || null;
  const getPreviousVital = (label) => {
    if (!previousRecord) return null;
    if (Array.isArray(previousRecord)) {
      const found = previousRecord.find(item => String(item.l || item.label || item.name || "").toLowerCase() === label.toLowerCase());
      return found ? (found.v ?? found.value ?? null) : null;
    }
    const normalized = Object.keys(previousRecord).find(k => k.toLowerCase() === label.toLowerCase());
    const found = normalized ? previousRecord[normalized] : null;
    return found && typeof found === "object" ? (found.v ?? found.value ?? null) : found ?? null;
  };
  // Demo fallback keeps the Previous/Compare UI populated for this sample project.
  // Replace these illustrative values with actual dated historical API records in production.
  const makePreviousSample = (value, label) => {
    if (value == null || value === "-") return null;
    const raw = String(value).trim();
    const bp = raw.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (bp) return `${Math.max(1, Number(bp[1]) - 2)}/${Math.max(1, Number(bp[2]) - 2)}`;
    const number = Number(raw.replace(/[^0-9.+-]/g, ""));
    if (!Number.isFinite(number)) return null;
    const key = label.toLowerCase();
    const delta = key.includes("weight") ? 0.6
      : key.includes("pulse") || key.includes("heart") ? 2
      : key.includes("temperature") ? 0.2
      : key.includes("spo") ? 1
      : key.includes("bmi") ? 0.2
      : key.includes("fundal") ? 1
      : 0.4;
    const previous = number - delta;
    return String(Number(previous.toFixed(1)));
  };
  const getVitalChange = (currentValue, previousValue) => {
    if (currentValue == null || previousValue == null || currentValue === "-" || previousValue === "-") return null;
    const currentText = String(currentValue).trim();
    const previousText = String(previousValue).trim();
    const currentBP = currentText.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
    const previousBP = previousText.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
    const signed = (n) => `${n > 0 ? "+" : ""}${Number(n.toFixed(1))}`;
    if (currentBP && previousBP) {
      const systolic = Number(currentBP[1]) - Number(previousBP[1]);
      const diastolic = Number(currentBP[2]) - Number(previousBP[2]);
      return `${signed(systolic)}/${signed(diastolic)}`;
    }
    const currentNumber = Number(currentText.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/)?.[0]);
    const previousNumber = Number(previousText.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/)?.[0]);
    if (!Number.isFinite(currentNumber) || !Number.isFinite(previousNumber)) return null;
    return signed(currentNumber - previousNumber);
  };

  const config = (rec.vitals || []).map((v, i) => {
    const label = v.l || `Vital ${i + 1}`;
    const key = label.toLowerCase();
    const meta = {
      "blood pressure": { title: "Blood Pressure (BP)", color: "#e83e3e", Icon: Heart, note: "Recorded blood pressure measurement." },
      "fetal heart rate": { title: "Fetal Heart Rate", color: "#2878f0", Icon: HeartPulse, note: "Baby's heart rate recorded during pregnancy care." },
      pulse: { title: "Heart Rate (Pulse)", color: "#2878f0", Icon: Activity, Bell, note: "Recorded heart rate measurement." },
      weight: { title: "Weight (Kg)", color: "#16a34a", Icon: TrendingUp, note: "Recorded body weight." },
      "fundal height": { title: "Fundal Height", color: "#f08a24", Icon: ScanLine, note: "Recorded fundal height measurement." },
      bmi: { title: "BMI", color: "#d9469b", Icon: Activity, Bell, note: "Body Mass Index calculated from recorded measurements." },
      "wt. gain": { title: "Weight Gain (Wt. Gain)", color: "#2878f0", Icon: TrendingUp, note: "Recorded total weight gain." },
      temperature: { title: "Temperature", color: "#f08a24", Icon: Activity, Bell, note: "Recorded body temperature." },
      "-": { title: "SpO2", color: "#13a6b8", Icon: Activity, Bell, note: "Recorded oxygen saturation." },
      "spo2": { title: "SpO2", color: "#13a6b8", Icon: Activity, Bell, note: "Recorded oxygen saturation." },
    }[key] || {};
    const history = rec.vitalHistory?.[label] || rec.vitalsHistory?.[label] || [];
    const storedPreviousValue = getPreviousVital(label);
    const samplePreviousValues = {
      "blood pressure": "124/82",
      "pulse": "82",
      "temperature": "99.0",
      "bmi": "24.2",
      "spo2": "98",
      "-": "98",
    };
    const previousValue = storedPreviousValue ?? samplePreviousValues[key] ?? makePreviousSample(v.v, label);
    return {
      key: label, label,
      illustrativePrevious: storedPreviousValue == null && previousValue != null,
      title: meta.title || label,
      value: v.v ?? "-",
      unit: v.u || "",
      previousValue,
      change: getVitalChange(v.v, previousValue),
      color: meta.color || ["#e83e83", "#2878f0", "#16a34a", "#f08a24", "#d9469b", "#2878f0"][i % 6],
      Icon: meta.Icon || Activity, Bell,
      note: meta.note || `Latest recorded ${label.toLowerCase()} measurement.`,
      flagged: Boolean(v.warn),
      history: Array.isArray(history) ? history : [],
      previousHistory: rec.previousVitalHistory?.[label] || rec.previousVitalsHistory?.[label] || [],
    };
  });
  const hasPrevious = Boolean(previousRecord || config.some(v => v.previousValue != null));
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="vital-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="vital-modal-glass" role="dialog" aria-modal="true" aria-labelledby="vital-modal-title">
        <header className="vital-modal-heading">
          <div className="vital-modal-mark"><HeartPulse size={25} /></div>
          <div className="vital-modal-heading-copy"><h2 id="vital-modal-title">Vital Details</h2><p>Track and monitor all vital signs for this patient.</p></div>
          <div className="vital-modal-actions">
            <button className={`vital-mode-button ${viewMode === "previous" ? "active" : ""}`} onClick={() => setViewMode("previous")}><ArrowLeft size={15} /> Previous</button>
            <button className={`vital-mode-button present ${viewMode === "current" ? "active" : ""}`} onClick={() => setViewMode("current")}><Activity size={15} /> Present</button>
            <button className={`vital-mode-button compare ${viewMode === "compare" ? "active" : ""}`} onClick={() => setViewMode("compare")}><Activity size={15} /> Compare</button>
            <button className="vital-modal-close" onClick={onClose} aria-label="Close vital details"><X size={22} /></button>
          </div>
        </header>
        <div className="vital-patient-strip">
          <div className="vital-patient-avatar">{(patientName || "P").slice(0, 1).toUpperCase()}</div>
          <div className="vital-patient-info"><strong>{patientName}</strong><span>UHID: {rec.uhid || rec.mrn || "-"} | Age: {rec.age || "-"} Y | Gender: {rec.sex === "F" ? "Female" : rec.sex === "M" ? "Male" : "-"}</span></div>
          <span className="vital-date-chip"><CalendarDays size={14} /> Latest: {viewMode === "previous" ? previousRecordedDate : lastRecorded}</span>
          <span className="vital-overall-status">{config.length ? `${config.length} readings` : "No records"}</span>
        </div>
        {viewMode === "current" && <div className="vital-present-banner">Present visit - Current vital readings and latest trend.</div>}
        {viewMode === "compare" && <div className="vital-compare-banner"><span>Comparing previous record with latest record</span><span className="vital-chart-legend"><i className="previous" /> Previous <i className="today" /> Latest</span></div>}
        {viewMode === "previous" && !hasPrevious && <div className="vital-mode-notice">No previous vital snapshot is available for this patient yet. Add or retrieve a previous visit record to view it here.</div>}
        <div className="vital-modal-content">
          {config.map((v) => (
            <article className={`vital-detail-card vital-detail-card-${viewMode}`} key={v.key}>
              <div className="vital-detail-left">
                <div className="vital-detail-title"><span className="vital-detail-icon" style={{ color: v.color, background: `${v.color}18` }}><v.Icon size={19} strokeWidth={2.2} /></span><div><h3>{v.title}</h3><p>{v.note}</p></div></div>
                <div className={`vital-reading-pair vital-reading-pair-${viewMode}`}>
                  <div className="vital-reading-box">
                    <small>{viewMode === "previous" ? "Previous reading" : "Latest reading"}</small>
                    <strong style={{ color: v.color }}>
                      {viewMode === "previous" ? (v.previousValue ?? "Not recorded") : v.value}
                      <em>{v.unit ? ` ${v.unit}` : ""}</em>
                    </strong>
                    <span>{viewMode === "previous" ? previousRecordedDate : lastRecorded}</span>
                  </div>
                  <div className="vital-reading-box">
                    <small>{viewMode === "compare" ? "Previous reading" : "Clinical status"}</small>
                    {viewMode === "compare" ? (
                      <>
                        <strong className="vital-reading-secondary">{v.previousValue ?? "Not recorded"}{v.unit ? ` ${v.unit}` : ""}</strong>
                        <span>{previousRecordedDate}</span>
                      </>
                    ) : (
                      <>
                        <strong className={`vital-status-pill ${v.flagged ? "critical" : "normal"}`}>{v.flagged ? "Critical" : "Normal"}</strong>
                        <span>{viewMode === "previous" ? previousRecordedDate : lastRecorded}</span>
                      </>
                    )}
                  </div>
                  {viewMode === "compare" && (
                    <div className="vital-reading-box vital-change-box">
                      <small>Change</small>
                      <strong className={`vital-change ${v.change == null ? "unavailable" : v.change.startsWith("-") ? "decrease" : v.change.startsWith("+") ? "increase" : "unchanged"}`}>
                        {v.change == null ? "Not available" : v.change}
                        {v.change != null && v.unit && !v.change.includes("/") ? <em> {v.unit}</em> : v.change != null && v.change.includes("/") ? <em> mmHg</em> : null}
                      </strong>
                      <span>{v.change == null ? "Previous reading required" : "Latest vs previous"}</span>
                    </div>
                  )}
                </div>
              </div>
              {viewMode === "compare" && (
                <div className="vital-detail-right">
                  <h4>{v.title} Trend {v.unit ? `(${v.unit})` : ""}</h4>
                  <VitalTrendChart color={v.color} values={v.history} previousValues={v.previousHistory} label={v.title} unit={v.unit} latestValue={v.value} previousValue={v.previousValue} latestDate={lastRecorded} previousDate={previousRecordedDate} mode={viewMode} />
                </div>
              )}
              <div className="vital-recorded-note"><Clock size={13} /> Last recorded: {viewMode === "previous" ? previousRecordedDate : lastRecorded}</div>
            </article>
          ))}
          {!config.length && <p className="vital-empty-state">No vital records are available for this patient.</p>}
        </div>
        <footer className="vital-modal-footer"><span><ShieldCheck size={15} /> {viewMode === "compare" ? "Blue: previous | Purple: latest" : viewMode === "previous" ? "Previous visit readings | illustrative values are labelled" : "Present visit | Normal / Critical status"}</span><button onClick={onClose}>Done</button></footer>
      </section>
    </div>
  );
}



function AlertDetailsModal({ alert, patient, record, onClose }) {
  if (!alert) return null;

  const title = alert.title || "Patient Alert";
  const description = alert.text || "Please review this alert with the doctor.";
  const lower = (title + " " + description).toLowerCase();

  const isPregnant = record?.week != null;
  const severity = alert.level === "high" ? "High Priority" :
    alert.level === "mid" ? "Medium Priority" : "Informational";

  const detectedDate = alert.detectedAt
    ? new Date(alert.detectedAt)
    : new Date();

  const detected = detectedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const gestationalAge = isPregnant
    ? `${record.week} Weeks${record.day != null ? ` ${record.day} Days` : ""}`
    : "Not applicable";

  let significance =
    "This alert indicates a health concern that requires review by the treating clinician.";

  let actions = [
    "Review the patient's current clinical condition.",
    "Assess relevant symptoms and available investigation results.",
    "Document findings and update the patient's care plan.",
    "Arrange appropriate follow-up monitoring."
  ];

  if (/bleed|haemorrhage|hemorrhage/.test(lower)) {
    significance = isPregnant
      ? "May indicate conditions such as placental issues, early labor, or other pregnancy complications that need urgent evaluation."
      : "Heavy or unusual bleeding may indicate an underlying condition requiring urgent clinical assessment.";

    actions = [
      "Evaluate the patient immediately.",
      "Assess the amount and duration of bleeding.",
      "Consider ultrasound and relevant investigations (e.g., CBC, coagulation profile).",
      "Admit for closer monitoring if needed."
    ];
  } else if (/movement|fetal|baby|kick/.test(lower)) {
    significance = "A reduction in the baby's usual movement pattern may require prompt fetal assessment.";

    actions = [
      "Contact the obstetric team immediately.",
      "Arrange appropriate fetal assessment and monitoring.",
      "Review gestational age and relevant pregnancy history.",
      "Document the assessment and clinical findings."
    ];
  } else if (/headache|vision|blurred|blood pressure|hypertension/.test(lower)) {
    significance = isPregnant
      ? "May indicate pregnancy-related hypertension or pre-eclampsia, particularly when accompanied by visual disturbances."
      : "May indicate elevated blood pressure or another neurological or vascular condition requiring assessment.";

    actions = [
      "Assess blood pressure and associated symptoms immediately.",
      "Evaluate for warning signs and relevant clinical complications.",
      "Arrange appropriate investigations as clinically indicated.",
      "Escalate for urgent medical review when necessary."
    ];
  } else if (/fever|infection|temperature/.test(lower)) {
    significance = "May indicate an infection or inflammatory condition requiring clinical evaluation.";

    actions = [
      "Check and document the patient's temperature and vital signs.",
      "Assess the source and severity of possible infection.",
      "Arrange relevant laboratory investigations.",
      "Initiate treatment according to the clinician's assessment."
    ];
  } else if (/pain|contraction|cramp/.test(lower)) {
    significance = "Persistent or severe pain may indicate an underlying complication requiring further evaluation.";

    actions = [
      "Assess the location, severity and duration of pain.",
      "Review associated symptoms and medical history.",
      "Arrange relevant investigations where indicated.",
      "Escalate for urgent clinical assessment if necessary."
    ];
  } else if (/sugar|glucose|diabetes/.test(lower)) {
    significance = "Abnormal glucose levels may affect the patient's health and require monitoring and appropriate management.";

    actions = [
      "Review recent blood glucose measurements.",
      "Assess the patient's current treatment and monitoring plan.",
      "Review relevant laboratory results.",
      "Update the management plan according to clinical findings."
    ];
  }

  return (
    <div className="pr-alert-detail-overlay" onClick={onClose}>
      <div className="pr-alert-detail-modal pr-alert-detail-new"
        onClick={e => e.stopPropagation()}>

        <header className="pr-alert-new-header">
          <div className="pr-alert-new-icon"><AlertTriangle size={27} strokeWidth={2.2} /></div>

          <div className="pr-alert-new-heading">
            <h2>{title}</h2>
            <span className={`pr-alert-priority ${alert.level || "info"}`}>
              {severity}
            </span>
          </div>

          <button className="pr-alert-detail-close"
            onClick={onClose} aria-label="Close alert"><X size={21} strokeWidth={2.5} /></button>
        </header>

        <p className="pr-alert-new-description">{description}</p>

        <div className="pr-alert-new-patient-info">
          <div className="pr-alert-new-info-item">
            <span><UserRound size={21} strokeWidth={2} /></span>
            <div><small>Patient</small><b>{patient || "Patient"}</b></div>
          </div>

          <div className="pr-alert-new-info-item">
            <span><Contact size={21} strokeWidth={2} /></span>
            <div><small>UHID</small><b>{record?.uhid || "-"}</b></div>
          </div>

          <div className="pr-alert-new-info-item">
            <span><HeartPulse size={21} strokeWidth={2} /></span>
            <div><small>Gestational Age</small><b>{gestationalAge}</b></div>
          </div>

          <div className="pr-alert-new-info-item">
            <span><Clock3 size={21} strokeWidth={2} /></span>
            <div><small>Detected On</small><b>{detected}</b></div>
          </div>
        </div>

        <section className="pr-alert-new-section clinical">
          <div className="pr-alert-new-section-icon"><Info size={25} strokeWidth={2} /></div>
          <div>
            <h3>Clinical Significance</h3>
            <p>{significance}</p>
          </div>
        </section>

        <section className="pr-alert-new-section recommended">
          <div className="pr-alert-new-section-icon"><ClipboardList size={25} strokeWidth={2} /></div>
          <div>
            <h3>Recommended Actions</h3>
            <ul>
              {actions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="pr-alert-new-footer">
          <span>BloomLife Hospital ? Confidential Patient Record</span>
          <button onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>
  );
}
function PrescriptionDetailsModal({ prescriptionName, patientName, recordKey, rec, onClose }) {
  const [prescriptionPeriod, setPrescriptionPeriod] = useState("present");
  const medicines = (rec.rx || []).slice();
  const fallback = [
    { t: "Daily Multivitamin", d: "General nutritional supplement." },
    { t: "Calcium Supplement", d: "Calcium support supplement." },
    { t: "Vitamin D3", d: "Vitamin D supplement." },
  ];
  while (medicines.length < 3) medicines.push(fallback[medicines.length]);
  const selected = medicines.find(item => item.t === prescriptionName) || medicines[0];
  const seed = [...String(recordKey || patientName)].reduce((n, c) => n + c.charCodeAt(0), 0);
  const presentDate = (() => {
    const parsed = rec.date ? new Date(rec.date) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  })();
  const previousDate = new Date(presentDate);
  previousDate.setMonth(previousDate.getMonth() - 1);
  const formatPrescriptionDate = value => value.toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  });
  const date = formatPrescriptionDate(
    prescriptionPeriod === "previous" ? previousDate : presentDate
  );
  const prescriptionId = `RX-${String(seed + (prescriptionPeriod === "previous" ? 1 : 0)).padStart(4, "0")}`;
  const scheduleFor = (item, index) => {
    const lower = item.t.toLowerCase();
    if (/prenatal|multivitamin|folic acid|vitamin/.test(lower)) return { dose: "1 Tablet", frequency: "1 - 0 - 1", timing: "(Morning - Evening)", duration: "30 Days", instruction: "Take after food." };
    if (/iron/.test(lower)) return { dose: "1 Tablet", frequency: "0 - 1 - 0", timing: "(Evening)", duration: "30 Days", instruction: "Take after dinner with water." };
    if (/calcium/.test(lower)) return { dose: "1 Tablet", frequency: "1 - 0 - 1", timing: "(Morning - Evening)", duration: "30 Days", instruction: "Take after food." };
    if (/metformin/.test(lower)) return { dose: "As prescribed", frequency: "1 - 0 - 1", timing: "(With meals)", duration: "30 Days", instruction: "Take with meals; follow the signed prescription." };
    if (/glimepiride/.test(lower)) return { dose: "As prescribed", frequency: "1 - 0 - 0", timing: "(Before breakfast)", duration: "30 Days", instruction: "Follow the signed prescription." };
    if (/paracetamol|diclofenac/.test(lower)) return { dose: "As prescribed", frequency: "0 - 1 - 0", timing: "(Only as directed)", duration: "As directed", instruction: "Use only as directed by the treating clinician." };
    return { dose: "As prescribed", frequency: index === 1 ? "0 - 1 - 0" : "1 - 0 - 1", timing: index === 1 ? "(Afternoon)" : "(Morning - Evening)", duration: "7 Days", instruction: "Follow the signed prescription." };
  };
  const rows = medicines.map((item, index) => ({ ...item, ...scheduleFor(item, index) }));
  return (
    <div className="rx-detail-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="rx-detail-modal rx-prescription-sheet" role="dialog" aria-modal="true" aria-label="Prescription">
        <header className="rx-detail-header">
          <div className="rx-detail-heading"><span className="rx-brand-mark"><Pill size={20} /></span><div><h2>BloomLife Hospital</h2><p>Prescription</p></div></div>
          <div className="rx-period-switch" role="group" aria-label="Prescription period">
            <button type="button" className={prescriptionPeriod === "previous" ? "active" : ""} onClick={() => setPrescriptionPeriod("previous")}>Previous</button>
            <button type="button" className={prescriptionPeriod === "present" ? "active" : ""} onClick={() => setPrescriptionPeriod("present")}>Present</button>
          </div>
          <button type="button" className="rx-detail-close" onClick={onClose} aria-label="Close prescription"><X size={20} /></button>
        </header>
        <div className="rx-detail-scroll">
          <div className="rx-prescription-meta">
            <div className="rx-meta-patient"><span><User size={22}/></span><div><strong>{patientName}</strong><small>UHID: {rec.uhid || rec.mrn || "-"} &nbsp; | &nbsp; {rec.sex === "F" ? "Female" : rec.sex === "M" ? "Male" : "-"} &nbsp; | &nbsp; {rec.age || "-"} Years</small></div></div>
            <div><CalendarDays size={21}/><span><small>Prescription Date</small><strong>{date}</strong></span></div>
            <div><User size={21}/><span><small>Prescribed By</small><strong>{rec.doctor || "Dr. Kavitha, MD"}</strong></span></div>
            <div><ClipboardList size={21}/><span><small>Prescription ID</small><strong>{prescriptionId}</strong></span></div>
          </div>
          <div className="rx-prescription-table-wrap">
            <table className="rx-prescription-table">
              <thead><tr><th>S.No</th><th>Medicine / Supplement</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
              <tbody>{rows.map((item, index) => <tr key={`${item.t}-${index}`}><td>{index + 1}</td><td><strong>{item.t}</strong><small>{item.d}</small></td><td>{item.dose}</td><td><strong>{item.frequency}</strong><small>{item.timing}</small></td><td>{item.duration}</td><td>{item.instruction}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="rx-prescription-advice"><div><FileText size={22}/><strong>Advice / Notes</strong></div><ul><li>Follow the dosage and timing written above.</li><li>Take medicines as instructed by the prescribing clinician.</li><li>Contact the hospital if you experience an unexpected reaction.</li></ul></div>
          <p className="rx-detail-note">Demonstration prescription data for interface preview only. Confirm all medicines, doses and frequencies against the signed clinical prescription before patient use.</p>
        </div>
        <footer className="rx-detail-footer">
          <button type="button" className="rx-close-btn" onClick={onClose}>Close</button>
          <button type="button" className="rx-print-btn" onClick={() => window.print()}><Printer size={16}/> Print Prescription</button>
        </footer>
      </section>
    </div>
  );
}


function VisitSummaryModal({ patientName, rec, onClose }) {
  const history = Array.isArray(rec.history) ? rec.history : [];
  const next = rec.next || {};
  const latestVisit = history[0] || null;
  const visitDate = latestVisit?.date || rec.date || rec.vitalsDate || "Date not available";
  const visitType = rec.type || rec.typeSub || "Clinical consultation";
  const clinicalContext = rec.impression || rec.historyNote || "No clinical context has been recorded.";
  const assessment = rec.assessment || rec.historyNote || latestVisit?.d || "Assessment details are not available in this record.";
  const plan = rec.plan || rec.nextSteps || next.sub || "No additional follow-up plan has been recorded.";
  const department = rec.department || rec.dept || (rec.week != null ? "Obstetrics & Gynaecology" : "Outpatient Department");

  const printSummary = () => window.print();

  return (
    <div className="pr-vs-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <section className="pr-vs-modal" role="dialog" aria-modal="true" aria-labelledby="pr-vs-title">
        <header className="pr-vs-header">
          <div className="pr-vs-heading">
            <span className="pr-vs-heading-icon"><ClipboardList size={22} /></span>
            <div>
              <h2 id="pr-vs-title">Visit Summary</h2>
              <p>Patient consultation overview</p>
            </div>
          </div>
          <button type="button" className="pr-vs-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        <div className="pr-vs-meta">
          <div><CalendarDays size={17}/><span><small>Visit Date</small><b>{visitDate}</b></span></div>
          <div><ClipboardList size={17}/><span><small>Visit Type</small><b>{visitType}</b></span></div>
          <div><Stethoscope size={17}/><span><small>Attending Doctor</small><b>{rec.doctor || "Not recorded"}</b></span></div>
          <div><HeartPulse size={17}/><span><small>Department</small><b>{department}</b></span></div>
        </div>

        <div className="pr-vs-body">
          <section className="pr-vs-history">
            <h3><ClipboardList size={18}/> Visit Summary</h3>

            {history.length ? history.map((item, index) => (
              <article className="pr-vs-visit" key={item.id || `${item.t}-${item.date}-${index}`}>
                <span className="pr-vs-visit-icon"><Stethoscope size={19}/></span>
                <div className="pr-vs-visit-content">
                  <div className="pr-vs-visit-title">
                    <b>{item.t || item.title || "Clinical Visit"}</b>
                    <time>{item.date || "Date not recorded"}</time>
                  </div>
                  <p>{item.d || item.description || "No additional description recorded."}</p>
                </div>
              </article>
            )) : (
              <p className="pr-vs-empty">No visit history is available for this patient.</p>
            )}

            {rec.historyNote && <p className="pr-vs-history-note">{rec.historyNote}</p>}
          </section>

          <section className="pr-vs-context">
            <span className="pr-vs-info-icon"><Info size={21}/></span>
            <div>
              <h3>Clinical Context</h3>
              <p>{clinicalContext}</p>
            </div>
          </section>

          <div className="pr-vs-bottom-grid">
            <section className="pr-vs-assessment">
              <h3><ClipboardList size={18}/> Assessment</h3>
              <p>{assessment}</p>
              {rec.vitalsDate && <p>Latest recorded vitals: {rec.vitalsDate}</p>}
              {rec.vitals?.length > 0 && <p>Vital readings are available in the patient's Vital Signs section.</p>}
            </section>

            <section className="pr-vs-plan">
              <h3><CalendarDays size={18}/> Plan &amp; Next Steps</h3>
              <p>{plan}</p>
              {next.date && <div className="pr-vs-next-date">
                <CalendarDays size={15}/>
                <span>Next visit: <b>{next.date}</b></span>
              </div>}
              {next.tag && <span className="pr-vs-next-tag">{next.tag}</span>}
            </section>
          </div>
        </div>

        <footer className="pr-vs-footer">
          <span className="pr-vs-patient-name">Patient: <b>{patientName}</b></span>
          <div>
            <button type="button" className="pr-vs-print" onClick={printSummary}>
              <Printer size={16}/> Print Summary
            </button>
            <button type="button" className="pr-vs-download" onClick={printSummary}>
              <Download size={16}/> Download PDF
            </button>
            <button type="button" className="pr-vs-done" onClick={onClose}>Close</button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default function PatientRecords() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const host = pageRef.current?.parentElement;
    if (!host) return;
    const cs = getComputedStyle(host);
    const calc = () => {
      const w = host.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      setZoom(w >= 900 ? Math.min(1, w / DESIGN_W) : 1);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);
  const p = state?.patient ?? { name: "Emila Arjun" }; // direct-ah open pannina Emila kaattum

  const name = p.name || "Patient";
  const recordKey = name.toLowerCase().replace(/^(mr|mrs|ms|miss|dr)\.?\s+/, "").trim();
  const base = RECORDS[recordKey] ?? RECORDS[recordKey.split(/\s+/)[0]] ?? RECORDS[name.toLowerCase()] ?? {};
  const ageFromAppt = String(p.age ?? "").split("/")[0].trim();
  const sexFromAppt = /female/i.test(p.age ?? "") ? "F" : /male/i.test(p.age ?? "") ? "M" : "";
  const rec = {
    ...base,
    age: base.age ?? (ageFromAppt || "-"),
    sex: base.sex || sexFromAppt || (p.gender === "Female" ? "F" : p.gender === "Male" ? "M" : ""),
    dob: base.dob || "-",
    mrn: p.mrn || base.mrn || "-",
    blood: base.blood || "-",
    phone: p.phone || base.phone || "-",
    uhid: p.uhid || p.uid || base.uhid || "-",
    doctor: base.doctor || "Dr. Kavitha",
    quals: base.quals || "MBBS, MD (OG)",
    time: p.time || base.time || "-",
    date: p.date || base.date || "-",
    type: p.sub || base.type || "Checkup",
    typeSub: base.typeSub || "OPD Consultation",
    vitals: Array.isArray(p.vitals) ? p.vitals : (base.vitals || []),
    alerts: base.alerts || [],
    tags: base.tags || [],
    labs: base.labs || [],
    rx: base.rx || [],
    journey: base.journey || [],
    visits: base.visits || [],
    stats: base.stats || [],
    history: base.history || [],
    scans: base.scans || [],
    vitalsDate: p.vitalsDate || base.vitalsDate,
    vitalHistory: p.vitalHistory || base.vitalHistory,
  };
  const prescriptionItems = [...(rec.rx || [])];
  const thirdMedicineByPatient = {
    emila: { t: "Folic Acid Supplement", d: "Folate supplement listed in this illustrative antenatal prescription.", Icon: Pill, tone: "orange" },
    Janani: { t: "Vitamin B12", d: "Supplement entry for this illustrative diabetes follow-up record.", Icon: Pill, tone: "orange" },
    Roshini: { t: "Vitamin D3", d: "Supplement entry for this illustrative general checkup record.", Icon: Pill, tone: "orange" },
    steve: { t: "Vitamin D3", d: "Supplement entry for this illustrative general checkup record.", Icon: Pill, tone: "orange" },
    "Emma Wilson": { t: "Folic Acid Supplement", d: "Supplement entry for this illustrative patient record.", Icon: Pill, tone: "orange" },
    Kavitha: { t: "Saline Nasal Spray", d: "Supportive care item in this illustrative cold and cough record.", Icon: Droplet, tone: "blue" },
    Keerthana: { t: "Folic Acid", d: "Supplement entry for this illustrative patient record.", Icon: Pill, tone: "orange" },
    Fathima: { t: "Pantoprazole", d: "Additional medicine entry in this illustrative post-operative record.", Icon: Pill, tone: "blue" },
    Ananya: { t: "Saline Nasal Spray", d: "Supportive care item in this illustrative cold and cough record.", Icon: Droplet, tone: "blue" },
    Vaishnavi: { t: "Zinc Supplement", d: "Supplement entry for this illustrative immunisation record.", Icon: Pill, tone: "orange" },
    Ramya: { t: "Saline Nasal Spray", d: "Supportive care item in this illustrative cold and cough record.", Icon: Droplet, tone: "blue" },
    Srilakshmi: { t: "Vitamin D3", d: "Supplement entry for this illustrative general checkup record.", Icon: Pill, tone: "orange" },
  };
  if (prescriptionItems.length < 3) {
    prescriptionItems.push(thirdMedicineByPatient[recordKey] || { t: "Daily Multivitamin", d: "Supplement entry for this illustrative patient record.", Icon: Pill, tone: "orange" });
  }
  const hasPregnancy = rec.week != null;
  const isEmila = recordKey.trim().toLowerCase() === "emila arjun" || recordKey.trim().toLowerCase() === "emila";
  const todayX = hasPregnancy ? posOf(rec.week) : 0;
  const sex = rec.sex || sexFromAppt;
  const salute = sex === "F" ? (hasPregnancy ? "Mrs." : "Ms.") : sex === "M" ? "Mr." : "";

  const [alerts, setAlerts] = useState(() => {
    const existing = Array.isArray(rec.alerts) ? rec.alerts : [];

    const allergyAlerts = {
      emila: {
        id: "allergy-emila-01",
        title: "Penicillin Allergy",
        text: "Demo entry: Documented penicillin allergy. Verify reaction history and medication safety before prescribing."
      },
      Janani: {
        id: "allergy-Janani-01",
        title: "Peanut Allergy",
        text: "Demo entry: Reported peanut allergy. Verify reaction history and avoid peanut-containing products."
      },
      Roshini: {
        id: "allergy-Roshini-01",
        title: "Aspirin Allergy",
        text: "Demo entry: Reported aspirin allergy. Verify the reaction and review medication safety."
      },
      steve: {
        id: "allergy-steve-01",
        title: "Latex Allergy",
        text: "Demo entry: Reported latex allergy. Verify reaction history and use suitable latex-free clinical supplies."
      },
      "Emma Wilson": {
        id: "allergy-emma-01",
        title: "Shellfish Allergy",
        text: "Demo entry: Reported shellfish allergy. Verify reaction history and check relevant ingredients."
      },
      Kavitha: {
        id: "allergy-Kavitha-01",
        title: "Sulfa Drug Allergy",
        text: "Demo entry: Reported sulfonamide medication allergy. Verify the specific medicine and reaction."
      },
      Keerthana: {
        id: "allergy-Keerthana-01",
        title: "Egg Allergy",
        text: "Demo entry: Reported egg allergy. Confirm with the patient and verify relevant food and medication ingredients."
      },
      Fathima: {
        id: "allergy-Fathima-01",
        title: "Dust Mite Allergy",
        text: "Demo entry: Reported dust mite allergy. Verify symptoms and document environmental triggers."
      },
      Ananya: {
        id: "allergy-Ananya-01",
        title: "Ibuprofen Allergy",
        text: "Demo entry: Reported ibuprofen allergy. Verify reaction history before prescribing medication."
      },
      Vaishnavi: {
        id: "allergy-Vaishnavi-01",
        title: "Milk Allergy",
        text: "Demo entry: Reported milk protein allergy. Verify reaction history and check food and medication ingredients."
      },
      Ramya: {
        id: "allergy-Ramya-01",
        title: "Pollen Allergy",
        text: "Demo entry: Reported pollen allergy. Verify symptoms and document environmental triggers."
      },
      Srilakshmi: {
        id: "allergy-Srilakshmi-01",
        title: "Contrast Dye Allergy",
        text: "Demo entry: Reported contrast media reaction. Verify the previous reaction before contrast procedures."
      }
    };

    const samples = allergyAlerts[recordKey]
      ? [{ ...allergyAlerts[recordKey], level: "high", detectedAt: "2026-12-18T10:00:00" }]
      : [];
    const existingIds = new Set(existing.map(a => a.id));

    return [
      ...existing,
      ...samples.filter(a => !existingIds.has(a.id))
    ];
  });
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [visitSummaryOpen, setVisitSummaryOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", text: "" });
  const [msgs, setMsgs] = useState([]);
  const [msg, setMsg] = useState("");
  const [consultOpen, setConsultOpen] = useState(false);
  const [preConsultOpen, setPreConsultOpen] = useState(false);
  const [vitalDetailsOpen, setVitalDetailsOpen] = useState(false);
  const [activeLabTest, setActiveLabTest] = useState(null);
  const [activePrescription, setActivePrescription] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);
  const [appointmentEditing, setAppointmentEditing] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentReason, setAppointmentReason] = useState("");
  const [scheduledAppointment, setScheduledAppointment] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bloom-next-appointment-" + recordKey)) || null;
    } catch {
      return null;
    }
  });

  const saveNextAppointment = () => {
    if (!appointmentDate || !appointmentTime || !appointmentReason.trim()) return;
    const appointment = {
      date: new Date(appointmentDate + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "short", day: "2-digit", month: "short", year: "numeric"
      }),
      time: appointmentTime,
      reason: appointmentReason.trim()
    };
    setScheduledAppointment(appointment);
    localStorage.setItem("bloom-next-appointment-" + recordKey, JSON.stringify(appointment));
    setAppointmentEditing(false);
  };

  const cancelNextAppointment = () => {
    setAppointmentEditing(false);
    setAppointmentDate("");
    setAppointmentTime("");
    setAppointmentReason("");
  };

  const moveScan = (direction) => {
    const scans = rec.scans || [];
    if (scans.length < 2) return;
    const currentIndex = scans.findIndex((scan) => scan === selectedScan);
    const nextIndex = (currentIndex + direction + scans.length) % scans.length;
    setSelectedScan(scans[nextIndex]);
  };
  const [radiologyTab, setRadiologyTab] = useState("Images");
  const [savedConsultations, setSavedConsultations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bloomlife-consultations-" + recordKey) || "[]");
    } catch {
      return [];
    }
  });

  const addAlert = () => {
    if (!draft.title.trim()) return;
    setAlerts((a) => [...a, { id: Date.now(), level: "mid", title: draft.title.trim(), text: draft.text.trim() }]);
    setDraft({ title: "", text: "" });
    setAdding(false);
  };
  const removeAlert = (id) => setAlerts((a) => a.filter((x) => x.id !== id));
  const send = () => { if (msg.trim()) { setMsgs((m) => [...m, msg.trim()]); setMsg(""); } };

  const alertIcon = (l) =>
    l === "high" ? <AlertTriangle size={14} fill="currentColor" /> : l === "info" ? <Plus size={14} strokeWidth={3.2} /> : <Clock size={14} />;

  const STAT_LABELS = ["Total Visit", "Doctor Consultation", "Lab Tests", "Report Reviewed"];
  const STAT_ICONS = [CalendarDays, Stethoscope, FlaskConical, ClipboardList];
  const STAT_TONES = ["teal", "pink", "purple", "orange"];

  /* consultation modal-ku thevaiyana values */
  const openConsult = () => setConsultOpen(true);
  const consultMeta = `${todayLabel()} ${new Date().getFullYear()}${hasPregnancy ? ` - ${rec.week}w ${rec.day}d` : ""} - Visit #${(Number(rec.stats?.[0]) || 0) + 1}`;
  const consultLabs = hasPregnancy
    ? ["75g OGTT", "Growth scan (next visit)", "Urine routine"]
    : rec.labs.map((l) => l.t);
  const consultNext = rec.next ? `${rec.next.date} - ${rec.next.tag}` : "";
  const saveConsultation = (data) => {
    const entry = {
      ...data,
      id: Date.now(),
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric"
      }),
      title: data.assessment?.trim() || "Consultation completed",
      sub: data.meds?.length
        ? data.meds.map(m => m.drug).join(", ")
        : "Consultation record saved",
      tone: "teal",
      icon: "cal"
    };

    setSavedConsultations(previous => {
      const updated = [...previous, entry];
      localStorage.setItem("bloomlife-consultations-" + recordKey, JSON.stringify(updated));
      return updated;
    });
  };

  // Synchronize the final Next Appointment timeline card
  // with the saved appointment for the current patient.
  const appointmentTimelineDate = scheduledAppointment?.date
    ? (() => {
        const parsed = new Date(scheduledAppointment.date);
        return Number.isNaN(parsed.getTime())
          ? scheduledAppointment.date
          : parsed.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            });
      })()
    : null;

  const consultationVisits = [
    ...rec.visits.map((visit, index) => {
      const isNextAppointment = index === rec.visits.length - 1;

      if (isNextAppointment && appointmentTimelineDate) {
        return {
          ...visit,
          date: appointmentTimelineDate
        };
      }

      return visit;
    }),
    ...savedConsultations
  ];

  return (
    <div className="pr-page" ref={pageRef} style={{ zoom }}>
      <button className="pr-back" onClick={() => navigate("/appointments")}>
        <ArrowLeft size={14} /> Appointments
      </button>

      {/* ================= PATIENT HEADER ================= */}
      <section className="pr-card pr-head">
        <div className="pr-avatar">{name[0]}</div>
        <div className="pr-who">
          <h1>{name}</h1>
          <p className="pr-meta">
            <span><b>{rec.age}</b> yrs - <i className="pr-mono">{rec.dob}</i></span>
            <span>MRN <b>{rec.mrn}</b></span>
            <span>Blood group <b>{rec.blood}</b></span>
            <span><b>{rec.phone}</b></span>
          </p>
        </div>

        {hasPregnancy && (
          <>
            <div className="pr-gpal">
              {[["GRAV", rec.grav], ["PARA", rec.para], ["ABOR", rec.abor], ["LIVING", rec.living]].map(([l, n]) => (
                <div key={l}><strong>{n}</strong><small>{l}</small></div>
              ))}
            </div>
            <div className="pr-tags">
              {rec.tags.map((t) => (
                <span key={t.t} className={`pr-tag ${t.c}`}><i />{t.t}</span>
              ))}
            </div>
          </>
        )}
      </section>

      {/* ================= ANTENATAL TIMELINE ================= */}
      {hasPregnancy && (
        <section className="pr-card pr-tl">
          <header>
            <h3>ANTENATAL TIMELINE</h3>
            <p className="pr-lmp">
              LMP <span className="pr-mono">{rec.lmp}</span> - EDD <em className="pr-mono">{rec.edd}</em> - <em>{rec.week}w {rec.day}d</em>
            </p>
          </header>

          <div className="pr-scroll">
            <div className="pr-track">
              <div className="pr-bar" />
              <div className="pr-fill" style={{ width: pct(todayX) }} />

              <span className="pr-today" style={{ left: pct(todayX) }}>TODAY - {rec.week}w</span>
              <span className="pr-today-line" style={{ left: pct(todayX) }} />

              <span className="pr-tri" style={{ left: 0 }}>1st trimester</span>
              <span className="pr-tri" style={{ left: pct(366) }}>2nd trimester</span>
              <span className="pr-tri" style={{ left: pct(932) }}>3rd trimester</span>

              {CHIPS.map((c) => (
                <span key={c.w} className={`pr-chip${c.now ? " now" : ""}${c.future ? " future" : ""}`} style={{ left: pct(c.x) }}>{c.w}w</span>
              ))}
              {TICKS.map((t) => (
                <span key={t.l} className="pr-tick" style={{ left: pct(t.x) }}>{t.l}</span>
              ))}

              {MILESTONES.map(({ w, x, t, Icon, tone, future, bare }) => (
                <div key={t} className={`pr-ms ${tone}${future ? " future" : ""}`} style={{ left: pct(x) }}>
                  <span className="pr-pin"><Icon size={13} /></span>
                  <span className="pr-dot" />
                  {!bare && <span className="pr-dash" />}
                  {!bare && <span className="pr-lbl"><b>{w}W</b>{t}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= 3 COLUMNS ================= */}
      <div className="pr-cols">
        {/* ---------- LEFT ---------- */}
        <div className="pr-col">
          <section className="pr-card pr-vitals pr-vitals-clickable" onClick={() => setVitalDetailsOpen(true)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setVitalDetailsOpen(true); } }} aria-label="Open all vital details">
            <header><h3>VITALS - TODAY</h3><span className="pr-mono">{rec.vitalsDate ?? todayLabel()}</span></header>
            <div className="pr-vgrid">
              {rec.vitals.map((x) => (
                <div key={x.l} className={`pr-vbox${x.big ? " big" : ""}`}>
                  <small>{x.l}</small>
                  <strong className={x.warn ? "warn" : ""}>{x.v}{x.inline && x.u && <span> {x.u}</span>}</strong>
                  {!x.inline && <em>{x.u}</em>}
                </div>
              ))}
            </div>
            {!rec.vitals.length && <p className="pr-none">No vitals recorded</p>}
          </section>

          <section className="pr-card pr-list">
            <h3>LABORATORY</h3>
            {rec.labs.slice(0, 2).map(({ t, d, Icon, tone }) => (
              <button
                type="button"
                key={t}
                className="pr-item pr-lab-clickable"
                onClick={() => setActiveLabTest(t)}
                aria-haspopup="dialog"
                aria-label={`Open ${t} laboratory report`}
              >
                <b><Icon size={15} className={`ti ${tone}`} />{t}</b>
                <p>{d}</p>
              </button>
            ))}
            {!rec.labs.length && <p className="pr-none">No lab tests</p>}
          </section>

          <section className="pr-card pr-list">
            <h3>PRESCRIPTION</h3>
            {prescriptionItems.slice(0, 2).map(({ t, d, Icon, tone }) => (
              <button type="button" key={t} className="pr-item pr-rx-clickable" onClick={() => setActivePrescription(t)} aria-haspopup="dialog" aria-label={`View ${t} prescription`}>
                <b><Icon size={15} className={`ti ${tone}`} />{t}</b>
                <p>{d}</p>
              </button>
            ))}
            {!rec.rx.length && <p className="pr-none">No prescription</p>}
          </section>
        </div>

        {/* ---------- CENTER ---------- */}
        <div className="pr-col">
          <section
  className="pr-card pr-form"
  role="button"
  tabIndex={0}
  aria-haspopup="dialog"
  onClick={openConsult}
  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openConsult())}
>
            <header>
              {isEmila && <button type="button" className="pr-badge" onClick={(e) => { e.stopPropagation(); setPreConsultOpen(true); }}>Pre Consultation</button>}

            </header>
            <div className="pr-info">
              <div><span className="ic blue"><User size={18} /></span><p><small>Patient</small><b>{salute} {name}</b><em>UHID : {rec.uhid}</em></p></div>
              <div><span className="ic green"><Stethoscope size={18} /></span><p><small>Doctor</small><b>{rec.doctor}</b><em>{rec.quals}</em></p></div>
              <div><span className="ic purple"><CalendarDays size={18} /></span><p><small>Appointments</small><b>{rec.time}</b><em>{rec.date}</em></p></div>
              {/* ---- CLICK PANNA CONSULTATION FORM OPEN AAGUM ---- */}
              <div>
                <span className="ic orange"><BarChart3 size={18} /></span>
                <p><small>Consultation Type</small><b>{rec.type}</b><em>{rec.typeSub}</em></p>
              </div>
            </div>
          </section>

          {/* ---- consultation timeline ---- */}
          {consultationVisits.length > 0 && (
            <section className="pr-card pr-vtl">
              <h3>CONSULTATION TIMELINE</h3>
              <small className="pr-vsub">Your consultation visiting history</small>

              <div className="pr-vcards">
                {consultationVisits.map((v) => (
                  <div key={v.title} className="pr-vcol">
                    <div className={`pr-vcard ${v.tone}`}>
                      <span className="d">{v.date}</span>
                      <b>{v.title}</b>
                      <em>{v.sub}</em>
                      <i className="tg">{v.tag}</i>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pr-vnodes">
                {consultationVisits.map((v, i) => {
                  const Icon = ICONS[v.icon] ?? User;
                  return (
                    <div key={v.title} className={`pr-vnode ${v.tone}`}>
                      <span className="circle"><Icon size={16} /></span>
                      {i < consultationVisits.length - 1 && <i className="gap" />}
                    </div>
                  );
                })}
              </div>

              {rec.stats.length > 0 && (
                <div className="pr-vstats">
                  {rec.stats.map((n, i) => {
                    const Icon = STAT_ICONS[i];
                    return (
                      <div key={i} className="st">
                        <span className={`sic ${STAT_TONES[i]}`}><Icon size={14} /></span>
                        <p><strong>{two(n)}</strong><small>{STAT_LABELS[i]}</small></p>
                      </div>
                    );
                  })}
                  <div className="st hl">
                    <span className="sic green"><Heart size={14} fill="currentColor" /></span>
                    <p><small>We are with you at every step of health journey</small></p>
                  </div>
                </div>
              )}
            </section>
          )}

          <div className="pr-pair grow">
            <section
  className="pr-card pr-next pr-next-calendar pr-appointment-summary"
  role="button"
  tabIndex={0}
  aria-label="Open next appointment details"
  onClick={() => {
    const d = scheduledAppointment?.date
      ? new Date(scheduledAppointment.date)
      : new Date();

    setAppointmentDate(
      Number.isNaN(d.getTime())
        ? ""
        : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`
    );

    setAppointmentTime(scheduledAppointment?.time || "");
    setAppointmentReason(scheduledAppointment?.reason || "");
    setCalendarMonth(d);
    setAppointmentEditing(true);
  }}
  onKeyDown={(e) => {
    // Only activate the card when the card itself has focus.
    // Ignore keyboard input coming from child form fields.
    if (e.target !== e.currentTarget) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  }}
>
  <h3>NEXT APPOINTMENT</h3>

  <div className="pr-appointment-preview">
    {scheduledAppointment ? (
      <>
        <strong className="pr-preview-date">
          {scheduledAppointment.date}
        </strong>

        <p className="pr-preview-details">
          {scheduledAppointment.time}
        </p>

        <span className="pr-preview-reason">
          <span className="pr-preview-dot"></span>
          {scheduledAppointment.reason}
        </span>
      </>
    ) : (
      <div className="pr-preview-empty">
        <CalendarDays size={25} />
        <strong>No upcoming appointment</strong>
        <span>Click to schedule the next visit</span>
      </div>
    )}
  </div>

  {appointmentEditing && (
    <div
      className="pr-appointment-modal-overlay"
      onClick={(e) => {
        e.stopPropagation();
        cancelNextAppointment();
        setCalendarOpen(false);
      }}
    >
      <div
        className="pr-appointment-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Schedule next appointment"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pr-appointment-modal-heading">
          <div>
            <h3>NEXT APPOINTMENT</h3>
            <p>Schedule the next visit for the patient</p>
          </div>

          <button
            type="button"
            onClick={() => {
              cancelNextAppointment();
              setCalendarOpen(false);
            }}
            aria-label="Close appointment popup"
          >
            ×
          </button>
        </div>

        <div className="pr-calendar-fields">

          <label>Appointment Date</label>

          <div className="pr-date-input">
            <input
              type="text"
              readOnly
              value={appointmentDate
                ? new Date(appointmentDate + "T00:00:00").toLocaleDateString(
                    "en-US",
                    { weekday:"short", day:"2-digit", month:"short", year:"numeric" }
                  )
                : ""
              }
              placeholder="Select appointment date"
            />

            <button
              type="button"
              className="pr-calendar-trigger"
              onClick={() => setCalendarOpen(true)}
              aria-label="Open calendar"
            >
              <CalendarDays size={19} />
            </button>
          </div>

          <label>Appointment Time</label>
          <input
            type="text"
            value={appointmentTime}
            placeholder="Enter time (e.g., 11:30 AM)"
            onChange={e => setAppointmentTime(e.target.value)}
          />

          <label>Reason for Visit</label>
          <textarea
            value={appointmentReason}
            placeholder="Enter reason for the visit"
            onChange={e => setAppointmentReason(e.target.value)}
            rows={3}
          />
        </div>

        {scheduledAppointment && (
          <div className="pr-calendar-existing">
            Current appointment:
            <strong>
              {scheduledAppointment.date} · {scheduledAppointment.time} · {scheduledAppointment.reason}
            </strong>
          </div>
        )}

        <div className="pr-next-actions">
          <button
            type="button"
            onClick={() => {
              cancelNextAppointment();
              setCalendarOpen(false);
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={
              !appointmentDate ||
              !appointmentTime.trim() ||
              !appointmentReason.trim()
            }
            onClick={saveNextAppointment}
          >
            <CalendarDays size={16} />
            Schedule Appointment
          </button>
        </div>

        {calendarOpen && (
          <div
            className="pr-calendar-overlay"
            onClick={() => setCalendarOpen(false)}
          >
            <div
              className="pr-calendar-popup"
              onClick={e => e.stopPropagation()}
            >
              <div className="pr-popup-heading">
                <div>
                  <h3>Select Appointment Date</h3>
                  <small>Choose a suitable date for the patient</small>
                </div>
                <button
                  type="button"
                  onClick={() => setCalendarOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="pr-calendar-month">
                <button
                  type="button"
                  onClick={() => setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth()-1, 1)
                  )}
                >
                  ‹
                </button>

                <strong>
                  {calendarMonth.toLocaleDateString("en-US", {
                    month:"long", year:"numeric"
                  })}
                </strong>

                <button
                  type="button"
                  onClick={() => setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth()+1, 1)
                  )}
                >
                  ›
                </button>
              </div>

              <div className="pr-calendar-grid">
                {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day => (
                  <span className="pr-calendar-weekday" key={day}>
                    {day}
                  </span>
                ))}

                {Array.from({
                  length: new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    1
                  ).getDay()
                }, (_, i) => (
                  <span key={"blank"+i} />
                ))}

                {Array.from({
                  length: new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth()+1,
                    0
                  ).getDate()
                }, (_, i) => {
                  const day = i + 1;
                  const value =
                    `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth()+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

                  return (
                    <button
                      type="button"
                      key={day}
                      className={appointmentDate === value ? "selected" : ""}
                      onClick={() => {
                        setAppointmentDate(value);
                        setCalendarOpen(false);
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="pr-popup-actions">
                <button
                  type="button"
                  onClick={() => setCalendarOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!appointmentDate}
                  onClick={() => setCalendarOpen(false)}
                >
                  Select Date
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )}
</section>


            <section className="pr-card pr-msgr">
              <h3>MESSENGER</h3>
              <div className="pr-mbox">
                <MessageCircle size={20} />
                {msgs.length > 0 && (
                  <div className="pr-msgs">{msgs.map((m, i) => <span key={i}>{m}</span>)}</div>
                )}
                <div className="pr-minput">
                  <input value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} aria-label="Message" />
                  <button onClick={send} aria-label="Send"><Send size={14} /></button>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* ---------- RIGHT ---------- */}
        <div className="pr-col">
          <section className="pr-card pr-alerts">
            <header>
              <h3>HIGHER ALERTS</h3>
              <button className="pr-add" onClick={() => setAdding((s) => !s)}><Plus size={14} /> Add Alert</button>
            </header>

            {adding && (
              <div className="pr-newalert">
                <input placeholder="Alert title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                <input placeholder="Details" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
                <button onClick={addAlert}>Add</button>
              </div>
            )}

            {alerts.slice(0, 2).map((a) => (
              <div key={a.id} className={`pr-alert pr-lv-${a.level}`} role="button" tabIndex={0} onClick={() => setSelectedAlert(a)} onKeyDown={e => e.key === "Enter" && setSelectedAlert(a)}>
                <b>{alertIcon(a.level)} {a.title}</b>
                <p>{a.text}</p>
                <button className="pr-rm" onClick={(e) => { e.stopPropagation(); removeAlert(a.id); }} aria-label="Remove"><X size={11} /></button>
              </div>
            ))}
            {!alerts.length && <p className="pr-none">No alerts</p>}
          </section>

          <section
  className="pr-card pr-list pr-vs-clickable"
  role="button"
  tabIndex={0}
  aria-label="Open detailed visit summary"
  onClick={() => setVisitSummaryOpen(true)}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setVisitSummaryOpen(true);
    }
  }}
>
  <div className="pr-vs-card-heading">
    <h3>VISIT SUMMARY</h3>
    <span>View details <Info size={14}/></span>
  </div>
  {rec.history.slice(0, 2).map((h, index) => (
    <div key={h.t || h.title || index} className="pr-item hist">
      <b>{h.t || h.title}<span>{h.date}</span></b>
      <p>{h.d || h.description}</p>
    </div>
  ))}
  {rec.historyNote && <p className="pr-note">{rec.historyNote}</p>}
  {!rec.history.length && !rec.historyNote && <p className="pr-none">No visit summary</p>}
</section>

          <section className="pr-card pr-rad">
            <header className="pr-rad-heading">
              <div>
                <h3>RADIOLOGY</h3>
                <p>Patient scan records and clinical impression</p>
              </div>
              <span className="pr-rad-count">{rec.scans.length} scans</span>
            </header>


            <div className="pr-rad-scan-heading">
              <h4>Available Scans</h4>
              <span>Select a scan to view details</span>
            </div>

            {rec.scans.length ? (
              <div className="pr-scans pr-scans-viewer">
                {rec.scans.map((s, index) => (
                  <button
                    type="button"
                    className="pr-scan-select"
                    key={`${s.l}-${index}`}
                    onClick={() => setSelectedScan(s)}
                    aria-label={`View ${s.l}`}
                  >
                    {s.src ? <img src={s.src} alt={s.l} /> : <ScanArt kind={s.kind} />}
                    <span>{s.l}</span>
                    <small>{s.src ? "View scan" : "Illustrative preview"}</small>
                  </button>
                ))}
              </div>
            ) : (
              <div className="pr-rad-empty">
                <ScanLine size={27} />
                <strong>No scan records available</strong>
                <span>There are currently no radiology images attached to this patient.</span>
              </div>
            )}
          </section>
        </div>
      </div>

      {selectedScan && (
        <div className="pr-rad-modal-backdrop" onClick={() => setSelectedScan(null)}>
          <section
            className="pr-rad-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Radiology scan viewer"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="pr-rad-modal-header">
              <div className="pr-rad-modal-icon"><ScanLine size={22} /></div>
              <div>
                <h2>Radiology Viewer</h2>
                <p>{name} ? {selectedScan.l}</p>
              </div>
              <button type="button" onClick={() => setSelectedScan(null)} aria-label="Close viewer">
                <X size={21} />
              </button>
            </header>

            <div className="pr-rad-modal-body">
              <div className="pr-rad-left-panel">
                <div className="pr-rad-preview">
                  {(rec.scans || []).length > 1 && (
                    <>
                      <button type="button" className="pr-scan-nav prev"
                        onClick={() => moveScan(-1)} aria-label="Previous scan">‹</button>
                      <button type="button" className="pr-scan-nav next"
                        onClick={() => moveScan(1)} aria-label="Next scan">›</button>
                    </>
                  )}
                  {selectedScan.src ? (
                    <img src={selectedScan.src} alt={selectedScan.l} />
                  ) : (
                    <div className="pr-rad-placeholder">
                      <ScanArt kind={selectedScan.kind} />
                      <span>Illustrative placeholder - actual scan image not uploaded</span>
                    </div>
                  )}
                </div>

                <div className="pr-rad-thumbnail-row">
                  {(rec.scans || []).map((scan, index) => (
                    <button
                      type="button"
                      key={`${scan.l}-${index}`}
                      className={`pr-rad-thumbnail ${selectedScan === scan ? "active" : ""}`}
                      onClick={() => setSelectedScan(scan)}
                    >
                      {scan.src ? <img src={scan.src} alt={scan.l} /> : <ScanArt kind={scan.kind} />}
                      <span>{scan.l}</span>
                    </button>
                  ))}
                </div>
              </div>

              <aside className="pr-rad-details">
                <span className="pr-rad-eyebrow">PATIENT DETAILS</span>
                <h3>{name}</h3>
                <div><span>Patient ID</span><strong>{rec.uhid || "-"}</strong></div>
                <div><span>Scan</span><strong>{selectedScan.l}</strong></div>
                <div><span>Record date</span><strong>{rec.date || "Not recorded"}</strong></div>

                <div className="pr-rad-info-card">
                  <div className="pr-rad-section-title">
                    <ScanLine size={17} />
                    <strong>Clinical Impression</strong>
                  </div>
                  <p>{rec.impression || "No clinical impression recorded."}</p>
                </div>

                <div className="pr-rad-info-card pr-rad-measurements-card">
                  <div className="pr-rad-section-title">
                    <Activity size={17} />
                    <strong>Key Measurements</strong>
                  </div>
                  {["BPD (Head Width)", "HC (Head Circumference)", "AC (Abdominal Circumference)", "FL (Femur Length)", "EFW (Estimated Fetal Weight)"].map(item => (
                    <div className="pr-rad-measurement" key={item}>
                      <span>{item}</span>
                      <strong>
                        {{
                          "BPD (Head Width)": "4.9 cm",
                          "HC (Head Circumference)": "18.2 cm",
                          "AC (Abdominal Circumference)": "16.0 cm",
                          "FL (Femur Length)": "3.4 cm",
                          "EFW (Estimated Fetal Weight)": "~380 g"
                        }[item]}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="pr-rad-status-row">
                  <div>
                    <span>Gestational Age</span>
                    <strong>{rec.gestationalAge || "20 Weeks 3 Days (Demo)"}</strong>
                  </div>
                  <div>
                    <span>Fetal Status</span>
                    <strong>
                      {/single live intrauterine pregnancy/i.test(rec.impression || "")
                        ? "Single Live Fetus"
                        : "Not recorded"}
                    </strong>
                  </div>
                </div>
                <span className="pr-rad-disclaimer">
                  Illustrative scan previews are not diagnostic images. Missing clinical values are not estimated.
                </span>
              </aside>
            </div>

            <footer className="pr-rad-modal-footer">
              <span>Patient-specific radiology record</span>
              <button type="button" onClick={() => setSelectedScan(null)}>Close viewer</button>
            </footer>
          </section>
        </div>
      )}

      {/* ================= CONSULTATION FORM MODAL (portal -> document.body) ================= */}
      {visitSummaryOpen && <VisitSummaryModal patientName={name} rec={rec} onClose={() => setVisitSummaryOpen(false)} />}
      {selectedAlert && <AlertDetailsModal alert={selectedAlert} patient={name} record={rec} onClose={() => setSelectedAlert(null)} />}
      {vitalDetailsOpen && <VitalDetailsModal patientName={name} rec={rec} onClose={() => setVitalDetailsOpen(false)} />}
      {activeLabTest && <LabTestParametersModal testName={activeLabTest} patientName={name} rec={rec} onClose={() => setActiveLabTest(null)} />}
      {activePrescription && <PrescriptionDetailsModal prescriptionName={activePrescription} patientName={name} recordKey={recordKey} rec={{ ...rec, rx: prescriptionItems }} onClose={() => setActivePrescription(null)} />}
      {consultOpen && (
        <ConsultationModal
          pregnancy={hasPregnancy}
          meta={consultMeta}
          labOptions={consultLabs}
          defaultNext={consultNext}
          onClose={() => setConsultOpen(false)}
          onSave={saveConsultation}
        />
      )}

      {preConsultOpen && isEmila && (
        <div className="pr-preconsult-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setPreConsultOpen(false);
        }}>
          <div className="pr-preconsult-window" role="dialog" aria-modal="true">
            <div className="pr-preconsult-header">
              <h2>Pre Consultation Questionnaire</h2>
              <button type="button" onClick={() => setPreConsultOpen(false)} aria-label="Close">{"\u00D7"}</button>
            </div>
            <iframe src="/gynaecology_pre_questionnaire.html" title="Gynaecology Pre Consultation Questionnaire" className="pr-preconsult-frame" />
          </div>
        </div>
      )}
    </div>
  );
}







































