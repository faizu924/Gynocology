import { useEffect, useRef, useState } from "react";
import { Users, ShieldCheck, HeartPulse, Headphones, Zap, Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, LogIn, RefreshCw, HelpCircle, ChevronRight, CalendarCheck } from "lucide-react";
import logo from "./assets/logo.png";
import emblem from "./assets/emblem.png";
import lobby from "./assets/lobby.jpg";
import "./login.css";

const SAMPLE = "doctor@bloomlife.org";
const RESEND_SECONDS = 42;
const EMPTY = ["", "", "", "", "", ""];

const LOGIN_CARDS = [
  [Users, "Patient First", "Personalized care for every patient."],
  [ShieldCheck, "Safe & Secure", "Your health information is always protected.", "pink"],
  [HeartPulse, "Better Health", "Advanced technology for better outcomes."],
];
const OTP_CARDS = [
  [Users, "Patient First", "Care that puts you first."],
  LOGIN_CARDS[1],
  LOGIN_CARDS[2],
  [Headphones, "24/7 Support", "We are always here to help you anytime."],
];
const FOOT = [
  [ShieldCheck, "Secure & Private", "We ensure data security"],
  [CalendarCheck, "Easy Appointments", "Book and manage easily", "pink"],
  [Headphones, "24/7 Support", "We are here to help"],
];

