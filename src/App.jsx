import React, { useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, Cable as CableIcon, Check, ChevronRight, CircleHelp,
  ClipboardCheck, Cpu, GraduationCap, HardDrive, Monitor, Power,
  Printer, RotateCcw, Settings2, ShieldCheck, Wifi, Wrench
} from "lucide-react";
import { initialLabState, missionSteps } from "./data/lab";

const cx = (...classes) => classes.filter(Boolean).join(" ");

function PrinterIllustration({ powered }) {
  return (
    <svg className="printer-svg" viewBox="0 0 560 360" role="img" aria-label="Illustration of a desktop laser printer">
      <defs>
        <linearGradient id="printerTop" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f3f6fa"/><stop offset="1" stopColor="#aab7c6"/>
        </linearGradient>
        <linearGradient id="printerFront" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#e0e6ed"/><stop offset="1" stopColor="#8393a5"/>
        </linearGradient>
        <linearGradient id="printerSide" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8797a9"/><stop offset="1" stopColor="#536579"/>
        </linearGradient>
      </defs>
      <ellipse cx="275" cy="320" rx="210" ry="22" fill="#030914" opacity=".35"/>
      <path d="M110 122 360 72l112 45-250 55z" fill="url(#printerTop)" stroke="#98a8b8" strokeWidth="3"/>
      <path d="m110 122 0 145 112 52V172z" fill="#aab7c5" stroke="#8191a3" strokeWidth="3"/>
      <path d="m222 172 250-55v139l-250 41z" fill="url(#printerFront)" stroke="#8798aa" strokeWidth="3"/>
      <path d="m145 110 215-43 74 30-214 45z" fill="#26384c"/>
      <path d="m159 111 194-38 57 23-195 40z" fill="#eef3f7"/>
      <path d="m222 211 216-38v57l-216 40z" fill="#34475b"/>
      <path d="m243 220 175-31v20l-175 32z" fill="#17283b"/>
      <path d="m233 269 214-40v37l-214 42z" fill="#6f8092"/>
      <path d="m257 276 169-31v10l-169 31z" fill="#dce4ec"/>
      <path d="m276 293 135-25" stroke="#526477" strokeWidth="4" strokeLinecap="round"/>
      <rect x="390" y="128" width="52" height="28" rx="5" fill="#25394e" transform="skewY(-12)"/>
      <circle cx="414" cy="139" r="6" fill={powered ? "#28d6a2" : "#718096"}/>
      <path d="M420 146h11" stroke="#9caec0" strokeWidth="3" strokeLinecap="round"/>
      <text x="376" y="112" fill="#4d6074" fontSize="19" fontWeight="800">HP</text>
      <path d="m110 267 112 52v-27l-112-52z" fill="#718397"/>
      <path d="m132 275 72 33" stroke="#dae2ea" strokeWidth="4" opacity=".7"/>
    </svg>
  );
}

function Cable({ connected, label, onClick, icon: Icon }) {
  return (
    <button className={cx("cable-card", connected && "is-connected")} onClick={onClick}>
      <span className="cable-icon"><Icon size={19}/></span>
      <span className="cable-copy"><b>{label}</b><small>{connected ? "Connected successfully" : "Click to connect"}</small></span>
      <span className="cable-check">{connected ? <Check size={16}/> : <ChevronRight size={16}/>}</span>
    </button>
  );
}

