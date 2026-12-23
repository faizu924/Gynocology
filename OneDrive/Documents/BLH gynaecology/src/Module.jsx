import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Trash2, Search, ArrowLeft, CalendarDays, Ruler, Weight, Droplet, Clock, ScanLine, CheckCircle2, ChevronDown, X,
  MapPin, UserRound, Syringe, HeartPulse,
  ShieldCheck, ClipboardList, Activity
} from "lucide-react";
import { useStore } from "./store.jsx";
import { formatPatientName } from "./utils/patientName.js";
import robertsonXray from "./assets/robertson-xray.webp";
import emilaUltrasound from "./pages/public/scans/full-baby.webp";
import emilaBabyHead from "./pages/public/scans/baby-head.webp";
import emilaBabyLeg from "./pages/public/scans/baby-leg.webp";

export default function Module({ cfg }) {
  const navigate = useNavigate();
  const { data, add, update, remove } = useStore();
  const rows = cfg.key === "patients"
    ? (() => {
        const extraPatients = [
          { id: 6, name: "Kavitha Karthik", sub: "Cold", age: "22/ Female", uid: "1234-5678-9012-72" },
          { id: 7, name: "Keerthana Vignesh", sub: "Vaccination", age: "24/ Female", uid: "1234-5678-9012-72" },
          { id: 8, name: "Fathima Ahmed", sub: "Surgery checkup", age: "22/ Female", uid: "1234-5678-9012-72" },
          { id: 9, name: "Ananya Krishna", sub: "Cold", age: "22/ Female", uid: "1234-5678-9012-72" },
          { id: 10, name: "Vaishnavi Rajesh", sub: "Vaccination", age: "22/ Female", uid: "1234-5678-9012-72" },
          { id: 11, name: "Ramya Suresh", sub: "Cold", age: "22/ Female", uid: "1234-5678-9012-72" },
          { id: 12, name: "Srilakshmi Mohan", sub: "Checkup", age: "22/ Female", uid: "1234-5678-9012-72" }
        ];

        const allAppointments = [...(data.appointments || []), ...extraPatients];
        const merged = [...(data.patients || [])];
        const usedNames = new Set(merged.map(p => (p.name || "").trim().toLowerCase()));

        allAppointments.forEach((a) => {
          const name = (a.name || "").trim();
          const key = name.toLowerCase();
          if (!name || usedNames.has(key)) return;

          const ageText = String(a.age || "");
          const isFemale = /female/i.test(ageText);
          const isMale = /male/i.test(ageText);
          const age = Number.parseInt(ageText, 10) || 22;
          const isExtra = Number(a.id) >= 6;

          merged.push({
            id: `appointment-${a.id}`,
            name,
            age,
            uhid: isExtra
              ? `1234-5678-${9010 + Number(a.id)}-${20 + Number(a.id)}`
              : (a.uid || `1234-5678-${9100 + Number(a.id)}-${30 + Number(a.id)}`),
            gender: isFemale ? "Female" : isMale ? "Male" : "Male",
            phone: `98${String(40000000 + Number(a.id) * 12345).slice(0, 8)}`,
            condition: a.sub || "General Checkup",
            status: "Active"
          });
          usedNames.add(key);
        });

        const uniqueMerged = Array.from(
          new Map(
            merged.map((p) => [
              String(p.name || "").trim().toLowerCase(),
              p
            ])
          ).values()
        );

        return uniqueMerged.map((p, index) => {
          const name = (p.name || "").trim();
          const key = name.toLowerCase();
          const isFemale = String(p.gender || "").toLowerCase() === "female";
          const hasSurname = name.split(/\s+/).length > 1;

          return {
            ...p,
            name: formatPatientName(name, p.gender),
            uhid: p.uhid || `1234-5678-${9200 + index}-${40 + index}`,
            age: p.age || 22,
            gender: p.gender || "Male",
            phone: p.phone || `98${String(50000000 + index * 12345).slice(0, 8)}`,
            condition: p.condition || "General Checkup",
            status: p.status || "Active"
          };
        });
      })()
    : data[cfg.key] || [];
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [selectedFollowup, setSelectedFollowup] = useState(null);
  const [selectedImaging, setSelectedImaging] = useState(null);
  const [selectedLab, setSelectedLab] = useState(null);
  const [labReschedule, setLabReschedule] = useState(false);
  const [labDate, setLabDate] = useState("");
  const [labTime, setLabTime] = useState("10:30");
  const [labStatusOpen, setLabStatusOpen] = useState(false);
  const [labReportOpen, setLabReportOpen] = useState(false);
  const [imagingReschedule, setImagingReschedule] = useState(false);
  const [imagingDate, setImagingDate] = useState("");
  const [imagingTime, setImagingTime] = useState("10:30");
  const [imagingStatusOpen, setImagingStatusOpen] = useState(false);
  const [imagingReportOpen, setImagingReportOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [dateDraft, setDateDraft] = useState("");
  const [timeDraft, setTimeDraft] = useState("10:30");

  const getPatientUhid = (patientName) => {
    const normalizedName = String(patientName || "").trim().toLowerCase();
    const firstName = normalizedName.split(/\s+/)[0];

    const existingPatient = (data.patients || []).find((p) => {
      const name = String(p.name || "").trim().toLowerCase();
      return name === normalizedName || name === firstName;
    });

    const existingAppointment = (data.appointments || []).find((a) => {
      const name = String(a.name || "").trim().toLowerCase();
      return name === normalizedName || name === firstName;
    });

    const knownProfiles = {
      Janani: "BL-2025-0034",
      emila: "BL-2025-0012",
      nandhana: "BL-2025-0018"
    };

    const existingUhid =
      existingPatient?.uhid ||
      existingPatient?.uid ||
      existingAppointment?.uid ||
      knownProfiles[firstName];

    if (existingUhid) return existingUhid;

    const hash = [...(normalizedName || "unknown")].reduce(
      (value, char) => (value * 31 + char.charCodeAt(0)) % 100000,
      7
    );

    return `1234-5678-${1000 + (hash % 9000)}-${10 + (hash % 90)}`;
  };

  const shown = rows.filter((r) => {
    const patientStatus = String(r.status || "Active").trim().toLowerCase();
    const selectedStatus = String(f || "All").trim().toLowerCase();

    const matchesStatus =
      selectedStatus === "all" || patientStatus === selectedStatus;

    const matchesSearch = JSON.stringify(r)
      .toLowerCase()
      .includes(q.trim().toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const submit = (e) => {
    e.preventDefault();
    add(cfg.key, {
      ...(cfg.defaults ? cfg.defaults() : {}),
      prio: "",
      ...form,
      status: cfg.statuses[0]
    });
    setForm({});
    setOpen(false);
  };

  if (cfg.key === "labs" && selectedLab) {
    const test = selectedLab;
    const patientName = test.patient || "Patient";
    const testName = test.test || "Laboratory Test";
    const status = test.status || "Pending";

    const patientKey = patientName.trim().toLowerCase();
    const patientRecord = (data.patients || []).find((patient) =>
      String(patient.name || "").trim().toLowerCase() === patientKey ||
      String(patient.name || "").trim().toLowerCase() === patientKey.split(/\s+/)[0]
    ) || {};
    const profile = {
      uhid: getPatientUhid(patientName),
      age: patientRecord.age ? `${patientRecord.age} Years` : "Not recorded",
      gender: patientRecord.gender || "Not recorded"
    };
    const testInfo = testName.toLowerCase().includes("sugar")
      ? {
          department: "Laboratory",
          requestedBy: "Dr. Arvind Kumar",
          sampleType: "Blood",
          note: "Fasting blood sugar test. Patient advised to maintain 8–10 hours of fasting."
        }
      : testName.toLowerCase().includes("hemoglobin")
      ? {
          department: "Haematology",
          requestedBy: "Dr. Arvind Kumar",
          sampleType: "Blood",
          note: "Haemoglobin assessment requested. Review the laboratory result with the treating doctor."
        }
      : {
          department: "Laboratory",
          requestedBy: "Dr. Arvind Kumar",
          sampleType: "Blood",
          note: "Blood group testing requested. Verify the result and update the patient's laboratory record."
        };

    const stages = ["Test Requested", "Sample Collection", "Result"];
    // Stable patient-and-test-specific demo values. These are UI sample data only.
    const reportSeed = [...`${patientName}|${testName}`].reduce(
      (total, char) => (total * 31 + char.charCodeAt(0)) % 100000,
      17
    );
    const pick = (items, offset = 0) => items[(reportSeed + offset) % items.length];

const reportType = (() => {
  const name = testName.toLowerCase();

  if (name.includes("hemoglobin") || name.includes("haemoglobin") || name === "hb") {
    const hb = (11.8 + (reportSeed % 38) / 10).toFixed(1);
    const rbc = (4.0 + (reportSeed % 20) / 10).toFixed(2);

    return {
      category: "Haematology",
      method: "Automated Haematology Analyzer - Demo CBC Panel",
      rows: [
        ["Haemoglobin (Hb)", `${hb} g/dL`, "Adult reference interval varies"],
        ["Red Blood Cell Count (RBC)", `${4.0 + reportSeed % 20 / 10} million/uL`, "4.0-5.5"],
        ["White Blood Cell Count (WBC)", `${5.0 + reportSeed % 45 / 10} thousand/uL`, "4.0-5.5"],
        ["Platelet Count", `${180 + reportSeed % 121} thousand/uL`, "4.0-5.5"],
        ["Haematocrit (HCT)", `${36 + reportSeed % 100 / 10}%`, "4.0-5.5"],
        ["MCV", `${80 + reportSeed % 16} fL`, "4.0-5.5"],
        ["MCH", `${26 + reportSeed % 45 / 10} pg`, "4.0-5.5"],
        ["MCHC", `${31 + reportSeed % 30 / 10} g/dL`, "4.0-5.5"],
        ["RDW", `${11.5 + reportSeed % 35 / 10}%`, "4.0-5.5"],
        ["Neutrophils", `${50 + reportSeed % 21}%`, "4.0-5.5"],
        ["Lymphocytes", `${20 + reportSeed % 16}%`, "4.0-5.5"]
      ],
      interpretation: "Synthetic demonstration data only. Not verified patient laboratory results."
    };
  }

  if (name.includes("sugar") || name.includes("glucose") || name.includes("fbs")) {
    return {
      category: "Clinical Biochemistry",
      method: "Expanded Glycaemic Demo Panel",
      rows: [
        ["Fasting Blood Glucose", `${82 + reportSeed % 27} mg/dL`, "70-99 mg/dL"],
        ["Post-Prandial Glucose", `${110 + reportSeed % 41} mg/dL`, "70-140 mg/dL"],
        ["Random Blood Glucose", `${100 + reportSeed % 51} mg/dL`, "70-140 mg/dL"],
        ["HbA1c", `${5.0 + reportSeed % 20 / 10}%`, "70-140 mg/dL"],
        ["Estimated Average Glucose", `${100 + reportSeed % 51} mg/dL`, "Derived estimate - demo only"],
        ["Fasting Insulin", `${5 + reportSeed % 16} uIU/mL`, "70-140 mg/dL"],
        ["C-Peptide", `${1.0 + reportSeed % 20 / 10} ng/mL`, "70-140 mg/dL"],
        ["Urine Glucose", "Negative (demo reference)", "Negative (demo reference)"],
        ["Urine Ketones", "Negative (demo reference)", "Negative (demo reference)"],
        ["Serum Fructosamine", `${200 + reportSeed % 51} umol/L`, "70-140 mg/dL"]
      ],
      interpretation: "Synthetic demonstration panel only. These values are not verified patient results."
    };
  }

  if (name.includes("blood group") || name.includes("abo") || name.includes("rh")) {
    return {
      category: "Immunohematology",
      method: "ABO Grouping and Rh Typing",
      rows: [
        ["ABO Blood Group", pick(["A", "B", "AB", "O"]), "A / B / AB / O"],
        ["Rh Factor", pick(["Positive", "Negative (demo reference)"], 3), "Positive / Negative"]
      ],
      interpretation: "Synthetic demo values only. Blood group must be confirmed by the laboratory."
    };
  }

  return {
    category: "Clinical Laboratory",
    method: "Standard Laboratory Analysis",
    rows: [
      [testName, `${10 + reportSeed % 90} units`, "Laboratory-specific reference interval"]
    ],
    interpretation: "Synthetic demo data only. Replace with verified laboratory results."
  };
})();


    const stageIndex = status === "Pending" ? 0 :
      status === "In Progress" ? 1 :
      status === "Completed" ? 2 : -1;

    const saveLabStatus = (value) => {
      update("labs", test.id, { status: value });
      setSelectedLab({ ...test, status: value });
      setLabStatusOpen(false);
    };

    return (
      <main className="card mod lab-detail-page">
        <button className="lab-back" onClick={() => setSelectedLab(null)}>
          <ArrowLeft size={17} /> Back to Lab Tests
        </button>

        <section className="lab-patient-header">
          <div className="lab-patient-avatar"><UserRound size={27} /></div>
          <div className="lab-patient-title">
            <h2>{patientName}</h2>
            <p>
              UHID: {profile.uhid || "Not recorded"}
              <span> | </span>
              Age: {profile.age || "Not recorded"}
              <span> | </span>
              {profile.gender || "Not recorded"}
            </p>
          </div>
          <span className={`lab-status-pill ${status.toLowerCase().replace(/\s+/g, "-")}`}>
            {status}
          </span>
        </section>

        <section className="lab-test-banner">
          <div className="lab-test-icon"><Activity size={25} /></div>
          <div className="lab-test-name">
            <h3>{testName}</h3>
            <p>Laboratory Test</p>
          </div>
          <div className="lab-test-date">
            <CalendarDays size={21} />
            <div><small>Test Date</small><b>{test.date || "Not scheduled"}</b></div>
          </div>
          <div className="lab-test-status">
            <small>Status</small>
            <span>{status}</span>
          </div>
        </section>

        <section className="lab-progress-card">
          <div className="lab-progress-track">
            {stages.map((stage, index) => {
              const StageIcon = index === 0 ? ClipboardList :
                index === 1 ? Activity : CheckCircle2;
              const active = stageIndex >= index;
              return (
                <div className={`lab-progress-step ${active ? "active" : ""}`} key={stage}>
                  <span><StageIcon size={17} /></span>
                  <b>{stage}</b>
                </div>
              );
            })}
          </div>
          {stageIndex < 0 && <p className="lab-cancelled-text">This test is cancelled.</p>}
        </section>

        <section className="lab-info-grid">
          <article>
            <Activity size={20} />
            <div><small>Department</small><b>{test.department || testInfo.department}</b></div>
          </article>
          <article>
            <UserRound size={20} />
            <div><small>Requested By</small><b>{test.requestedBy || testInfo.requestedBy}</b></div>
          </article>
          <article>
            <Droplet size={20} />
            <div><small>Sample Type</small><b>{test.sampleType || testInfo.sampleType}</b></div>
          </article>
        </section>

        <section className="lab-notes-card">
          <h3><ClipboardList size={18} /> Notes</h3>
          <p>{test.note || testInfo.note}</p>
        </section>

        <footer className="lab-actions">
          <div className="lab-status-action-wrap">
            <button className="lab-update-btn" onClick={() => {
              setLabStatusOpen(v => !v);
              setLabReschedule(false);
            }}>
              <Activity size={15} /> Update Status <ChevronDown size={14} />
            </button>
            {labStatusOpen && (
              <div className="lab-status-menu">
                {cfg.statuses.map(s => (
                  <button key={s} onClick={() => saveLabStatus(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="lab-reschedule-btn" onClick={() => {
            setLabDate(test.date || "");
            setLabTime(test.time || "10:30");
            setLabReschedule(v => !v);
            setLabStatusOpen(false);
          }}>
            <CalendarDays size={15} /> Reschedule
          </button>

          {status === "Completed" && (
            <button className="lab-view-report-btn" onClick={() => setLabReportOpen(true)}>
              <ClipboardList size={15} /> View Report
            </button>
          )}
        </footer>

        {labReportOpen && (
          <div className="lab-report-overlay" onClick={() => setLabReportOpen(false)}>
            <section className="lab-report-modal" onClick={(e) => e.stopPropagation()}>
              <header className="lab-report-header">
  <div>
    <small>BLOOMLIFE HOSPITAL</small>
    <h2>Laboratory Investigation Report</h2>
    <p>{reportType.category}</p>
  </div>
  <button
    type="button"
    className="lab-report-close"
    aria-label="Close report"
    onClick={() => setLabReportOpen(false)}
  >
    <X size={20} />
  </button>
</header>

              <div className="lab-report-patient">
                <div><small>Patient Name</small><b>{patientName}</b></div>
                <div><small>Patient UHID</small><b>{profile.uhid || "Not recorded"}</b></div>
                <div><small>Age / Gender</small><b>{profile.age || "Not recorded"} / {profile.gender || "Not recorded"}</b></div>
                <div><small>Test Date</small><b>{test.date || "Not recorded"}</b></div>
                <div><small>Test Name</small><b>{testName}</b></div>
                <div><small>Report Status</small><b className="lab-report-completed">Completed</b></div>
              </div>

              <div className="lab-report-section">
                <h3>Investigation Results</h3>
                <p className="lab-report-method">Method: {reportType.method}</p>
                <div className="lab-report-table-wrap">
                  <table className="lab-report-table">
                    <thead>
                      <tr>
                        <th>Investigation</th>
                        <th>Result</th>
                        <th>Reference Range</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportType.rows.map((item, index) => (
                        <tr key={index}>
                          {item.slice(0, 3).map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lab-report-interpretation">
                <h3>Clinical Interpretation</h3>
                <p>{reportType.interpretation}</p>
              </div>

              <footer className="lab-report-footer">
                <span>Requested by: {test.requestedBy || testInfo.requestedBy}</span>
                <button type="button" onClick={() => setLabReportOpen(false)}>Close Report</button>
              </footer>
            </section>
          </div>
        )}

        {labReschedule && (
          <form className="lab-reschedule-form" onSubmit={e => {
            e.preventDefault();
            const updated = {
              ...test,
              date: labDate,
              time: labTime,
              status: "Pending"
            };
            update("labs", test.id, {
              date: labDate,
              time: labTime,
              status: "Pending"
            });
            setSelectedLab(updated);
            setLabReschedule(false);
          }}>
            <h3>Reschedule Laboratory Test</h3>
            <label>New Test Date</label>
            <input type="date" value={labDate} onChange={e => setLabDate(e.target.value)} required />
            <label>New Test Time</label>
            <input type="time" value={labTime} onChange={e => setLabTime(e.target.value)} required />
            <div>
              <button type="button" onClick={() => setLabReschedule(false)}>Cancel</button>
              <button type="submit">Save Schedule</button>
            </div>
          </form>
        )}
      </main>
    );
  }
  if (cfg.key === "imaging" && selectedImaging) {
    const scan = selectedImaging;
    const patientName = scan.patient || "Patient";
    const scanStatus = scan.status || "Scheduled";
    const scanDate = scan.date || "";
    const scanTime = scan.time || "10:30";
    const scanType = scan.scan || "Medical Scan";
    const normalizedPatient = patientName.trim().toLowerCase();

    const isrobertsonXray =
      normalizedPatient.startsWith("roshini prakash") &&
      scanType.toLowerCase().includes("x-ray");

    const isEmilaUltrasound =
      normalizedPatient.startsWith("emila arjun") &&
      scanType.toLowerCase().includes("ultrasound");

    const reportImage = isrobertsonXray
      ? robertsonXray
      : isEmilaUltrasound
        ? emilaUltrasound
        : null;

    const reportGallery = isEmilaUltrasound
      ? [emilaUltrasound, emilaBabyHead, emilaBabyLeg]
      : reportImage
        ? [reportImage]
        : [];
    const isCancelled = scanStatus === "Cancelled";
    const steps = ["Scheduled", "In Progress", "Completed"];
    const activeStep = isCancelled ? -1 : steps.indexOf(scanStatus);
    const patientProfiles = {
      emila: { age: "28 Years", gender: "Female", uhid: "BL-2025-0012" },
      roshini: { age: "35 Years", gender: "Female", uhid: "BL-2025-0021" }
    };
    const profile = patientProfiles[patientName.trim().toLowerCase().split(/\s+/)[0]] || {};
    const updateScanStatus = (value) => {
      update("imaging", scan.id, { status: value });
      setSelectedImaging({ ...scan, status: value });
      setImagingStatusOpen(false);
    };

    return (
      <main className="card mod im-detail-page">
        <button className="im-back" onClick={() => setSelectedImaging(null)}>
          <ArrowLeft size={17} /> Back to Imaging
        </button>

        <header className="im-detail-header">
          <div className="im-patient-avatar"><UserRound size={34} /></div>
          <div className="im-patient-heading">
            <h2>{patientName}</h2>
            <p>{scanType} <span>•</span> {scanDate || "Date not set"}</p>
          </div>
          <span className={`im-status-pill ${scanStatus.toLowerCase().replace(/\s+/g, "-")}`}>
            {scanStatus}
          </span>
        </header>

        <section className="im-progress-card">
          <div className="im-progress-line">
            {steps.map((step, index) => {
              const StepIcon = index === 0 ? CalendarDays : index === 1 ? ScanLine : CheckCircle2;
              const completed = !isCancelled && activeStep >= index;
              const current = !isCancelled && activeStep === index;
              return (
                <div className={`im-progress-step ${completed ? "complete" : ""} ${current ? "current" : ""}`} key={step}>
                  <span className="im-step-icon"><StepIcon size={18} /></span>
                  <b>{step}</b>
                </div>
              );
            })}
          </div>
          {isCancelled && <p className="im-cancel-message">This scan has been cancelled.</p>}
        </section>

        <section className="im-scan-info">
          <article>
            <CalendarDays size={20} />
            <div><small>Scan Date</small><b>{scanDate || "Not scheduled"}</b></div>
          </article>
          <article>
            <Clock size={20} />
            <div><small>Scan Time</small><b>{scanTime}</b></div>
          </article>
          <article>
            <ScanLine size={20} />
            <div><small>Scan Type</small><b>{scanType}</b></div>
          </article>
        </section>

        <section className="im-patient-summary">
          <h3>Patient Information</h3>
          <div className="im-summary-grid">
            <div><small>Patient Name</small><b>{patientName}</b></div>
            <div><small>UHID</small><b>{profile.uhid || "Not recorded"}</b></div>
            <div><small>Age</small><b>{profile.age || "Not recorded"}</b></div>
            <div><small>Gender</small><b>{profile.gender || "Not recorded"}</b></div>
          </div>
        </section>

        <footer className="im-detail-actions">
          {scanStatus === "Completed" && (
            <button
              type="button"
              className="im-view-report-btn"
              onClick={() => setImagingReportOpen(true)}
            >
              <ClipboardList size={15} /> View Report
            </button>
          )}
          <button
            className="im-reschedule-btn"
            onClick={() => {
              setImagingDate(scanDate);
              setImagingTime(scanTime);
              setImagingReschedule((v) => !v);
              setImagingStatusOpen(false);
            }}
          >
            <CalendarDays size={15} /> Reschedule
          </button>
          <div className="im-status-action-wrap">
            <button className="im-update-btn" onClick={() => {
              setImagingStatusOpen((v) => !v);
              setImagingReschedule(false);
            }}>
              <CheckCircle2 size={15} /> Update Status <ChevronDown size={14} />
            </button>
            {imagingStatusOpen && (
              <div className="im-status-menu">
                {cfg.statuses.map((status) => (
                  <button key={status} onClick={() => updateScanStatus(status)}>
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </footer>

        {imagingReportOpen && scanStatus === "Completed" && (
          <div
            className="im-report-overlay"
            onClick={() => setImagingReportOpen(false)}
          >
            <section
              className="im-report-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="im-report-header">
                <div>
                  <span className="im-report-preview-label">Preview</span>
                  <h2>Imaging Report</h2>
                  <p>{patientName} · {scanType}</p>
                </div>
                <button
                  type="button"
                  className="im-report-close"
                  onClick={() => setImagingReportOpen(false)}
                  aria-label="Close report"
                >
                  <X size={20} />
                </button>
              </header>

              <div className="im-report-patient-details">
                <div><small>Patient</small><b>{patientName}</b></div>
                <div><small>UHID</small><b>{profile.uhid || "Not recorded"}</b></div>
                <div><small>Scan Date</small><b>{scanDate || "Not recorded"}</b></div>
                <div><small>Scan Type</small><b>{scanType}</b></div>
              </div>

              {reportGallery.length > 0 ? (
                <div className="im-report-images">
                  {reportGallery.map((image, index) => (
                    <div className="im-report-image-card" key={image}>
                      <img
                        src={image}
                        alt={`${patientName} ${scanType} view ${index + 1}`}
                      />
                      {reportGallery.length > 1 && (
                        <small>
                          {["Full View", "Head View", "Leg View"][index]}
                        </small>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="im-report-empty">
                  No report image is available for this scan.
                </div>
              )}

              <footer className="im-report-footer">
                <span><CheckCircle2 size={15} /> Scan Completed</span>
                <button
                  type="button"
                  onClick={() => setImagingReportOpen(false)}
                >
                  Close Report
                </button>
              </footer>
            </section>
          </div>
        )}

        {imagingReschedule && (
          <form className="im-reschedule-form" onSubmit={(e) => {
            e.preventDefault();
            update("imaging", scan.id, {
              date: imagingDate,
              time: imagingTime,
              status: "Scheduled"
            });
            setSelectedImaging({
              ...scan, date: imagingDate, time: imagingTime, status: "Scheduled"
            });
            setImagingReschedule(false);
          }}>
            <h3>Reschedule Scan</h3>
            <label>New Scan Date</label>
            <input type="date" value={imagingDate} onChange={(e) => setImagingDate(e.target.value)} required />
            <label>New Scan Time</label>
            <input type="time" value={imagingTime} onChange={(e) => setImagingTime(e.target.value)} required />
            <div>
              <button type="button" onClick={() => setImagingReschedule(false)}>Cancel</button>
              <button type="submit">Save Schedule</button>
            </div>
          </form>
        )}
      </main>
    );
  }
  if (cfg.key === "followups" && selectedFollowup) {
    const patient = selectedFollowup;
    const reason = String(patient.reason || "").toLowerCase();
    const vaccine = reason.includes("vaccine") || reason.includes("vaccin");
    const name = patient.patient || "Patient";

    // Illustrative profile values; replace with verified patient records when available.
    const profiles = {
      "Emma Wilson": {
        age: "24 Years", gender: "Female",
        height: "169 cm", weight: "64 kg",
        bloodType: "A+ Positive", gestationalAge: "20 Weeks 3 Days"
      },
      "Sneha Ramesh": {
        age: "27 Years", gender: "Female",
        height: "175 cm", weight: "72 kg",
        bloodType: "B+ Positive"
      }
    , roshini: { uhid: "BL-2025-0021", age: "35 Years", gender: "Female" } };

    const profile = profiles[name.toLowerCase()] || {};

    const detail = vaccine
      ? {
          title: "Vaccination Follow-up",
          subtitle: "Immunisation and dose review",
          icon: Syringe,
          department: "Paediatrics & Gynaecology",
          description: "Follow-up visit to review the patient's vaccination schedule and administer or verify the next recommended dose.",
          items: [
            ["Purpose", "Vaccine dose review"],
            ["Review", "Check previous vaccination record"],
            ["Assessment", "Check for any previous reactions"],
            ["Next action", "Verify dose and update immunisation record"]
          ]
        }
      : {
          title: "Fever Follow-up",
          subtitle: "Clinical review and symptom monitoring",
          icon: HeartPulse,
          department: "General Medicine",
          description: "Follow-up consultation to assess fever progression, review symptoms and evaluate the patient's recovery.",
          items: [
            ["Purpose", "Fever and recovery review"],
            ["Review", "Check temperature and symptoms"],
            ["Assessment", "Review hydration and general condition"],
            ["Next action", "Doctor evaluation and further care if required"]
          ]
        };

    const DetailIcon = detail.icon;

    return (
      <main className="card mod fu-detail-page">
        <button className="fu-back" onClick={() => setSelectedFollowup(null)}>
          <ArrowLeft size={17} /> Back to Follow Ups
        </button>

        <section className="fu-patient-card">
  <div className="fu-avatar fu-photo">
    {patient.photo || patient.avatar ? (
      <img src={patient.photo || patient.avatar} alt={name} />
    ) : (
      <UserRound size={38} />
    )}
  </div>

  <div className="fu-patient-main">
    <small>Patient</small>
    <h2>{name}</h2>
    <span>UHID: {patient.uhid || patient.uid || `BL-2026-${String(patient.id).padStart(4, "0")}`}</span>
    <span>
      Age / Gender: {
        profile.age && profile.gender
          ? `${profile.age} / ${profile.gender}`
          : profile.age || profile.gender
            ? `${profile.age || ""} / ${profile.gender || ""}`.trim()
            : "Not recorded"
      }
    </span>
  </div>

  <div className="fu-patient-meta fu-medical-meta">
    <div>
      <span className="fu-meta-symbol"><Ruler size={19} /></span>
      <span><small>Height</small><b>{profile.height || "Not recorded"}</b></span>
    </div>
    <div>
      <span className="fu-meta-symbol"><Weight size={19} /></span>
      <span><small>Weight</small><b>{profile.weight || "Not recorded"}</b></span>
    </div>
    <div>
      <span className="fu-meta-symbol"><Droplet size={19} /></span>
      <span><small>Blood Type</small><b>{profile.bloodType || "Not recorded"}</b></span>
    </div>
  </div>
</section>

        <section className="fu-section">
          <div className="fu-section-heading">
            <CalendarDays size={19} />
            <div>
              <h3>Follow-up Details for {name}</h3>
              <p>Appointment and department information</p>
            </div>
          </div>

          <div className="fu-info-grid">
            <article className="fu-info-card">
              <CalendarDays size={19} />
              <small>Follow-up date</small>
              <strong>{patient.date || "Not scheduled"}</strong>
            </article>
            <article className="fu-info-card">
              <Clock size={19} />
              <small>Follow-up time</small>
              <strong>{patient.time || "10:30 AM"}</strong>
            </article>
            <article className="fu-info-card">
              <MapPin size={19} />
              <small>Department</small>
              <strong>{patient.department || detail.department}</strong>
            </article>
          </div>
        </section>

        <section className="fu-section">
          <div className="fu-section-heading">
            <DetailIcon size={19} />
            <div>
              <h3>{detail.title}</h3>
              <p>{detail.subtitle}</p>
            </div>
          </div>
          <div className="fu-reason-card">
            <h4>{patient.reason}</h4>
            <p>{detail.description}</p>
            <div className="fu-check-list">
              {detail.items.map(([label, value]) => (
                <div key={label}>
                  <span><ShieldCheck size={15} /> {label}</span>
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="fu-section fu-status-section">
          <div className="fu-section-heading">
            <ClipboardList size={19} />
            <div>
              <h3>Patient Follow-up Actions</h3>
              <p>Record consultation notes or arrange the next visit</p>
            </div>
          </div>

          <div className="fu-action-buttons">
            <button
              type="button"
              className="fu-action-btn fu-note-btn"
              onClick={() => {
                setNoteOpen((v) => !v);
                setRescheduleOpen(false);
                setNoteDraft(patient.note || "");
              }}
            >
              <ClipboardList size={17} /> Add Note
            </button>

            <button
              type="button"
              className="fu-action-btn fu-reschedule-btn"
              onClick={() => {
                setRescheduleOpen((v) => !v);
                setNoteOpen(false);
                setDateDraft(patient.date || "");
                setTimeDraft(patient.time || "10:30");
              }}
            >
              <CalendarDays size={17} /> Reschedule
            </button>
          </div>

          {noteOpen && (
            <form
              className="fu-action-form"
              onSubmit={(e) => {
                e.preventDefault();
                const updated = { ...patient, note: noteDraft };
                update("followups", patient.id, { note: noteDraft });
                setSelectedFollowup(updated);
                setNoteOpen(false);
              }}
            >
              <label>Follow-up Note</label>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Enter consultation notes, observations or instructions..."
                required
                rows={4}
              />
              <div className="fu-form-actions">
                <button type="button" onClick={() => setNoteOpen(false)}>Cancel</button>
                <button type="submit">Save Note</button>
              </div>
            </form>
          )}

          {rescheduleOpen && (
            <form
              className="fu-action-form"
              onSubmit={(e) => {
                e.preventDefault();
                const updated = {
                  ...patient,
                  date: dateDraft,
                  time: timeDraft,
                  status: "Due"
                };
                update("followups", patient.id, {
                  date: dateDraft,
                  time: timeDraft,
                  status: "Due"
                });
                setSelectedFollowup(updated);
                setRescheduleOpen(false);
              }}
            >
              <label>New Follow-up Date</label>
              <input
                type="date"
                value={dateDraft}
                onChange={(e) => setDateDraft(e.target.value)}
                required
              />
              <label>New Follow-up Time</label>
              <input
                type="time"
                value={timeDraft}
                onChange={(e) => setTimeDraft(e.target.value)}
                required
              />
              <div className="fu-form-actions">
                <button type="button" onClick={() => setRescheduleOpen(false)}>Cancel</button>
                <button type="submit">Confirm Reschedule</button>
              </div>
            </form>
          )}

          {patient.note && (
            <div className="fu-saved-note">
              <ClipboardList size={15} />
              <div><b>Saved Note</b><p>{patient.note}</p></div>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="card mod">
      <div className="modh">
        <div><h3>{cfg.title}</h3><small>{shown.length} of {rows.length} records</small></div>
        <label className="search">
          <Search size={14} />
          <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button className="btn" onClick={() => setOpen(!open)}>
          <Plus size={14} /> Add new
        </button>
      </div>

      <div className="chips">
        {["All", ...cfg.statuses].map((s) => (
          <button key={s} className={f === s ? "on" : ""} onClick={() => setF(s)}>{s}</button>
        ))}
      </div>

      {open && (
        <form className="frm" onSubmit={submit}>
          {cfg.fields.map(({ k, label, type, options, ph }, i) =>
            options ? (
              <select key={k} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>
                {options.map((o) => <option key={o} value={o}>{o || `${label} (none)`}</option>)}
              </select>
            ) : (
              <input key={k} required={i < 2} type={type || "text"} placeholder={ph || label}
                value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            )
          )}
          <button className="btn">Save</button>
        </form>
      )}

      <div className="tw">
        <table>
          <thead>
            <tr>
              {["labs", "imaging", "followups"].includes(cfg.key) ? (
                <>
                  <th>{cfg.fields[0].label}</th>
                  <th>UHID</th>
                  {cfg.fields.slice(1).map((c) => <th key={c.k}>{c.label}</th>)}
                </>
              ) : (
                cfg.fields.map((c) => <th key={c.k}>{c.label}</th>)
              )}
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((r, index) => (
              <tr
                key={`${cfg.key}-${String(r.id)}-${index}`}
                className={cfg.key === "followups" ? "fu-click-row" : cfg.key === "imaging" ? "im-click-row" : cfg.key === "labs" ? "lab-click-row" : cfg.key === "patients" ? "patient-emr-click-row" : ""}
                onClick={cfg.key === "followups" ? () => setSelectedFollowup(r) : cfg.key === "imaging" ? () => setSelectedImaging(r) : cfg.key === "labs" ? () => setSelectedLab(r) : cfg.key === "patients" ? () => navigate("/patient-records", { state: { patient: { ...r, uid: r.uhid || r.uid } } }) : undefined}
              >
                {["labs", "imaging", "followups"].includes(cfg.key) ? (
                  <>
                    <td>{r[cfg.fields[0].k] || "-"}</td>
                    <td>{getPatientUhid(r.patient)}</td>
                    {cfg.fields.slice(1).map((c) => (
                      <td key={c.k}>{r[c.k] || "-"}</td>
                    ))}
                  </>
                ) : (
                  cfg.fields.map((c) => <td key={c.k}>{r[c.k] || "-"}</td>)
                )}
                <td onClick={(e) => e.stopPropagation()}>
                  <select className={`st s-${r.status.replace(" ", "")}`} value={r.status}
                    onChange={(e) => update(cfg.key, r.id, { ...r, status: e.target.value })}>
                    {cfg.statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <button className="del" onClick={() => confirm("Delete this record?") && remove(cfg.key, r.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr><td colSpan={cfg.fields.length + 2} className="empty">
                No records found. Use "Add new" to create one.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}












































