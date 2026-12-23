import React from "react";
import { createPortal } from "react-dom";
import "../css/consultationModal.css";

export default function EmilaPreConsultation({
  onClose,
  patientId = "Emila Arjun",
  onSave
}) {
  const saveForm = () => {
    const frame = document.getElementById("emila-preconsultation-frame");
    const data = frame?.contentWindow?.document?.body?.innerText || "";

    const record = {
      patientId,
      formType: "pre-consultation",
      content: data,
      savedAt: new Date().toISOString()
    };

    const key = `bloomlife-pre-consultations-${String(patientId).toLowerCase()}`;
    const old = JSON.parse(localStorage.getItem(key) || "[]");

    old.push(record);
    localStorage.setItem(key, JSON.stringify(old));

    onSave?.(record);
    alert("Pre-consultation record saved.");
  };

  return createPortal(
    <div className="emila-pc-overlay" onClick={onClose}>
      <div
        className="emila-pc-window"
        role="dialog"
        aria-modal="true"
        aria-label="Emila pre-consultation questionnaire"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="emila-pc-toolbar">
          <div>
            <strong>Pre-Consultation Questionnaire</strong>
            <small>Emila · Strictly Confidential</small>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">×</button>
        </header>

        <main className="emila-pc-content">
          <iframe
            id="emila-preconsultation-frame"
            title="Gynaecology Pre-Consultation"
            src="/gynaecology_pre_questionnaire.html"
          />
        </main>

        <footer className="emila-pc-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={saveForm}>Save Questionnaire</button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