function DesktopWindow({ lab, onDetect, onInstall, onDefault, onTest, toast }) {
  const [section, setSection] = useState("home");
  const [driver, setDriver] = useState("HP Universal Print Driver");
  const [tab, setTab] = useState("printers");
  const disabled = !lab.printerDetected;
  return (
    <div className="windows-desktop">
      <div className="desktop-shortcuts">
        <button onClick={() => setSection("home")}><Settings2/><span>Settings</span></button>
        <button onClick={() => setSection("printers")}><Printer/><span>Printers</span></button>
        <button onClick={() => setSection("queue")}><ClipboardCheck/><span>Print queue</span></button>
      </div>
      <div className="desktop-window">
        <div className="win-titlebar"><span><span className="win-dot"/> Settings</span><div><button>—</button><button>□</button><button>×</button></div></div>
        <div className="win-content">
          {section === "home" && <>
            <div className="win-kicker">WINDOWS SETTINGS</div><h3>Bluetooth & devices</h3>
            <p>Manage printers, scanners and connected devices.</p>
            <button className="win-primary" onClick={() => setSection("printers")}>Printers & scanners <ChevronRight size={15}/></button>
            <div className="win-hint">Your actions here affect only this training simulation.</div>
          </>}
          {section === "printers" && <>
            <div className="win-kicker">BLUETOOTH & DEVICES</div><h3>Printers & scanners</h3>
            <p>Add, view and manage printers connected to this PC.</p>
            <div className="device-row"><div className="device-mini"><Printer size={20}/></div><div><b>HP LaserJet Pro (Sample)</b><small>{lab.printerDetected ? "Detected · USB" : "Not detected"}</small></div><span className={cx("device-state", lab.printerDetected && "ready")}>{lab.printerDetected ? "Ready to configure" : "Unavailable"}</span></div>
            <button className="win-primary" disabled={disabled} onClick={onDetect}>{lab.printerDetected ? "Device detected ✓" : "Add device / Scan"}</button>
            {lab.printerDetected && <div className="manage-area">
              <label>Driver package<select value={driver} onChange={e=>setDriver(e.target.value)}><option>HP Universal Print Driver</option><option>HP LaserJet Pro Series Class Driver</option><option>Microsoft IPP Class Driver</option></select></label>
              <button className="win-primary" onClick={() => onInstall(driver)}>{lab.driverInstalled ? "Driver installed ✓" : "Install selected driver"}</button>
              <button className="win-secondary" disabled={!lab.driverInstalled} onClick={onDefault}>{lab.defaultPrinter ? "Default printer ✓" : "Set as default printer"}</button>
              <button className="win-secondary" disabled={!lab.defaultPrinter} onClick={onTest}>{lab.testPagePrinted ? "Test page completed ✓" : "Print test page"}</button>
            </div>}
          </>}
          {section === "queue" && <>
            <div className="win-kicker">PRINTER MANAGEMENT</div><h3>Print queue</h3>
            <div className="queue-item"><span className="paper-icon">▤</span><div><b>{lab.testPagePrinted ? "Windows test page" : "Queue is empty"}</b><small>{lab.testPagePrinted ? "Completed · 1 page" : "No documents waiting to print"}</small></div><span className="queue-status">{lab.testPagePrinted ? "Done" : "Idle"}</span></div>
            <p className="win-hint">The print queue is simulated. No physical print job is sent.</p>
          </>}
        </div>
      </div>
      <div className="win-taskbar"><span className="task-start">⊞</span><span className="task-search">⌕ &nbsp; Search</span><span className="task-pinned">▣　▤　🌐</span><span className="task-clock">10:08 AM<br/>12/28/2026</span></div>
      {toast && <div className="desktop-toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  const [lab, setLab] = useState(initialLabState);
  const [activeTab, setActiveTab] = useState("workspace");
  const [toast, setToast] = useState("");
  const [activity, setActivity] = useState(["Lab session created. Printer is currently powered off."]);
  const completed = missionSteps.filter(step => {
    const map = {power:"powerCableConnected",usb:"usbCableConnected",on:"printerPoweredOn",detect:"printerDetected",driver:"driverInstalled",default:"defaultPrinter",test:"testPagePrinted"};
    return lab[map[step.id]];
  }).length;
  const progress = Math.round((completed / missionSteps.length) * 100);
  const addLog = (message) => {
    setToast(message); setActivity(prev => [message, ...prev].slice(0,5));
    window.setTimeout(() => setToast(""), 3200);
  };
  const update = (changes, message) => { setLab(prev => ({...prev,...changes})); addLog(message); };
  const reset = () => { setLab(initialLabState); setActivity(["Lab reset. Printer is powered off and all cables are disconnected."]); addLog("Lab reset successfully."); };
  const detect = () => {
    if (!lab.poweredOn || !lab.usbCableConnected) { addLog("Device not detected. Check power and USB connections."); return; }
    update({printerDetected:true},"Windows detected HP LaserJet Pro over USB.");
  };
  const install = (driver) => update({driverInstalled:true}, `${driver} installed successfully (simulation).`);
  const setDefault = () => update({defaultPrinter:true},"HP LaserJet Pro is now the default printer.");
  const test = () => update({testPagePrinted:true},"Test page printed successfully. Printer status: Ready.");
  const taskMap = {power:"powerCableConnected",usb:"usbCableConnected",on:"printerPoweredOn",detect:"printerDetected",driver:"driverInstalled",default:"defaultPrinter",test:"testPagePrinted"};
  const score = useMemo(() => Math.round(completed/7*100),[completed]);

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-symbol"><Printer size={22}/></span><span><b>PrinterLab</b><small>VIRTUAL IT LABORATORY</small></span></a>
      <div className="side-heading">LEARNING ENVIRONMENT</div>
      <button className={cx("side-link",activeTab==="workspace"&&"selected")} onClick={()=>setActiveTab("workspace")}><Monitor/> <span>Lab workspace</span></button>
      <button className={cx("side-link",activeTab==="mission"&&"selected")} onClick={()=>setActiveTab("mission")}><GraduationCap/><span>Mission guide</span></button>
      <button className={cx("side-link",activeTab==="assessment"&&"selected")} onClick={()=>setActiveTab("assessment")}><ClipboardCheck/><span>Assessment</span></button>
      <div className="sidebar-spacer"/>
      <div className="lab-card"><span className="live-indicator"/><div><b>HP LaserJet Pro</b><small>Practical 01 · USB setup</small></div></div>
      <div className="profile-row"><div className="profile-avatar">IT</div><div><b>Student workspace</b><small>Local training session</small></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div><div className="overline">VIRTUAL HARDWARE ENVIRONMENT</div><h1>{activeTab==="workspace"?"Printer installation lab":activeTab==="mission"?"Mission guide":"Practical assessment"}</h1></div><div className="top-actions"><span className="online-pill"><i/> Simulation active</span><button className="reset-button" onClick={reset}><RotateCcw size={15}/> Reset lab</button></div></header>
      {activeTab==="workspace" && <>
        <section className="mission-banner"><div className="mission-copy"><span className="mission-tag">PRACTICAL MISSION 01</span><h2>Bring the printer online</h2><p>Prepare the hardware, establish a connection, configure Windows and verify the first print.</p></div><div className="progress-panel"><div className="progress-label"><span>MISSION PROGRESS</span><b>{progress}%</b></div><div className="progress-track"><i style={{width:`${progress}%`}}/></div><small>{completed} of 7 objectives completed</small></div></section>
        <div className="lab-grid">
          <section className="surface hardware-surface"><div className="surface-heading"><div><span className="section-kicker">01 / PHYSICAL ENVIRONMENT</span><h3>Hardware workspace</h3></div><span className="model-badge">HP LaserJet · Sample model</span></div><div className="hardware-stage"><div className="stage-label"><span className={cx("status-light",lab.printerPoweredOn&&"active")}/>{lab.printerPoweredOn?"PRINTER STATUS · READY":"PRINTER STATUS · POWER OFF"}</div><PrinterIllustration powered={lab.printerPoweredOn}/><div className="stage-floor"/></div><div className="connection-heading"><b>Physical connections</b><span>Connect each cable to continue</span></div><div className="cable-list"><Cable connected={lab.powerCableConnected} label="AC power cable" icon={Power} onClick={()=>update({powerCableConnected:true},"Power cable connected to the simulated AC outlet.")}/><Cable connected={lab.usbCableConnected} label="USB 2.0 data cable" icon={CableIcon} onClick={()=>update({usbCableConnected:true},"USB-B at printer connected to USB-A at the workstation.")}/></div><button className="primary-action power-action" disabled={!lab.powerCableConnected||lab.printerPoweredOn} onClick={()=>update({printerPoweredOn:true},"Printer powered on. Self-test complete; Ready state.")}><Power size={16}/>{lab.printerPoweredOn?"Printer is powered on":"Power on printer"}</button><div className="micro-note"><ShieldCheck size={14}/> Training simulation only — no real hardware is controlled.</div></section>
          <section className="surface os-surface"><div className="surface-heading"><div><span className="section-kicker">02 / OPERATING SYSTEM</span><h3>Windows workstation</h3></div><span className="model-badge">Windows 11 simulation</span></div><DesktopWindow lab={lab} onDetect={detect} onInstall={install} onDefault={setDefault} onTest={test} toast={toast}/><div className="os-footnote"><Monitor size={14}/> Interactive Windows-like desktop · Sample operating system environment</div></section>
        </div>
        <section className="surface objectives-surface"><div className="surface-heading"><div><span className="section-kicker">MISSION CHECKLIST</span><h3>Installation objectives</h3></div><span className="objective-count">{completed}/7 completed</span></div><div className="objective-grid">{missionSteps.map((step,i)=><div className={cx("objective-item",lab[taskMap[step.id]]&&"complete")} key={step.id}><span className="objective-number">{lab[taskMap[step.id]]?<Check size={15}/>:String(i+1).padStart(2,"0")}</span><span><b>{step.title}</b><small>{step.detail}</small></span></div>)}</div></section>
      </>}
      {activeTab==="mission" && <section className="surface content-page"><span className="section-kicker">PRACTICAL MISSION 01</span><h2>Install and verify a USB printer</h2><p className="lead">Complete every hardware and software task yourself. The lab validates the sequence and updates your practical progress.</p><div className="guide-list">{missionSteps.map((step,i)=><div className="guide-step" key={step.id}><span>{String(i+1).padStart(2,"0")}</span><div><b>{step.title}</b><p>{step.detail}</p></div></div>)}</div><div className="info-callout"><ShieldCheck/> This is a self-contained training simulation. It does not install real Windows drivers or modify devices on your computer.</div><button className="primary-action" onClick={()=>setActiveTab("workspace")}>Return to lab <ChevronRight size={16}/></button></section>}
      {activeTab==="assessment" && <section className="surface content-page"><span className="section-kicker">PRACTICAL ASSESSMENT</span><h2>Your mission result</h2><div className="score-display">{score}<small>/100</small></div><p className="lead">{completed===7?"Excellent work. All installation objectives are complete.":"Continue the practical lab to complete the remaining objectives."}</p><div className="assessment-list">{missionSteps.map((step,i)=><div className="assessment-row" key={step.id}><span>{lab[taskMap[step.id]]?<Check size={16}/>:i+1}</span><b>{step.title}</b><small>{lab[taskMap[step.id]]?"Completed":"Pending"}</small></div>)}</div><button className="primary-action" onClick={()=>setActiveTab("workspace")}>Continue practical <ChevronRight size={16}/></button></section>}
      <footer className="footer"><span>PrinterLab Virtual IT Laboratory</span><span>Educational prototype · Not affiliated with HP or Microsoft</span></footer>
    </main>
  </div>;
}
