import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login.jsx";
import { StoreProvider } from "./store.jsx";
import Layout from "./Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Appointments from "./pages/Appointments.jsx";
import PatientRecords from "./pages/PatientRecords.jsx";   // <-- NEW: patient records page
import Profile from "./pages/Profile.jsx";
import Module from "./Module.jsx";
import MODULES from "./modules.js";



import "./css/dashboard.css"; 
import DietPlanning from "./pages/DietPlanning.jsx";                         // <-- global styles + shared keyframes (once)

/* Idhula irukkura paths modules.js-la irundhalum skip aagum,
   so andha routes namma custom pages-ku mattum pogum */
const CUSTOM_PAGES = ["appointments", "patient-records", "diet"];
const isCustom = (path) => CUSTOM_PAGES.includes(String(path).replace(/^\//, "").toLowerCase());

export default function App() {
  const [user, setUser] = useState(() => localStorage.getItem("bloom-user") || sessionStorage.getItem("bloom-user"));
  if (!user) return <Login onLogin={(n, remember) => { (remember ? localStorage : sessionStorage).setItem("bloom-user", n); setUser(n); }} />;
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout user={user} onLogout={() => { localStorage.removeItem("bloom-user"); sessionStorage.removeItem("bloom-user"); setUser(null); }} />}>
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="patient-records" element={<PatientRecords />} />
            <Route path="diet" element={<DietPlanning />} />
  
            {Object.entries(MODULES)
              .filter(([path]) => !isCustom(path))
              .map(([path, cfg]) => <Route key={path} path={path} element={<Module cfg={cfg} />} />)}
            <Route path="*" element={<Navigate to="/" />} />
          </Route>

</Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}


