# PrinterLab — Version 1 Development Plan

**Status:** Planning baseline for Version 1  
**Repository:** Ranny-maila/printer-installation-lab  
**Principle:** Extend the existing simulator incrementally. Do not replace working flows or redesign the core workspace without a reviewed change.

## 1. Existing functionality audit

The following is based on the current `main` branch source, not assumptions about future work.

| Area | Current state | Version 1 action |
|---|---|---|
| Interactive workspace | Computer/printer catalog, drag-and-drop devices, USB cable/port selection, device configuration and saved workspace in browser storage | Preserve; regression-test mobile and desktop layouts |
| 3D printer | Three.js printer view with power state, USB port/cable and physical controls | Preserve; extend model detail only where it supports a lesson |
| Printer catalog | Multiple HP, Canon, Epson, Brother, Xerox, Samsung, Pantum, Kyocera, Ricoh and Zebra models | Preserve existing model IDs; validate connection/driver metadata before adding more |
| Windows simulation | Windows-like desktop, Downloads/driver setup flow, Add Printer, connection selection, queue and document/test printing | Preserve; correct the current connection validation and power/driver sequence |
| Installation progress | Checklist and percentage based on current workspace state | Keep as live practical progress; add saved learner history separately |
| Guided instructions | One basic USB installation guide and practical mission strip | Expand into Guided Learning Mode |
| Troubleshooting | Four instructional scenarios: offline, paper jam, driver unavailable and stuck queue | Expand into fault injection with state changes and verification |
| Examination | Five-question knowledge quiz with score and explanations | Keep as knowledge quiz; add timed practical assessment and certificate rules |
| AI Assistant | Gemini API server endpoint, chat UI and selected live workspace context | Improve context, safe tool guidance, model-aware troubleshooting and fallback handling |
| Driver library | Simulated Downloads screen and model-specific installer labels; no real vendor binary library | Build a curated driver information/catalog experience; link only to verified manufacturer pages |
| Network printer lab | UI offers USB/Wi-Fi/Ethernet paths; current Wi-Fi/Ethernet readiness is simplified | Build real simulated network steps, addressing and validation |
| Multi-language | No complete app language system detected | Add English and Kiswahili language dictionaries |
| Teacher dashboard | No teacher/student account, class or assignment management detected | New module; introduce only after persistence and role access are designed |
| Maintenance lab | No dedicated maintenance lesson/workflow detected | New guided maintenance module |

## 2. Version 1 feature scope and acceptance criteria

### A. Guided Learning Mode
- Provide beginner, standard and challenge paths.
- Break each task into a single clear action with an explanation and expected result.
- Give contextual hints and allow retry without resetting unrelated progress.
- Validate steps against simulator state; do not award completion from simply clicking Next.
- Cover USB installation first, then Wi-Fi and Ethernet.

**Done when:** a learner can complete a full printer setup with step validation, feedback and resumable progress.

### B. Printer Fault Simulator
- Add selectable faults: offline, disconnected cable, printer powered off, wrong/incompatible driver, paper jam, empty paper, low/empty toner, paused/stuck queue, wrong IP and Wi-Fi unavailable.
- Fault injection must alter the simulated state and produce a reproducible symptom.
- Provide diagnosis tools and a repair check that verifies the fault was actually resolved.
- Support instructor-selected scenarios later.

**Done when:** at least 10 faults can be injected, diagnosed, fixed and verified without corrupting the base installation state.

### C. Examination & Certificate
- Retain the existing five-question knowledge quiz.
- Add practical tasks scored from validated actions, correctness, retries and time (time should not outweigh correctness).
- Define pass threshold, retake policy and assessment attempt history.
- Generate a certificate only after the configured requirements pass; include learner name, course, score, date and unique verification code.
- Clearly label certificates as PrinterLab-issued training certificates, not vendor accreditation.

**Done when:** a learner can complete a knowledge and practical exam, see a breakdown and generate a verifiable certificate after passing.

### D. Maintenance & Repair Lab
- Lessons for paper loading, jam clearing, toner/ink replacement, cleaning, rollers and print-quality diagnosis.
- Show safe shutdown/unplug instructions before opening service panels.
- Keep model-specific procedures distinct; do not imply all printers share identical parts or maintenance steps.
- Include simulated consumable and maintenance status.

**Done when:** learners can perform and pass at least five guided maintenance scenarios with safety checks.

### E. Advanced AI Assistant
- Continue using the server-side Gemini API; never expose the API key in browser code or repository.
- Send structured lab state, selected model, current step, fault state and recent errors as context.
- Offer hints, explain failed checks and suggest the next safe action.
- Use model-specific information only when supported by curated data; otherwise ask for the exact model or direct learners to the official manufacturer source.
- Add clear quota, network and service-error messages, plus request limits and basic abuse protection.
- AI suggestions must not silently change learner state or grant assessment marks.

