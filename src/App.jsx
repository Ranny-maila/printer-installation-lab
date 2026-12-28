import React,{useMemo,useState} from "react";
import {Cable,Check,ClipboardList,Monitor,MousePointer2,Plug,Power,Printer,RotateCcw,Settings,ShieldCheck,Terminal,Trash2,Usb} from "lucide-react";

const catalog=[{type:"pc",name:"Computer",icon:Monitor},{type:"printer",name:"Printer",icon:Printer},{type:"outlet",name:"Wall outlet",icon:Plug}];
const ports={pc:[{id:"usbA",label:"USB-A",kind:"usb"}],printer:[{id:"usbB",label:"USB-B",kind:"usb"},{id:"powerIn",label:"Power input",kind:"power"}],outlet:[{id:"acOut",label:"AC outlet",kind:"power"}]};
const cableTypes=[{id:"usb",label:"USB printer cable",detail:"USB-A to USB-B",color:"#55a8ef"},{id:"power",label:"AC power cable",detail:"Wall outlet to printer",color:"#d58ae9"}];
const uid=()=>Math.random().toString(36).slice(2,9);
const initial=[];
function Icon({type,size=26}){const I=catalog.find(x=>x.type===type)?.icon;const C=I||Monitor;return <C size={size}/>}

function Node({device,selected,onSelect,onDragStart,linkCount}){return <div className={"device-node "+device.type+(selected?" selected":"")+(device.powered?"":" unpowered")} style={{left:device.x,top:device.y}} draggable onDragStart={e=>{e.dataTransfer.setData("text/device",device.id);onDragStart(device.id)}} onClick={e=>{e.stopPropagation();onSelect(device.id)}}><span className="node-led"/><div className="node-icon"><Icon type={device.type}/></div><b>{device.name}</b><small>{device.type==="pc"?"Windows workstation":device.type==="printer"?"Laser printer":"AC power source"}</small><span className="node-state">{device.powered?"POWER ON":"POWER OFF"} · {linkCount} LINK{linkCount===1?"":"S"}</span></div>}

