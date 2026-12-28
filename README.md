# Printer Installation Lab

Interactive Virtual Printer Installation and Configuration Laboratory.

## Product direction
The long-term goal is a hands-on, Cisco Packet Tracer-inspired learning environment for printer hardware installation, operating-system configuration, driver setup, network connectivity and troubleshooting.

## Current foundation
- React + Vite application
- Responsive desktop-first professional interface
- PWA manifest and service worker
- Vercel deployment configuration
- First practical mission: simulated HP LaserJet USB installation
- Interactive power/USB connection state, Windows-like settings, device detection, driver selection, default printer and test-page workflow
- Mission checklist and progress scoring

## Run locally
```bash
npm install
npm run dev
```
Open the local URL shown by Vite.

## Build
```bash
npm run build
npm run preview
```

## Important simulation boundary
This is a browser-based training simulator. It does not run a real Windows virtual machine, install vendor drivers on the student's computer, control physical printer hardware, or send real print jobs. Hardware and Windows actions are simulated in the application.

## Version 1 development plan
See [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) for the current feature audit, selected scope, phased roadmap, acceptance criteria and release gates.

## Planned phases
1. Foundation and first practical mission
2. Detailed interactive 3D printer model and drag-to-connect ports/cables
3. Rich Windows virtual desktop and Device Manager
4. Multiple printer manufacturers and driver compatibility
5. Ethernet/Wi-Fi networking, IP configuration and shared printers
6. Fault injection, troubleshooting scenarios, marking and instructor tools
7. PWA hardening, accessibility, offline assets and mobile app packaging