**Done when:** AI answers using the current lab context, explains errors accurately and remains available without blocking core simulator tasks.

### F. Student Progress Dashboard
- Track completed lessons, practical attempts, quiz scores, fault scenarios, time spent and certificates.
- Add a learner timeline and progress by topic.
- Persist data across sessions; support export of a learner report.
- Avoid displaying private learner information publicly.

**Done when:** a learner can return later and see accurate saved progress and assessment history.

### G. Driver Library
- Search by manufacturer, model, operating system and connection type.
- Display driver/package name, supported OS, version/date where verified, installation notes and official vendor download link.
- Separate verified official links from unverified community references; do not host copyrighted vendor driver binaries without permission.
- Connect driver selection to the simulator's model compatibility checks.

**Done when:** each supported model has an accurate driver record or an explicit “not yet verified” status, and the download action goes to the official source.

### H. Network Printer Lab
- Simulate Ethernet cable and Wi-Fi setup as separate workflows.
- Teach DHCP vs static IP, subnet, gateway, DNS and printer IP discovery.
- Validate that PC and printer are on compatible networks before Windows discovery.
- Simulate ping/reachability and port/protocol checks with understandable outcomes.
- Model capabilities must control which connection methods appear.

**Done when:** Wi-Fi and Ethernet setup can succeed or fail based on coherent network settings rather than a simple selected flag.

### I. Multi-language
- English and Kiswahili in Version 1.
- Add a language switch that applies consistently to navigation, instructions, errors, exams and AI interface labels.
- Keep printer model names, official driver names and technical standards unchanged where translation would be misleading.
- Save language preference locally.

**Done when:** a learner can switch language without losing workspace or progress.

### J. Teacher Dashboard
- Teacher role can create classes, enrol learners, assign lessons/fault scenarios/exams and view results.
- Learner role can access assigned work and their own results.
- Teacher views must be restricted to their classes.
- Include class progress summaries and exportable reports.
- Authentication and database persistence must be designed before real teacher/student data is collected.

**Done when:** a teacher can assign a practical task and review authenticated learner submissions and results.

## 3. Recommended implementation phases

### Phase 0 — Stabilise and protect current behaviour
1. Establish a known-good baseline and production build.
2. Add regression checks for device add/remove, USB port connection, power, model selection, driver wizard, Windows detection, queue, document print and test page.
3. Correct printer power-off / power-on flow so installing a driver while powered off does not force driver reinstallation; detection should retry after power is restored.
4. Verify USB, Wi-Fi and Ethernet support against each model record.
5. Keep the current workspace and its compact device dock unchanged unless a specific approved UI change is requested.

### Phase 1 — Learning and simulation
1. Guided Learning Mode.
2. Expand fault scenarios and stateful fault injection.
3. Maintenance & Repair Lab.
4. Coherent Wi-Fi/Ethernet Network Printer Lab.

### Phase 2 — Assessment and learner records
1. Practical exam engine and marking rubric.
2. Certificate generation and verification.
3. Persistent Student Progress Dashboard.

### Phase 3 — Knowledge and support
1. Curated Driver Library with verified official links.
2. Advanced context-aware Gemini Assistant.
3. English/Kiswahili coverage across all modules.

### Phase 4 — Classroom delivery
1. Authentication and role permissions.
2. Teacher Dashboard, classes and assignments.
3. Reporting, privacy controls and deployment hardening.

## 4. Technical guardrails

- Keep the current React + Vite + Three.js stack unless a measured requirement justifies a change.
- Avoid a large rewrite of `src/App.jsx`; split new modules into focused components and data files.
- Keep simulator state separate from UI presentation and assessment records.
- Add automated tests for critical state transitions before changing installation logic.
- Store only non-sensitive preferences locally. Use a proper database and access controls for learner/teacher records.
- Keep Gemini credentials server-side in Vercel environment variables.
- Do not claim real hardware, real Windows, real driver installation or actual printing: these remain browser simulations.
- Do not add fake download buttons, fake certificates or fake network success states.
- Deploy in small phases and verify the Vercel build and core flows after each phase.

## 5. Release gate

Version 1 should not be marked final until:
- Existing workspace, 3D printer, Windows setup, driver wizard, printer detection, queue and printing flows pass regression checks.
- Every new feature meets its “Done when” criteria.
- Mobile and desktop layouts are checked.
- English and Kiswahili flows are checked.
- AI works with a valid server-side Gemini key and graceful error handling.
- Teacher/student data access is protected before real accounts are enabled.
- Production deployment is confirmed READY and tested from the production URL.
