import { useMemo, useState } from "react";
import {
  ArrowLeft, Salad, UserRound, Ruler, Weight, Droplet,
  CalendarDays, HeartPulse, Leaf, Utensils, List, LayoutGrid,
  Plus, Check, Info, ShieldCheck, Printer, Download, X,
  ClipboardList, AlertCircle, Trash2, Search
} from "lucide-react";
import { useStore } from "../store.jsx";
import { DIET_PLAN_DETAILS } from "../data/dietPlans.js";
import "../css/dietPlanning.css";

const fallbackDetails = (row) => ({
  age: 30,
  gender: "Not specified",
  height: "Not recorded",
  weight: "Not recorded",
  bloodGroup: "Not recorded",
  uhid: `BL-${String(row.id).padStart(4, "0")}`,
  category: row.plan || "General",
  dailyTarget: `${row.calories || 2000} Kcal`,
  calories: Number(row.calories) || 2000,
  meals: [
    { time: "07:30 AM", type: "Breakfast", name: "Vegetable Oats Bowl", detail: "Whole grains with seasonal vegetables", kcal: 320, tags: ["Balanced", "Fiber"], icon: "🥣" },
    { time: "10:30 AM", type: "Mid-Morning", name: "Fresh Fruit & Nuts", detail: "A measured serving of seasonal fruit", kcal: 160, tags: ["Fresh", "Fiber"], icon: "🍎" },
    { time: "01:00 PM", type: "Lunch", name: "Balanced Grain & Protein Bowl", detail: "Whole grain, lean protein and vegetables", kcal: 450, tags: ["Balanced", "Protein"], icon: "🥗" },
    { time: "04:30 PM", type: "Evening Snack", name: "Yogurt & Seeds", detail: "Plain yogurt with seeds", kcal: 180, tags: ["Calcium", "Protein"], icon: "🥛" },
    { time: "07:30 PM", type: "Dinner", name: "Vegetable & Lentil Plate", detail: "Cooked vegetables with lentils", kcal: 400, tags: ["Fiber", "Plant Protein"], icon: "🥦" }    ,
    { time: "08:00 AM", type: "Breakfast Option", name: "Ragi Dosa & Sambar", detail: "Finger millet dosa served with vegetable sambar", kcal: 280, tags: ["Iron", "Fiber"], icon: "🥞" },
    { time: "11:00 AM", type: "Morning Snack", name: "Sprouts & Pomegranate Salad", detail: "Fresh sprouts with pomegranate and lemon", kcal: 190, tags: ["Protein", "Fresh"], icon: "🥗" },
    { time: "02:00 PM", type: "Lunch Option", name: "Grilled Paneer & Brown Rice", detail: "Paneer with brown rice and seasonal vegetables", kcal: 420, tags: ["Protein", "Balanced"], icon: "🍚" },
    { time: "05:00 PM", type: "Evening Snack Option", name: "Roasted Chickpea Sundal", detail: "Lightly seasoned chickpeas with coconut", kcal: 210, tags: ["Protein", "Fiber"], icon: "🥜" },
    { time: "08:00 PM", type: "Dinner Option", name: "Vegetable Khichdi", detail: "Soft rice and lentil preparation with vegetables", kcal: 350, tags: ["Balanced", "Easy to Digest"], icon: "🍲" }
  ],
  benefits: [
    "Encourages balanced food choices",
    "Includes a variety of food groups",
    "Supports regular meal timing"
  ],
  notes: [
    "Drink water regularly.",
    "Prefer fresh, minimally processed foods.",
    "Review portion sizes with the dietitian."
  ],
  restrictions: [
    "Follow allergies and restrictions recorded in the patient's chart.",
    "Confirm therapeutic diet changes with the treating clinician."
  ],
  macros: {
    protein: 25, carbs: 50, fat: 25,
    proteinG: 100, carbsG: 200, fatG: 45
  }
});

