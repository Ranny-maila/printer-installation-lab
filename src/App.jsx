import React, { useMemo, useState } from "react";
import { Activity, Cable, Check, ChevronDown, CircleHelp, ClipboardList, Computer, Cpu, Download, EthernetPort, Monitor, MousePointer2, Network, Plug, Power, Printer, RotateCcw, Router, Settings, ShieldCheck, Terminal, Wifi, X } from "lucide-react";

const CATALOG = [
  {type:"pc",name:"PC-PT",label:"Desktop PC",icon:"monitor",sub:"End device"},
  {type:"printer",name:"Printer-PT",label:"Laser printer",icon:"printer",sub:"End device"},
  {type:"switch",name:"Switch-PT",label:"24-port switch",icon:"switch",sub:"Network device"},
  {type:"router",name:"Router-PT",label:"Wireless router",icon:"router",sub:"Network device"},
  {type:"power",name:"Power-PT",label:"Power outlet",icon:"power",sub:"Physical"},
];
const DEFAULTS = {
 pc:{ip:"192.168.1.10",mask:"255.255.255.0",gateway:"192.168.1.1",powered:true},
 printer:{ip:"192.168.1.20",mask:"255.255.255.0",gateway:"192.168.1.1",powered:false,driver:false},
 switch:{ip:"192.168.1.2",mask:"255.255.255.0",gateway:"192.168.1.1",powered:true},
 router:{ip:"192.168.1.1",mask:"255.255.255.0",gateway:"",powered:true},
 power:{powered:true}
};
const ICONS={pc:Monitor,printer:Printer,switch:Network,router:Wifi,power:Plug};
const CABLES=[{id:"ethernet",label:"Copper straight-through",hint:"PC / printer ↔ switch / router",color:"#e5b54f"},{id:"usb",label:"USB printer cable",hint:"PC ↔ printer",color:"#4c9be8"},{id:"power",label:"Power cable",hint:"Outlet ↔ device",color:"#d47ee8"}];
const initialDevices=[
 {id:"pc-1",type:"pc",name:"PC0",x:145,y:135,...DEFAULTS.pc},
 {id:"printer-1",type:"printer",name:"Printer0",x:500,y:135,...DEFAULTS.printer},
];
const initialLinks=[];
const uid=()=>Math.random().toString(36).slice(2,9);
const ipNum=ip=>ip.split(".").reduce((a,n)=>(a<<8)+Number(n),0)>>>0;
const sameSubnet=(a,b,m)=>((ipNum(a)&ipNum(m))===(ipNum(b)&ipNum(m)));
function DeviceIcon({type,size=23}){const I=ICONS[type]||Cpu;return <I size={size}/>}

function DeviceNode({device,selected,onSelect,onDragStart,connected}) {
 const [dragging,setDragging]=useState(false);
 return <div className={`device-node ${device.type} ${selected?"selected":""} ${device.powered?"":"unpowered"}`} style={{left:device.x,top:device.y}} draggable onDragStart={e=>{setDragging(true);onDragStart(e,device.id)}} onDragEnd={()=>setDragging(false)} onClick={e=>{e.stopPropagation();onSelect(device.id)}} title="Select to configure; drag to move">
   <div className="node-top"><span className="node-led"/></div>
   <div className="node-icon"><DeviceIcon type={device.type} size={27}/></div>
   <b>{device.name}</b><small>{device.type==="pc"?"Desktop":device.type==="printer"?"Printer":device.type==="switch"?"Network switch":device.type==="router"?"Router":"Power outlet"}</small>
   <span className="node-state">{device.powered?"ON":"OFF"} · {connected?"LINK":"NO LINK"}</span>
 </div>;
}

