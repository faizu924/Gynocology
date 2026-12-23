import { createContext, useContext, useEffect, useState } from "react";
import { formatPatientName } from "./utils/patientName.js";
const A = (id, name, sub, age, time, img, status = "Scheduled", prio = "") => ({ id, name, sub, age, time, img, status, prio, uid: `1234-5678-${9000 + id}-${10 + id}` });
const SEED = {
  appointments: [A(1, "Janani Raj", "Blood Sugar Review", "27/ Female", "10:00 Am", 12), A(2, "Emila Arjun", "Prenatal Checkup", "28/ Female", "10:15 Am", 47, "Ongoing", "High"),
    A(3, "Roshini Prakash", "New Visit", "30/ Female", "10:45 Am", 33), A(4, "Emma Wilson", "Vaccination", "34/ Female", "11:00 Am", 45, "Scheduled", "Medium"), A(5, "Sneha Ramesh", "Vaccination", "21/ Female", "11:40 Am", 15, "Scheduled", "Low")],
  patients: [
    { id: 1, name: "Emila Arjun", age: 28, gender: "Female", phone: "98400 11223", condition: "Pregnancy - 32 weeks", status: "Active" },
    { id: 2, name: "Nandhana Kumar", age: 31, gender: "Female", phone: "98410 55667", condition: "Delivery", status: "Active" },
    { id: 3, name: "Janani Raj", age: 27, gender: "Female", phone: "98420 99881", condition: "Diabetes check", status: "Active" },
    { id: 4, name: "Kavitha Karthik", age: 22, gender: "Female", phone: "9840012345", condition: "General Checkup", status: "Active", uhid: "1234-5678-9204-44" },
    { id: 5, name: "Keerthana Vignesh", age: 24, gender: "Female", phone: "9840023456", condition: "Vaccination", status: "Active", uhid: "1234-5678-9205-45" },
    { id: 6, name: "Fathima Ahmed", age: 23, gender: "Female", phone: "9840034567", condition: "Surgery Review", status: "Active", uhid: "1234-5678-9206-46" },
    { id: 7, name: "Ananya Krishna", age: 23, gender: "Female", phone: "9840045678", condition: "General Checkup", status: "Active", uhid: "1234-5678-9207-47" },
    { id: 8, name: "Vaishnavi Rajesh", age: 23, gender: "Female", phone: "9840056789", condition: "Vaccination", status: "Active", uhid: "1234-5678-9208-48" },
    { id: 9, name: "Ramya Suresh", age: 23, gender: "Female", phone: "9840067890", condition: "General Checkup", status: "Active", uhid: "1234-5678-9209-49" },
    { id: 10, name: "Srilakshmi Mohan", age: 23, gender: "Female", phone: "9840078901", condition: "General Checkup", status: "Active", uhid: "1234-5678-9210-50" },
    { id: 11, name: "Priya", age: 29, gender: "Female", phone: "9840089012", condition: "Routine Checkup", status: "Active", uhid: "1234-5678-9211-51" },
    { id: 12, name: "Rithika Rahul", age: 32, gender: "Female", phone: "9840090123", condition: "Blood Pressure Review", status: "Active", uhid: "1234-5678-9212-52" },
    { id: 13, name: "Divya Anand", age: 26, gender: "Female", phone: "9840011122", condition: "Health Checkup", status: "Active", uhid: "1234-5678-9213-53" },
    { id: 14, name: "Meena Prakash", age: 35, gender: "Female", phone: "9841123456", condition: "Thyroid Review", status: "Active", uhid: "1234-5678-9214-54" },
    { id: 15, name: "Priyanka Kumar", age: 42, gender: "Female", phone: "9841234567", condition: "Blood Pressure Review", status: "Active", uhid: "1234-5678-9215-55" },
    { id: 16, name: "Anitha", age: 30, gender: "Female", phone: "9841345678", condition: "Routine Checkup", status: "Active", uhid: "1234-5678-9216-56" },
    { id: 17, name: "Sowmya Raj", age: 38, gender: "Female", phone: "9841456789", condition: "Diabetes Review", status: "Active", uhid: "1234-5678-9217-57" },
    { id: 18, name: "Kavya Ramesh", age: 25, gender: "Female", phone: "9841567890", condition: "General Checkup", status: "Active", uhid: "1234-5678-9218-58" },
    { id: 19, name: "Monisha Suresh", age: 45, gender: "Female", phone: "9841678901", condition: "Cardiology Review", status: "Active", uhid: "1234-5678-9219-59" },
    { id: 20, name: "Sneha", age: 28, gender: "Female", phone: "9841789012", condition: "Health Checkup", status: "Active", uhid: "1234-5678-9220-60" }
  ],  labs: [{ id: 1, patient: "Janani Raj", test: "Blood Sugar (FBS)", date: "2026-03-16", status: "Pending" }, { id: 2, patient: "Emila Arjun", test: "Hemoglobin", date: "2026-03-16", status: "In Progress" }, { id: 3, patient: "Nandhana Kumar", test: "Blood Group", date: "2026-03-15", status: "Completed" }],
  imaging: [{ id: 1, patient: "Emila Arjun", scan: "Ultrasound", date: "2026-03-16", status: "Scheduled" }, { id: 2, patient: "Roshini Prakash", scan: "X-Ray", date: "2026-03-14", status: "Completed" }],
  followups: [{ id: 1, patient: "Emma Wilson", reason: "Vaccine dose 2", date: "2026-03-23", status: "Due" }, { id: 2, patient: "Sneha Ramesh", reason: "Fever review", date: "2026-03-12", status: "Done" }],
  diet: [{ id: 1, patient: "Emila Arjun", plan: "High-protein, iron rich", calories: 2200, status: "Active" }, { id: 2, patient: "Janani Raj", plan: "Low sugar diabetic diet", calories: 1800, status: "Active" }],
};
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
export function StoreProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("bloom-data-v2"));
      if (!saved) return SEED;

      const savedPatients = Array.isArray(saved.patients) ? saved.patients : [];
      const mergedPatients = [...savedPatients].map((p) => ({
        ...p,
        name: formatPatientName(p.name, p.gender)
      }));

      (SEED.patients || []).forEach((patient) => {
        const exists = mergedPatients.some(
          (p) => (p.name || "").trim().toLowerCase() === patient.name.toLowerCase()
        );
        if (!exists) mergedPatients.push(patient);
      });

      const mergedData = { ...SEED, ...saved, patients: mergedPatients };

      const genderByName = new Map();
      mergedPatients.forEach((p) => {
        if (p.name) genderByName.set(p.name.trim().toLowerCase(), p.gender);
      });

      const appointmentGender = (a) =>
        a.gender || (/female/i.test(String(a.age || "")) ? "Female" :
        /male/i.test(String(a.age || "")) ? "Male" : "");

      const normalizeRows = (rows, field = "patient") =>
        (rows || []).map((row) => {
          const currentName = String(row[field] || "").trim();
          const gender = row.gender || appointmentGender(row) ||
            genderByName.get(currentName.toLowerCase()) || "";
          return {
            ...row,
            [field]: formatPatientName(currentName, gender)
          };
        });

      return {
        ...mergedData,
        patients: mergedPatients,
        appointments: normalizeRows(mergedData.appointments, "name"),
        labs: normalizeRows(mergedData.labs),
        imaging: normalizeRows(mergedData.imaging),
        followups: normalizeRows(mergedData.followups),
        diet: normalizeRows(mergedData.diet)
      };
    } catch {
      return SEED;
    }
  });
  useEffect(() => localStorage.setItem("bloom-data-v2", JSON.stringify(data)), [data]);
  const add = (k, it) => setData((d) => ({ ...d, [k]: [{ id: Date.now(), ...it }, ...d[k]] }));
  const update = (k, id, patch) => setData((d) => {
    const records = d[k] || [];
    const exists = records.some((r) => String(r.id) === String(id));

    if (exists) {
      return {
        ...d,
        [k]: records.map((r) =>
          String(r.id) === String(id) ? { ...r, ...patch } : r
        )
      };
    }

    if (k === "patients") {
      return {
        ...d,
        patients: [{ ...patch, id }, ...records]
      };
    }

    return d;
  });
  const remove = (k, id) => setData((d) => ({ ...d, [k]: d[k].filter((r) => r.id !== id) }));
  const reset = () => setData(SEED);
  return <Ctx.Provider value={{ data, appts: data.appointments, add, update, remove, reset }}>{children}</Ctx.Provider>;
}