export default function DietPlanning() {
  const { data, add, update, remove } = useStore();
  const [selectedId, setSelectedId] = useState(null);
  const [tab, setTab] = useState("Diet Plan");
  const [view, setView] = useState("list");
  const [added, setAdded] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({});

  const rows = data.diet || [];
  const getDietUhid = (patientName) => {
    const normalizedName = String(patientName || "").trim().toLowerCase();
    const firstName = normalizedName.split(/\s+/)[0];

    const patient = (data.patients || []).find((p) => {
      const name = String(p.name || "").trim().toLowerCase();
      return name === normalizedName || name === firstName;
    });

    const appointment = (data.appointments || []).find((a) => {
      const name = String(a.name || "").trim().toLowerCase();
      return name === normalizedName || name === firstName;
    });

    const plan =
      DIET_PLAN_DETAILS[patientName] ||
      DIET_PLAN_DETAILS[firstName];

    const existingUhid =
      patient?.uhid || patient?.uid ||
      appointment?.uid || plan?.uhid;

    if (existingUhid) return existingUhid;

    const hash = [...(normalizedName || "unknown")].reduce(
      (value, char) => (value * 31 + char.charCodeAt(0)) % 100000,
      7
    );

    return `1234-5678-${1000 + (hash % 9000)}-${10 + (hash % 90)}`;
  };
  const selected = rows.find((r) => r.id === selectedId);
  const shown = rows.filter((r) => (f === "All" || r.status === f) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const submitDiet = (e) => {
    e.preventDefault();
    add("diet", { ...form, calories: Number(form.calories), status: "Active" });
    setForm({});
    setFormOpen(false);
  };

  const details = useMemo(() => {
    if (!selected) return null;

    const patientName = selected.patient?.trim();
    const firstName = patientName?.split(/\s+/)[0];

    const patientPlan =
      DIET_PLAN_DETAILS[patientName] ||
      DIET_PLAN_DETAILS[firstName] ||
      fallbackDetails(selected);

    return {
      ...patientPlan,
      calories:
        Number(selected.calories) ||
        Number(patientPlan.calories) ||
        2000
    };
  }, [selected]);

  const openPlan = (row) => {
    console.log("Patient clicked:", row);
    setSelectedId(row.id);
    setTab("Diet Plan");
    setAdded([]);
    setRemoved([]);
  };

  const goBack = () => setSelectedId(null);
  const printPlan = () => window.print();
  const downloadPlan = () => window.print();

  if (!selected) {
    return (
      <main className="card mod dp-list-original">
        <div className="modh">
          <div>
            <h3>Diet Planning</h3>
            <small>{shown.length} of {rows.length} records</small>
          </div>
          <label className="search">
            <Search size={14} />
            <input
              placeholder="Search..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <button className="btn" onClick={() => setFormOpen(!formOpen)}>
            <Plus size={14} /> Add new
          </button>
        </div>

        <div className="chips">
          {["All", "Active", "Completed"].map((s) => (
            <button key={s} className={f === s ? "on" : ""} onClick={() => setF(s)}>
              {s}
            </button>
          ))}
        </div>

        {formOpen && (
          <form className="frm" onSubmit={submitDiet}>
            <input required placeholder="Patient name" value={form.patient || ""} onChange={(e) => setForm({ ...form, patient: e.target.value })} />
            <input required placeholder="Diet plan" value={form.plan || ""} onChange={(e) => setForm({ ...form, plan: e.target.value })} />
            <input required type="number" placeholder="Calories" value={form.calories || ""} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <button className="btn" type="submit">Save</button>
          </form>
        )}

        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>UHID</th>
                <th>Diet plan</th>
                <th>Calories</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={row.id} onClick={() => openPlan(row)} style={{ cursor: "pointer" }}>
                  <td>{row.patient}</td>
                  <td>{getDietUhid(row.patient)}</td>
                  <td>{row.plan}</td>
                  <td>{Number(row.calories).toLocaleString("en-IN")}</td>
                  <td>
                    <select
                      className={`st s-${row.status.replace(" ", "")}`}
                      value={row.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => update("diet", row.id, { status: e.target.value })}
                    >
                      {["Active", "Completed"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <button
                      className="del"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Delete this record?")) remove("diet", row.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan="6" className="empty">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    );
  }
  const scheduledIndexes = [
    ...details.meals.slice(0, 5).map((_, index) => index),
    ...added
  ].filter((index) => !removed.includes(index));

  const scheduledMeals = scheduledIndexes
    .map((index) => ({ meal: details.meals[index], index }))
    .filter((item) => item.meal);

  const mealCalories = scheduledMeals.reduce(
    (sum, item) => sum + Number(item.meal.kcal || 0),
    0
  );
  return (
    <main className="dp-page dp-detail-page">
      <header className="dp-detail-header">
        <button className="dp-back" onClick={goBack}>
          <ArrowLeft size={17} /> Back to patients
        </button>

        <div className="dp-title-lockup">
          <span className="dp-brand-icon"><Salad size={22} /></span>
          <div>
            <h1>Diet Planning</h1>
            <p>Personalized nutrition plan for {selected.patient}</p>
          </div>
        </div>
      </header>

      <div className="dp-main-grid">
        <section className="dp-left-column">
          <article className="dp-glass-card dp-patient-card">
            <div className="dp-section-heading">
              <UserRound size={17} />
              <h2>Patient Details</h2>
            </div>

            <div className="dp-patient-info-grid">
              <div className="dp-profile-avatar">
                {selected.patient?.charAt(0)?.toUpperCase()}
              </div>

              <div className="dp-patient-primary">
                <small>Patient</small>
                <strong>{selected.patient}</strong>
                <small>UHID</small>
                <b>{details.uhid}</b>
                <small>Age / Gender</small>
                <b>{details.age} Years / {details.gender}</b>
              </div>

              <div className="dp-patient-facts">
                <span>
                  <Ruler size={15} />
                  <small>Height</small>
                  <b>{details.height}</b>
                </span>
                <span>
                  <Weight size={15} />
                  <small>Weight</small>
                  <b>{details.weight}</b>
                </span>
                <span>
                  <Droplet size={15} />
                  <small>Blood Group</small>
                  <b>{details.bloodGroup}</b>
                </span>
              </div>
            </div>
          </article>

          <nav className="dp-tabs">
            {[
              ["Diet Plan", Utensils],
              ["Nutrition Summary", HeartPulse],
              ["Restrictions", AlertCircle],
              ["Notes", ClipboardList]
            ].map(([label, Icon]) => (
              <button
                key={label}
                className={tab === label ? "selected" : ""}
                onClick={() => setTab(label)}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </nav>

          {tab === "Diet Plan" && (
            <article className="dp-glass-card dp-daily-card">
              <div className="dp-daily-heading">
                <div>
                  <h2>
                    <CalendarDays size={17} /> Diet for {selected.patient}
                  </h2>
                  <p>Daily meal plan ({details.category})</p>
                </div>
                <span className="dp-calorie-target">
                  <HeartPulse size={14} />
                  Daily Target: {details.dailyTarget}
                </span>
              </div>

              <div className="dp-meal-timeline">
                {scheduledMeals.map(({ meal, index }) => (
                  <div className="dp-meal-row" key={`${meal.type}-${index}`}>
                    <div className="dp-meal-time">
                      <b>{meal.type}</b>
                      <small>{meal.time}</small>
                    </div>
                    <div className="dp-meal-thumb">{meal.icon}</div>
                    <div className="dp-meal-description">
                      <strong>{meal.name}</strong>
                      <small>{meal.detail}</small>
                    </div>
                    <span className="dp-meal-kcal">
                      ≈ {meal.kcal} Kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => setRemoved((previous) =>
                        previous.includes(index) ? previous : [...previous, index]
                      )}
                      style={{
                        marginLeft: "auto",
                        border: "1px solid #d7e6f4",
                        background: "#fff",
                        color: "#d14b57",
                        borderRadius: "8px",
                        padding: "7px 11px",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: 600
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="dp-meal-total">
                Planned meal calories
                <strong>{mealCalories.toLocaleString("en-IN")} Kcal</strong>
                <small>
                  Daily target may include clinician-approved adjustments.
                </small>
              </div>
            </article>
          )}

          {tab === "Nutrition Summary" && (
            <article className="dp-glass-card dp-info-card">
              <h2><HeartPulse size={17} /> Daily Nutrient Distribution</h2>
              <p className="dp-info-intro">
                Suggested macro distribution for this patient's current plan.
              </p>

              <div className="dp-macro-bars">
                {[
                  ["Protein", details.macros.protein, details.macros.proteinG, "#20a99e"],
                  ["Carbs", details.macros.carbs, details.macros.carbsG, "#579be8"],
                  ["Fat", details.macros.fat, details.macros.fatG, "#efa94d"]
                ].map(([name, pct, grams, color]) => (
                  <div className="dp-macro-row" key={name}>
                    <div>
                      <b>{name}</b>
                      <strong>{pct}% · {grams} g</strong>
                    </div>
                    <span>
                      <i style={{ width: `${pct}%`, background: color }} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="dp-nutrition-foot">
                <strong>{details.calories.toLocaleString("en-IN")} Kcal</strong>
                <small>Daily calorie target</small>
              </div>
            </article>
          )}

          {tab === "Restrictions" && (
            <article className="dp-glass-card dp-info-card">
              <h2><AlertCircle size={17} /> Dietary Restrictions</h2>
              <ul className="dp-bullet-list">
                {details.restrictions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </article>
          )}

          {tab === "Notes" && (
            <article className="dp-glass-card dp-info-card">
              <h2><ClipboardList size={17} /> Dietitian Notes</h2>
              <ul className="dp-bullet-list">
                {details.notes.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </article>
          )}
        </section>

        <section className="dp-right-column">
          <article className="dp-glass-card dp-recommendations">
            <div className="dp-recommendation-heading">
              <div className="dp-section-heading">
                <Leaf size={17} />
                <h2>Meal Recommendations</h2>
              </div>
            </div>

            <div className={`dp-recommendation-list ${view}`}>
              {details.meals.map((meal, i) => (
                <article className="dp-food-item" key={`${meal.name}-${i}`}>
                  <div className="dp-food-image">{meal.icon}</div>

                  <div className="dp-food-copy">
                    <small>{meal.type}</small>
                    <strong>{meal.name}</strong>
                    <div className="dp-tags">
                      {meal.tags.map((tag, j) => (
                        <span className={j === 0 ? "good" : ""} key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="dp-food-action">
                    <small>≈ {meal.kcal} Kcal</small>
                    <button
                      className={
                        ((i < 5 && !removed.includes(i)) ||
                         (i >= 5 && added.includes(i) && !removed.includes(i)))
                          ? "added"
                          : ""
                      }
                      onClick={() => {
                        setRemoved((previous) => previous.filter((index) => index !== i));
                        if (i >= 5) {
                          setAdded((previous) =>
                            previous.includes(i) ? previous : [...previous, i]
                          );
                        }
                      }}
                      disabled={
                        (i < 5 && !removed.includes(i)) ||
                        (i >= 5 && added.includes(i) && !removed.includes(i))
                      }
                    >
                      {((i < 5 && !removed.includes(i)) ||
                        (i >= 5 && added.includes(i) && !removed.includes(i)))
                        ? <><Check size={13} /> Added</>
                        : <><Plus size={13} /> Add to Plan</>}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <p className="dp-clinical-note">
              <Info size={13} />
              Recommendations are illustrative and should be confirmed by the
              treating doctor or dietitian.
            </p>
          </article>
        </section>
      </div>

      <footer className="dp-actions">
        <span>
          <ShieldCheck size={15} />
          Patient-specific nutrition plan · Review before prescribing
        </span>
        <div>
          <button onClick={printPlan}><Printer size={15} /> Print Plan</button>
          <button onClick={downloadPlan}><Download size={15} /> Download PDF</button>
          <button className="primary" onClick={goBack}>Back to Patients</button>
        </div>
      </footer>
    </main>
  );
}