export default function App(){
 const [devices,setDevices]=useState(initialDevices);
 const [links,setLinks]=useState(initialLinks);
 const [selected,setSelected]=useState("pc-1");
 const [cable,setCable]=useState("ethernet");
 const [config,setConfig]=useState({tab:"config",name:""});
 const [consoleLines,setConsoleLines]=useState(["PrinterLab virtual terminal ready.","Add devices, connect cables, configure IP settings, then test with ping."]);
 const [ping,setPing]=useState(null);
 const [activeView,setActiveView]=useState("topology");
 const [dragged,setDragged]=useState(null);
 const current=devices.find(d=>d.id===selected);
 const log=line=>setConsoleLines(old=>[...old,line].slice(-7));
 const updateDevice=(id,patch)=>setDevices(old=>old.map(d=>d.id===id?{...d,...patch}:d));
 const addDevice=type=>{
   const base=CATALOG.find(x=>x.type===type);const count=devices.filter(d=>d.type===type).length;
   const id=type+"-"+uid();
   const item={id,type,name:(type==="pc"?"PC":type==="printer"?"Printer":type==="switch"?"Switch":type==="router"?"Router":"Outlet")+count,x:90+(devices.length%3)*185,y:70+Math.floor(devices.length/3)*155,...DEFAULTS[type]};
   setDevices(old=>[...old,item]);setSelected(id);setActiveView("topology");log("Added "+item.name+" to the workspace.");
 };
 const connect=(a,b)=>{
   if(!a||!b||a===b)return;
   const da=devices.find(d=>d.id===a),db=devices.find(d=>d.id===b);
   const valid=(cable==="usb"&&[da.type,db.type].includes("pc")&&[da.type,db.type].includes("printer"))||
    (cable==="power"&&([da.type,db.type].includes("power")&&[da.type,db.type].some(t=>t!=="power")))||
    (cable==="ethernet"&&["pc","printer","switch","router"].includes(da.type)&&["pc","printer","switch","router"].includes(db.type));
   if(!valid){log("Connection rejected: "+cable+" cable is not compatible with these ports.");return;}
   if(links.some(l=>(l.a===a&&l.b===b||l.a===b&&l.b===a)&&l.type===cable)){log("Those devices are already connected with this cable.");return;}
   setLinks(old=>[...old,{id:uid(),a,b,type:cable}]);log(cable.toUpperCase()+" connection added: "+da.name+" ↔ "+db.name+".");
   if(cable==="power"){if(da.type!=="power")updateDevice(a,{powered:true});if(db.type!=="power")updateDevice(b,{powered:true});}
 };
 const removeDevice=()=>{if(!current)return;setDevices(old=>old.filter(d=>d.id!==selected));setLinks(old=>old.filter(l=>l.a!==selected&&l.b!==selected));setSelected(null);log("Device removed from workspace.");};
 const startConnect=id=>{if(!config.firstEndpoint){setConfig(v=>({...v,firstEndpoint:id}));log("Select the second device to complete the "+cable+" connection.");}else{connect(config.firstEndpoint,id);setConfig(v=>({...v,firstEndpoint:null}));}};
 const connected=(a,b,type)=>links.some(l=>l.type===type&&((l.a===a&&l.b===b)||(l.a===b&&l.b===a)));
 const networkReachable=(source,target)=>{
   const direct=links.some(l=>l.type==="ethernet"&&((l.a===source.id&&l.b===target.id)||(l.b===source.id&&l.a===target.id)));
   const sharedSwitch=devices.filter(d=>d.type==="switch").some(sw=>[source.id,target.id].every(id=>links.some(l=>l.type==="ethernet"&&(l.a===id&&l.b===sw.id||l.b===id&&l.a===sw.id))));
   const routerPath=devices.filter(d=>d.type==="router").some(r=>[source.id,target.id].every(id=>links.some(l=>l.type==="ethernet"&&(l.a===id&&l.b===r.id||l.b===id&&l.a===r.id))));
   return direct||sharedSwitch||routerPath;
 };
 const runPing=()=>{
   const pc=devices.find(d=>d.type==="pc"),pr=devices.find(d=>d.type==="printer");
   if(!pc||!pr){setPing("Add one PC and one printer before testing.");return;}
   const usb=connected(pc.id,pr.id,"usb"),ether=networkReachable(pc,pr);
   const powered=pc.powered&&pr.powered;
   const addressing=sameSubnet(pc.ip,pr.ip,pc.mask);
   const ok=powered&&(usb||ether)&&addressing;
   const output=ok?[ `PING ${pr.ip} from ${pc.ip}`, "Reply: bytes=32 time<1ms TTL=64","Reply: bytes=32 time<1ms TTL=64","Reply: bytes=32 time<1ms TTL=64","Reply: bytes=32 time<1ms TTL=64","Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)"]:["PING "+(pr?.ip||"printer"),!powered?"Request failed: one or more devices are powered off.":!usb&&!ether?"Destination unreachable: no valid USB or Ethernet path.":!addressing?"Network error: source and destination are not in the same subnet.":"Request timed out."];
   setPing(output);output.forEach(log);
 };
 const reset=()=>{setDevices(initialDevices);setLinks([]);setSelected("pc-1");setPing(null);setConfig({tab:"config",name:""});setConsoleLines(["Lab reset.","Add devices, connect cables, configure IP settings, then test with ping."]);};
 const dragStart=(e,id)=>{setDragged(id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",id)};
 const dropCanvas=e=>{e.preventDefault();const id=e.dataTransfer.getData("text/plain")||dragged;if(!id)return;const rect=e.currentTarget.getBoundingClientRect();const d=devices.find(x=>x.id===id);if(d)updateDevice(id,{x:Math.max(8,e.clientX-rect.left-55),y:Math.max(8,e.clientY-rect.top-55)});setDragged(null)};
 const beginPaletteDrag=(e,type)=>{e.dataTransfer.setData("application/printerlab-device",type);e.dataTransfer.effectAllowed="copy";};
 const dropPaletteCanvas=e=>{const type=e.dataTransfer.getData("application/printerlab-device");if(type){e.preventDefault();const rect=e.currentTarget.getBoundingClientRect();const base=CATALOG.find(x=>x.type===type);const count=devices.filter(d=>d.type===type).length;const id=type+"-"+uid();setDevices(old=>[...old,{id,type,name:(type==="pc"?"PC":type==="printer"?"Printer":type==="switch"?"Switch":type==="router"?"Router":"Outlet")+count,x:e.clientX-rect.left-50,y:e.clientY-rect.top-50,...DEFAULTS[type]}]);setSelected(id);log("Placed "+base.label+" on topology.");}};
 const cableLines=links.map(l=>{const a=devices.find(d=>d.id===l.a),b=devices.find(d=>d.id===l.b);return a&&b?{...l,x1:a.x+55,y1:a.y+55,x2:b.x+55,y2:b.y+55}:null}).filter(Boolean);
 const patchCurrent=patch=>current&&updateDevice(current.id,patch);
 return <div className="sim-app">
  <aside className="sim-sidebar"><div className="sim-brand"><span><Printer/></span><div><b>PrinterLab</b><small>NETWORK & HARDWARE SIMULATOR</small></div></div>
   <div className="sim-section-label">SIMULATION</div>
   <button className={activeView==="topology"?"sim-nav active": "sim-nav"} onClick={()=>setActiveView("topology")}><Network/>Topology workspace</button>
   <button className={activeView==="terminal"?"sim-nav active":"sim-nav"} onClick={()=>setActiveView("terminal")}><Terminal/>Command prompt</button>
   <button className={activeView==="guide"?"sim-nav active":"sim-nav"} onClick={()=>setActiveView("guide")}><ClipboardList/>Lab instructions</button>
   <div className="sim-side-bottom"><span className="sim-green-dot"/> Local simulation session <small>Practical 01 · Printer network</small></div>
  </aside>
  <main className="sim-main"><header className="sim-header"><div><span className="sim-overline">INTERACTIVE VIRTUAL LABORATORY</span><h1>Printer network simulator</h1></div><div className="sim-header-actions"><span className="sim-running">● Simulation active</span><button className="sim-reset" onClick={reset}><RotateCcw size={14}/> Reset topology</button></div></header>
   <div className="sim-workspace-layout">
    <section className="sim-left">
     <div className="sim-panel palette-panel"><div className="sim-panel-title"><div><span>DEVICE CATALOG</span><h3>Choose devices</h3></div><small>Drag onto workspace or click +</small></div><div className="device-catalog">{CATALOG.map(item=>{const I=ICONS[item.type];return <div key={item.type} className="catalog-item" draggable onDragStart={e=>beginPaletteDrag(e,item.type)}><span className={"catalog-icon "+item.type}><I size={19}/></span><div><b>{item.name}</b><small>{item.label}</small></div><button onClick={()=>addDevice(item.type)}>+</button></div>})}</div></div>
     <div className="sim-panel cable-panel"><div className="sim-panel-title"><div><span>CONNECTION TOOLS</span><h3>Select a cable</h3></div></div>{CABLES.map(c=><button key={c.id} className={"cable-choice "+(cable===c.id?"chosen":"")} onClick={()=>{setCable(c.id);setConfig(v=>({...v,firstEndpoint:null}));}}><i style={{background:c.color}}/><span><b>{c.label}</b><small>{c.hint}</small></span>{cable===c.id&&<Check size={15}/>}</button>)}<p className="connect-tip"><MousePointer2 size={14}/> Select a cable, then click two devices on the workspace to connect them.</p></div>
     <div className="sim-panel ping-panel"><div className="sim-panel-title"><div><span>CONNECTIVITY TEST</span><h3>Verify with ping</h3></div><Activity size={18}/></div><p>Test reachability from the first PC to the first printer.</p><button className="ping-button" onClick={runPing}><Terminal size={15}/> Run ping test</button>{ping&&<pre className="ping-output">{Array.isArray(ping)?ping.join("\n"):ping}</pre>}</div>
    </section>
    <section className="sim-center"><div className="sim-panel topology-panel"><div className="topology-toolbar"><div><span>LOGICAL WORKSPACE</span><h3>Network topology</h3></div><div className="topology-tools"><span>{devices.length} devices</span><span>{links.length} links</span></div></div><div className="topology-canvas" onDragOver={e=>e.preventDefault()} onDrop={e=>{if(e.dataTransfer.getData("application/printerlab-device"))dropPaletteCanvas(e);else dropCanvas(e);}} onClick={()=>setConfig(v=>({...v,firstEndpoint:null}))}>
      <div className="canvas-watermark">PRINTERLAB / TOPOLOGY</div><svg className="link-layer">{cableLines.map(l=><line key={l.id} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={CABLES.find(c=>c.id===l.type)?.color||"#7e91a8"} strokeWidth="3" strokeLinecap="round" strokeDasharray={l.type==="power"?"7 5":"none"}/>)}</svg>
      {devices.map(d=><DeviceNode key={d.id} device={d} selected={selected===d.id} connected={links.some(l=>l.a===d.id||l.b===d.id)} onSelect={id=>{if(config.firstEndpoint){connect(config.firstEndpoint,id);setConfig(v=>({...v,firstEndpoint:null}));}else{setSelected(id);setConfig(v=>({...v,tab:"config"}));}}} onDragStart={dragStart}/>)}
      {devices.length===0&&<div className="canvas-empty"><Network size={36}/><b>Your workspace is empty</b><span>Drag devices here from the catalog to build a topology.</span></div>}
      {config.firstEndpoint&&<div className="canvas-hint">Choose a second device to finish the connection</div>}
     </div><div className="canvas-legend"><span><i className="legend-ethernet"/>Ethernet</span><span><i className="legend-usb"/>USB</span><span><i className="legend-power"/>Power</span><small>Drag devices to reposition them</small></div></div>
     <div className="sim-panel terminal-panel"><div className="sim-panel-title"><div><span>SIMULATION EVENTS</span><h3>Activity console</h3></div><button onClick={()=>setConsoleLines([])}>Clear</button></div><div className="console-lines">{consoleLines.map((line,i)=><div key={i}><span>{String(i+1).padStart(2,"0")}</span>{line}</div>)}</div></div>
    </section>
    <section className="sim-right"><div className="sim-panel config-panel"><div className="sim-panel-title"><div><span>DEVICE CONFIGURATION</span><h3>{current?current.name:"Select a device"}</h3></div><Settings size={18}/></div>{current?<><div className="config-tabs"><button className={config.tab==="config"?"on":""} onClick={()=>setConfig(v=>({...v,tab:"config"}))}>Config</button><button className={config.tab==="physical"?"on":""} onClick={()=>setConfig(v=>({...v,tab:"physical"}))}>Physical</button><button className={config.tab==="cli"?"on":""} onClick={()=>setConfig(v=>({...v,tab:"cli"}))}>CLI</button></div>{config.tab==="config"?<div className="config-form"><label>Display name<input value={current.name} onChange={e=>patchCurrent({name:e.target.value})}/></label>{current.type!=="power"&&<><label>IPv4 address<input value={current.ip} onChange={e=>patchCurrent({ip:e.target.value})}/></label><label>Subnet mask<input value={current.mask} onChange={e=>patchCurrent({mask:e.target.value})}/></label><label>Default gateway<input value={current.gateway||""} onChange={e=>patchCurrent({gateway:e.target.value})}/></label></>}<label className="toggle-label"><input type="checkbox" checked={current.powered} onChange={e=>patchCurrent({powered:e.target.checked})}/> Device power ON</label>{current.type==="printer"&&<label className="toggle-label"><input type="checkbox" checked={!!current.driver} onChange={e=>patchCurrent({driver:e.target.checked})}/> Printer driver installed</label>}<button className="delete-device" onClick={removeDevice}>Remove device</button></div>:config.tab==="physical"?<div className="physical-info"><div className="physical-device-icon"><DeviceIcon type={current.type} size={40}/></div><b>{current.name} · {current.type.toUpperCase()}</b><p>Physical device view</p><div className="port-list">{(current.type==="pc"?["USB-A × 4","Ethernet × 1","Power input"]:current.type==="printer"?["USB-B × 1","Ethernet × 1","Power input"]:current.type==="switch"?["Ethernet × 24","Power input"]:current.type==="router"?["WAN × 1","LAN × 4","Wi-Fi radio"]:["AC power socket"]).map(p=><span key={p}>{p}</span>)}</div></div>:<div className="cli-info"><p>Simulated device console</p><pre>{current.type==="pc"?"C:\\> ipconfig\nIPv4 Address: "+current.ip+"\nSubnet Mask: "+current.mask:"Device: "+current.name+"\nIP: "+(current.ip||"N/A")+"\nStatus: "+(current.powered?"ON":"OFF")}</pre></div>}</>:<div className="no-selection"><MousePointer2 size={28}/><b>Select a device on the workspace</b><small>Its configuration will appear here.</small></div>}</div>
     <div className="sim-panel status-panel"><div className="sim-panel-title"><div><span>LAB STATUS</span><h3>Device summary</h3></div><ShieldCheck size={17}/></div><div className="status-stats"><div><b>{devices.length}</b><small>Devices</small></div><div><b>{links.length}</b><small>Connections</small></div><div><b>{devices.filter(d=>d.powered).length}</b><small>Powered on</small></div></div><div className="status-device-list">{devices.map(d=><button key={d.id} onClick={()=>setSelected(d.id)}><span className={d.powered?"online-dot":"offline-dot"}/>{d.name}<small>{d.ip||"No IP"}</small></button>)}</div></div>
    </section>
   </div>
   <footer className="sim-footer">PrinterLab Virtual Laboratory <span>Packet Tracer-inspired educational simulation · Not affiliated with Cisco or HP</span></footer>
  </main>
 </div>;
}
