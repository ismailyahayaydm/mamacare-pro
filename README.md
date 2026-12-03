# MamaCare Pro

Offline-capable Pregnancy & Maternal Health Tracker built with React 19, TypeScript, Vite, and Tailwind CSS v4.

## Overview

MamaCare Pro helps antenatal clinics, maternity centers, and community health workers record patient visits, track multi-visit blood pressure changes, screen lab results, capture symptoms across four languages (English, Hausa, Yoruba, Igbo), and maintain a local Daily / Total clinic queue with CSV/JSON exports and print-ready referral slips.

## Included Modules

- **Health Tracker (`src/components/TriageTrackerView.tsx`)**: Intake form with automatic LMP gestational age & EDD calculation, maternal age outlier checks (`< 12` or `> 55`), multi-visit vitals & SVG blood pressure trajectory chart, multilingual symptom checklist, conservative lab-stockout handling, and mandatory nurse verification sign-off.
- **Clinic Queue (`src/components/ClinicQueueView.tsx`)**: Local device queue (`localStorage`) with Daily vs Total toggles, risk filtering, full-text search, status tracking, CSV/JSON export, and printable referral slips.
- **Fairness & Quality (`src/components/FairnessAuditView.tsx`)**: Regional zone and language distribution metrics plus stockout/outlier monitoring, automatically excluding `SAMPLE` demonstration entries from real counts.
- **Help Guide (`src/components/HelpGuideView.tsx`)**: Built-in offline clinic reference manual and danger-sign phrase table.

## Requirements

- Node.js 20 or newer (24 LTS recommended)
- npm 10 or newer

## Commands

```bash
# Install dependencies
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Run TypeScript check and Vitest unit tests
npm run lint
npm test

# Build production Progressive Web App bundle (dist/)
npm run build
npm run preview
```

See `DOCUMENTATION.md` for architecture details, customization steps, and hosting setup.