export default function Login({ onLogin }) {
  const [step, setStep] = useState("login");
  const [name, setName] = useState(SAMPLE);
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [otp, setOtp] = useState(EMPTY);
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [note, setNote] = useState("");
  const boxes = useRef([]);
  const isOtp = step === "otp";
  const complete = otp.every(Boolean);

  useEffect(() => { if (isOtp) boxes.current[0]?.focus(); }, [isOtp]);
  useEffect(() => {
    if (!isOtp || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [isOtp, left]);

  const go = (s) => { setStep(s); setOtp(EMPTY); setLeft(RESEND_SECONDS); setNote(""); };

  /* type or paste digits starting at box i */
  const fill = (i, text) => {
    const digits = text.replace(/\D/g, "").slice(0, 6 - i);
    const next = [...otp];
    if (!digits) next[i] = "";
    [...digits].forEach((d, k) => { next[i + k] = d; });
    setOtp(next);
    if (digits) boxes.current[Math.min(i + digits.length, 5)]?.focus();
  };
  const onKey = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) boxes.current[i - 1].focus();
  };
  const soon = (what) => () => setNote(`${what} is not available in sample mode. Please contact admin.`);

  return (
    <div className="lg">
      <main className="lg-main">
        <section className="lg-left">
          <div className="lg-brand">
            <img src={logo} alt="BloomLife Hospital" />
            <span>Gynaecology Portal</span>
          </div>
          <h1>Compassionate Care,<br />Better <em>Outcomes.</em></h1>
          <i className="lg-rule" />
          <p className="lg-intro">Bloom Life Hospital is dedicated to providing world-class healthcare with compassion, innovation and trust.</p>
          <img className="lg-lobby" src={lobby} alt="Bloom Life Hospital reception" />
          <div className="lg-cards">
            {(isOtp ? OTP_CARDS : LOGIN_CARDS).map(([Icon, title, text, tone]) => (
              <div key={title} className={"lg-info " + (tone || "")}>
                <span><Icon size={16} /></span>
                <b>{title}</b>
                <p>{text}</p>
                <i />
              </div>
            ))}
          </div>
        </section>

        {!isOtp ? (
          <form key="login" className="lg-card" onSubmit={(e) => { e.preventDefault(); go("otp"); }}>
            <div className="lg-emblem"><img src={emblem} alt="" /></div>
            <h2>Welcome Back!</h2>
            <p className="lg-sub">Sign in to access your <b>Bloom</b> <strong>Life</strong> account</p>

            <div className="lg-quick">
              <b><Zap size={13} /> Quick Login (Saved Accounts)</b>
              <button type="button" onClick={() => setName(SAMPLE)}>Sample Doctor ({SAMPLE})</button>
            </div>

            <label htmlFor="lg-user">Username or Email</label>
            <div className="lg-field">
              <Mail size={16} />
              <input id="lg-user" required value={name} placeholder="Enter your username or email" onChange={(e) => setName(e.target.value)} />
            </div>

            <label htmlFor="lg-pass">Password</label>
            <div className="lg-field">
              <Lock size={16} />
              <input id="lg-pass" required type={show ? "text" : "password"} value={pass} placeholder="Enter your password" onChange={(e) => setPass(e.target.value)} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <button type="button" className="lg-link lg-forgot" onClick={soon("Password reset")}>Forgot Password?</button>

            <label className="lg-chk">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
            </label>

            <button className="lg-btn">Login <ArrowRight size={16} /></button>
            <div className="lg-or">OR</div>
            <button type="button" className="lg-sso" onClick={soon("SSO login")}><ShieldCheck size={16} /> Login with SSO</button>
            <p className="lg-register">Don't have an account? <button type="button" className="lg-link" onClick={soon("Registration")}>Register / Contact Admin</button></p>
            {note && <p className="lg-msg" role="status">{note}</p>}
          </form>
        ) : (
          <form key="otp" className="lg-card" onSubmit={(e) => { e.preventDefault(); if (complete) onLogin(name.trim(), remember); }}>
            <button type="button" className="lg-back" aria-label="Back to login" onClick={() => go("login")}><ArrowLeft size={16} /></button>
            <div className="lg-emblem"><img src={emblem} alt="" /></div>
            <h2>Verify OTP</h2>
            <p className="lg-sub">We have sent a 6-digit OTP to your registered phone number</p>
            <p className="lg-who">{name}</p>

            <div className="lg-sample">
              Sample mode: enter any OTP number to open the desk.
              <button type="button" onClick={() => fill(0, "123456")}>Fill 123456</button>
            </div>

            <div className="lg-otp">
              {otp.map((d, i) => (
                <input key={i} ref={(el) => (boxes.current[i] = el)} value={d} inputMode="numeric" aria-label={`OTP digit ${i + 1}`}
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  onFocus={(e) => e.target.select()} onKeyDown={(e) => onKey(i, e)}
                  onChange={(e) => fill(i, e.target.value)}
                  onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData("text")); }} />
              ))}
            </div>

            <div className="lg-secure"><ShieldCheck size={18} /> For your security, please do not share this OTP with anyone.</div>
            <button className="lg-btn" aria-disabled={!complete}>Verify &amp; Login <LogIn size={16} /></button>

            <div className="lg-or">Didn't receive OTP?</div>
            <button type="button" className="lg-resend" disabled={left > 0} onClick={() => { setOtp(EMPTY); setLeft(RESEND_SECONDS); boxes.current[0].focus(); }}>
              <RefreshCw size={14} /> {left > 0 ? `Resend OTP in 00:${String(left).padStart(2, "0")}` : "Resend OTP"}
            </button>

            <div className="lg-help">
              <span><HelpCircle size={16} /> Facing login issues?</span>
              <button type="button" className="lg-link" onClick={soon("Online support")}>Contact Admin <ChevronRight size={14} /></button>
            </div>
            {note && <p className="lg-msg" role="status">{note}</p>}
          </form>
        )}
      </main>

      {!isOtp && (
        <footer className="lg-foot">
          {FOOT.map(([Icon, title, text, tone]) => (
            <div key={title} className={tone || ""}>
              <span><Icon size={14} /></span>
              <p><b>{title}</b>{text}</p>
            </div>
          ))}
          <small>© {new Date().getFullYear()} Bloom Life Hospital. All rights reserved.
            <button type="button">Privacy Policy</button><button type="button">Terms &amp; Conditions</button>
          </small>
        </footer>
      )}
    </div>
  );
}
