# MamaCare Pro — Pregnancy & Maternal Health Tracker (React + Tailwind PWA)

**MamaCare Pro** is an offline-first **React 19 + TypeScript + Tailwind CSS v4 Progressive Web App (PWA)** designed for antenatal care clinics, maternity centers, midwives, and Community Health Extension Workers (CHEWs).

## Key Features

- **Offline-First Progressive Web App (PWA)**: Powered by `vite-plugin-pwa` with automatic service worker registration, custom SVG & PNG app icons, maskable launcher badge, iOS install prompt, and offline connectivity notice.
- **Pregnancy Intake & LMP Auto-Calculation**: Entering the Last Menstrual Period (LMP) automatically computes Gestational Age in weeks/days and Expected Delivery Date (EDD).
- **Live Maternal Age Validation**: Flags outlier maternal ages (`<12` or `>55` years) immediately so staff catch digit typos before saving.
- **Multi-Visit Blood Pressure Trajectory**: Compares Prior Visit 1, Prior Visit 2, and Today's BP & weight readings, visualizes systolic/diastolic curves in SVG, and surfaces progressive hypertension spikes early.
- **Transparent Smart Clinical Drivers**: Ranks clinical risk factors (BP trajectory, proteinuria, hemoglobin levels, fundal height vs GA, fetal heart rate, and danger signs) with clean progress bars.
- **4-Language Symptom Capture**: Supports **English, Hausa, Yoruba, and Igbo** quick-tap symptom phrases and local-language keyword extraction.
- **Conservative Safety Mode on Lab Stockouts**: Automatically elevates borderline clinical cues when urinalysis strips or hemoglobin cuvettes are out of stock so missing labs never mask urgent cases.
- **Human-in-the-Loop Verification & Clinic Queue**: Mandatory Nurse/CHEW Staff ID + timestamp attestation before logging to device `localStorage`, complete with **Daily / Total** scope filtering, CSV/JSON export, and printable referral slips.
- **Demonstration Sample Guardrails**: One-click `Load example case (sample data)` button with overwrite confirmation guard, clear `SAMPLE` tags across UI/exports, and exclusion from real Daily/Total audit counts.

## Tech Stack

- **React 19** & **TypeScript**
- **Vite 8** + **vite-plugin-pwa**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Run TypeScript type-checking:

```bash
npm run lint
```

See `DOCUMENTATION.md` for full customization, deployment, and branding instructions.