export default function App(){
 const [devices,setDevices]=useState([]);
 const [links,setLinks]=useState([]);
 const [selected,setSelected]=useState(null);
 const [cable,setCable]=useState("usb");
 const [pending,setPending]=useState(null);
 const [view,setView]=useState("workspace");
 const [events,setEvents]=useState(["Welcome to PrinterLab.","Add a computer, printer and wall outlet. Select a cable and connect the correct ports."]);
 const [testResult,setTestResult]=useState(null);
 const [dragged,setDragged]=useState(null);
 const current=devices.find(d=>d.id===selected);
 const log=message=>setEvents(old=>[message,...old].slice(0,8));
 const update=(id,patch)=>setDevices(old=>old.map(d=>d.id===id?{...d,...patch}:d));
 const addDevice=type=>{
  const n=devices.filter(d=>d.type===type).length+1,id=type+"-"+uid();
  const d={id,type,name:(type==="pc"?"PC":type==="printer"?"Printer":"Outlet")+n,x:50+(devices.length%3)*165,y:65+Math.floor(devices.length/3)*150,powered:type!=="printer",driver:false,queue:false};
  setDevices(old=>[...old,d]);setSelected(id);setView("workspace");log(d.name+" added to the workspace.");
 };
 const remove=()=>{if(!current)return;setDevices(old=>old.filter(d=>d.id!==current.id));setLinks(old=>old.filter(l=>l.a!==current.id&&l.b!==current.id));setSelected(null);setPending(null);log(current.name+" removed.");};
 const choosePort=(device,port)=>{
  if(!pending){setPending({deviceId:device.id,portId:port.id});log("First endpoint selected: "+device.name+" / "+port.label+". Now select the matching port on another device.");return;}
  const first=devices.find(d=>d.id===pending.deviceId);
  const firstPort=ports[first.type].find(p=>p.id===pending.portId);
  if(first.id===device.id){setPending(null);log("Choose a port on a different device.");return;}
  if(firstPort.kind!==port.kind||firstPort.kind!==cable){setPending(null);log("Connection rejected: selected ports do not match the chosen cable.");return;}
  const exists=links.some(l=>(l.a===first.id&&l.b===device.id&&l.portA===firstPort.id&&l.portB===port.id)||(l.b===first.id&&l.a===device.id&&l.portB===firstPort.id&&l.portA===port.id));
  if(exists){setPending(null);log("Those ports are already connected.");return;}
  setLinks(old=>[...old,{id:uid(),a:first.id,b:device.id,portA:firstPort.id,portB:port.id,type:cable}]);
  if(cable==="power"){const printer=first.type==="printer"?first:device;update(printer.id,{powered:true});}
  log("Connected "+first.name+" "+firstPort.label+" to "+device.name+" "+port.label+".");
  setPending(null);setTestResult(null);
 };
 const getLinks=id=>links.filter(l=>l.a===id||l.b===id);
 const isPortUsed=(id,port)=>links.some(l=>(l.a===id&&l.portA===port)||(l.b===id&&l.portB===port));
 const cableLine=links.map(l=>{const a=devices.find(d=>d.id===l.a),b=devices.find(d=>d.id===l.b);return a&&b?{...l,x1:a.x+55,y1:a.y+55,x2:b.x+55,y2:b.y+55}:null}).filter(Boolean);
 const usbReady=links.some(l=>l.type==="usb"&&devices.find(d=>d.id===l.a)?.type!==devices.find(d=>d.id===l.b)?.type);
 const printer=devices.find(d=>d.type==="printer");
 const pc=devices.find(d=>d.type==="pc");
 const powerReady=printer&&links.some(l=>l.type==="power"&&(l.a===printer.id||l.b===printer.id));
 const usbConnected=printer&&pc&&links.some(l=>l.type==="usb"&&((l.a===printer.id&&l.b===pc.id)||(l.b===printer.id&&l.a===pc.id)));
 const ready=!!(printer&&pc&&powerReady&&usbConnected&&printer.powered&&printer.driver&&printer.queue);
 const printTest=()=>{const checks=[["Computer added",!!pc],["Printer added",!!printer],["Power cable connected",!!powerReady],["Printer powered on",!!printer?.powered],["USB cable connected",!!usbConnected],["Printer driver installed",!!printer?.driver],["Print queue ready",!!printer?.queue]];setTestResult({ok:checks.every(x=>x[1]),checks});log(checks.every(x=>x[1])?"TEST PAGE SUCCESS — printer is ready.":"Test failed. Check the installation requirements.");};
 const reset=()=>{setDevices([]);setLinks([]);setSelected(null);setPending(null);setTestResult(null);setEvents(["Lab reset.","Add the devices and complete the installation yourself."]);};
 const dragStart=id=>setDragged(id);
 const drop=e=>{e.preventDefault();const type=e.dataTransfer.getData("text/catalog");if(type){addDevice(type);return;}const id=e.dataTransfer.getData("text/device")||dragged;if(!id)return;const rect=e.currentTarget.getBoundingClientRect();update(id,{x:Math.max(4,e.clientX-rect.left-55),y:Math.max(4,e.clientY-rect.top-55)});setDragged(null);};
 const activeCable=cableTypes.find(x=>x.id===cable);
 const progress=[!!pc,!!printer,!!powerReady,!!printer?.powered,!!usbConnected,!!printer?.driver,!!printer?.queue].filter(Boolean).length;
 return <div className="sim-app">
  <aside className="sim-sidebar"><div className="sim-brand"><span><Printer/></span><div><b>PrinterLab</b><small>PRINTER INSTALLATION LAB</small></div></div><div className="sim-section-label">PRACTICAL LAB</div>
   <button className={"sim-nav "+(view==="workspace"?"active":"")} onClick={()=>setView("workspace")}><Monitor/>Workspace</button>
   <button className={"sim-nav "+(view==="instructions"?"active":"")} onClick={()=>setView("instructions")}><ClipboardList/>Instructions</button>
   <button className={"sim-nav "+(view==="assessment"?"active":"")} onClick={()=>setView("assessment")}><ShieldCheck/>Assessment</button>
   <div className="sim-side-bottom"><span className="sim-green-dot"/> Training session <small>Practical 01 · USB printer</small></div>
  </aside>
  <main className="sim-main"><header className="sim-header"><div><span className="sim-overline">HANDS-ON HARDWARE SIMULATION</span><h1>Printer installation lab</h1></div><div className="sim-header-actions"><span className="sim-running">● Simulation active</span><button className="sim-reset" onClick={reset}><RotateCcw size={14}/> Reset lab</button></div></header>
   <section className="mission-strip"><div><span>PRACTICAL MISSION 01</span><h2>Install and prepare a printer</h2><p>Choose devices, connect their physical ports, configure the printer and print a test page.</p></div><div className="mission-progress"><b>{Math.round(progress/7*100)}%</b><div><i style={{width:(progress/7*100)+"%"}}/></div><small>{progress} of 7 requirements complete</small></div></section>
   {view==="workspace"&&<div className="sim-workspace-layout">
    <section className="sim-left"><div className="sim-panel"><div className="sim-panel-title"><div><span>DEVICE CATALOG</span><h3>Choose equipment</h3></div></div>{catalog.map(item=>{const I=item.icon;return <button key={item.type} className="catalog-item" draggable onDragStart={e=>e.dataTransfer.setData("text/catalog",item.type)} onClick={()=>addDevice(item.type)}><span className={"catalog-icon "+item.type}><I size={20}/></span><span><b>{item.name}</b><small>{item.type==="pc"?"Windows computer":item.type==="printer"?"USB laser printer":"AC wall outlet"}</small></span><strong>+</strong></button>})}</div>
     <div className="sim-panel"><div className="sim-panel-title"><div><span>CONNECTION TOOLS</span><h3>Choose cable</h3></div></div>{cableTypes.map(c=><button key={c.id} className={"cable-choice "+(cable===c.id?"chosen":"")} onClick={()=>{setCable(c.id);setPending(null);}}><i style={{background:c.color}}/><span><b>{c.label}</b><small>{c.detail}</small></span>{cable===c.id&&<Check size={15}/>}</button>)}<div className="connect-tip"><MousePointer2 size={15}/><span>1. Select a cable. 2. Select a device. 3. Choose its port. 4. Repeat on the other device.</span></div>{pending&&<div className="pending-note">Waiting for matching port on the second device… <button onClick={()=>setPending(null)}>Cancel</button></div>}</div>
     <div className="sim-panel"><div className="sim-panel-title"><div><span>INSTALLATION CHECK</span><h3>Print test page</h3></div></div><p className="panel-help">The test checks physical connections, printer power, driver and print queue.</p><button className="ping-button" onClick={printTest}><Printer size={15}/> Run printer test</button>{testResult&&<div className={"test-result "+(testResult.ok?"success":"failed")}><b>{testResult.ok?"TEST PAGE SUCCESS":"INSTALLATION INCOMPLETE"}</b>{testResult.checks.map(([label,ok])=><small key={label}>{ok?"✓":"○"} {label}</small>)}</div>}</div>
    </section>
    <section className="sim-center"><div className="sim-panel topology-panel"><div className="topology-toolbar"><div><span>PHYSICAL WORKSPACE</span><h3>Equipment bench</h3></div><div className="topology-tools"><span>{devices.length} devices</span><span>{links.length} cables</span></div></div>
     <div className="topology-canvas" onDragOver={e=>e.preventDefault()} onDrop={drop} onClick={()=>setSelected(null)}><div className="canvas-watermark">PRINTERLAB / PHYSICAL LAB</div><svg className="link-layer">{cableLine.map(l=><line key={l.id} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={cableTypes.find(c=>c.id===l.type)?.color} strokeWidth="4" strokeLinecap="round" strokeDasharray={l.type==="power"?"8 5":"none"}/>)}</svg>
      {devices.map(d=><Node key={d.id} device={d} selected={selected===d.id} linkCount={getLinks(d.id).length} onSelect={id=>setSelected(id)} onDragStart={dragStart}/>)}
      {!devices.length&&<div className="canvas-empty"><Printer size={38}/><b>Your workbench is empty</b><span>Choose equipment from the Device Catalog to begin.</span></div>}
     </div><div className="canvas-legend"><span><i className="legend-usb"/>USB data cable</span><span><i className="legend-power"/>AC power cable</span><small>Drag equipment to reposition it</small></div></div>
     <div className="sim-panel terminal-panel"><div className="sim-panel-title"><div><span>LAB ACTIVITY</span><h3>Activity console</h3></div><button onClick={()=>setEvents([])}>Clear</button></div><div className="console-lines">{events.map((x,i)=><div key={i}><span>{String(i+1).padStart(2,"0")}</span>{x}</div>)}</div></div>
    </section>
    <section className="sim-right"><div className="sim-panel config-panel"><div className="sim-panel-title"><div><span>DEVICE CONFIGURATION</span><h3>{current?current.name:"Select equipment"}</h3></div><Settings size={18}/></div>{current?<><div className="config-tabs"><button className="on">Physical & config</button></div><div className="config-form"><label>Device name<input value={current.name} onChange={e=>update(current.id,{name:e.target.value})}/></label><div className="port-heading">AVAILABLE PHYSICAL PORTS</div>{ports[current.type].map(p=>{const used=isPortUsed(current.id,p.id);const waiting=pending?.deviceId===current.id&&pending.portId===p.id;return <button key={p.id} className={"port-button "+(used?"used":"")+(waiting?" waiting":"")} disabled={used} onClick={()=>choosePort(current,p)}><span className="port-symbol">{p.kind==="usb"?<Usb size={16}/>:<Power size={16}/>}</span><span><b>{p.label}</b><small>{used?"Cable connected":waiting?"Selected — choose other endpoint": "Available · click to connect"}</small></span><span>{used?<Check size={15}/>:waiting?"●":"+"}</span></button>})}
      {current.type==="printer"&&<><div className="port-heading">PRINTER SETUP</div><label className="toggle-label"><input type="checkbox" checked={current.powered} onChange={e=>update(current.id,{powered:e.target.checked})}/> Printer power ON</label><button className="setup-button" disabled={!current.powered} onClick={()=>{update(current.id,{driver:true});log("Printer driver installed on "+current.name+".");}}> {current.driver?"✓ Driver installed":"Install printer driver"}</button><button className="setup-button secondary" disabled={!current.driver} onClick={()=>{update(current.id,{queue:true});log("Print queue configured for "+current.name+".");}}>{current.queue?"✓ Print queue ready":"Configure print queue"}</button></>}
      {current.type==="pc"&&<><div className="port-heading">COMPUTER STATUS</div><label className="toggle-label"><input type="checkbox" checked={current.powered} onChange={e=>update(current.id,{powered:e.target.checked})}/> Computer power ON</label><div className="panel-help">Windows workstation is simulated in this practical.</div></>}
      {current.type==="outlet"&&<div className="panel-help">AC wall outlet supplies power to the printer when the correct cable is connected.</div>}
      <button className="delete-device" onClick={remove}><Trash2 size={13}/> Remove equipment</button></div></>:<div className="no-selection"><MousePointer2 size={28}/><b>Select equipment on the workbench</b><small>Its physical ports and settings appear here.</small></div>}</div>
     <div className="sim-panel status-panel"><div className="sim-panel-title"><div><span>INSTALLATION STATUS</span><h3>Equipment summary</h3></div><ShieldCheck size={17}/></div><div className="status-stats"><div><b>{devices.length}</b><small>Devices</small></div><div><b>{links.length}</b><small>Cables</small></div><div><b>{progress}/7</b><small>Checks passed</small></div></div>{devices.map(d=><button className="status-device" key={d.id} onClick={()=>setSelected(d.id)}><i className={d.powered?"online-dot":"offline-dot"}/>{d.name}<small>{getLinks(d.id).length} cable(s)</small></button>)}</div>
    </section>
   </div>}
   {view==="instructions"&&<section className="sim-panel page-panel"><span className="sim-overline">PRACTICAL GUIDE</span><h2>Install a USB printer</h2><p>Complete the installation yourself. Select the right equipment and connect each physical port correctly.</p><ol><li>Add a Windows computer, a printer and a wall power outlet.</li><li>Select the AC power cable, then connect the outlet's AC port to the printer's power input.</li><li>Select the USB printer cable, then connect the computer's USB-A port to the printer's USB-B port.</li><li>Select the printer and switch it on.</li><li>Install the printer driver and configure the print queue.</li><li>Run the printer test to verify the installation.</li></ol><button className="ping-button" onClick={()=>setView("workspace")}>Open practical workspace</button></section>}
   {view==="assessment"&&<section className="sim-panel page-panel"><span className="sim-overline">PRACTICAL ASSESSMENT</span><h2>Installation progress</h2><div className="score-number">{Math.round(progress/7*100)}%</div><p>{progress} of 7 installation requirements completed.</p><button className="ping-button" onClick={()=>setView("workspace")}>Continue installation</button></section>}
   <footer className="sim-footer">PrinterLab · Virtual Printer Installation Laboratory <span>Educational simulation environment</span></footer>
  </main>
 </div>;
}
