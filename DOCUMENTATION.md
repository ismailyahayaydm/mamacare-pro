# MamaCare Pro — Template Documentation

Thank you for choosing **MamaCare Pro - Pregnancy & Maternal Health Tracker**. This guide explains the project structure, configuration, PWA setup, and how to customize branding or clinical catalogs.

---

## 1. Folder Structure

```text
mamacare-pro/
├── index.html                        # App entry HTML + PWA / Apple touch meta tags
├── metadata.json                     # App manifest descriptor
├── package.json                      # Dependencies & Vite scripts
├── tsconfig.json                     # TypeScript config (includes vite-plugin-pwa/client)
├── vite.config.ts                    # Vite + Tailwind v4 + VitePWA manifest & Workbox config
├── public/
│   ├── icon.svg                      # Vector logo mark
│   ├── apple-touch-icon.png          # 180x180 iOS home screen icon
│   ├── pwa-192x192.png               # 192x192 Android/Chrome PWA icon
│   ├── pwa-512x512.png               # 512x512 splash PWA icon
│   ├── pwa-maskable-512x512.png      # 512x512 safe-zone maskable icon
│   └── branding/
│       ├── mamacare-pro-profile-photo.png
│       └── mamacare-pro-cover-photo.png
└── src/
    ├── main.tsx                      # Registers PWA SW (`registerSW`) & mounts React root
    ├── App.tsx                       # Root state, Daily/Total scope, modals, storage sync
    ├── index.css                     # Tailwind CSS v4 import & print/typography helpers
    ├── assets/images/                # Branded clinical illustrations & photography
    ├── types/maternal.ts             # Full TypeScript interfaces
    ├── data/clinicalCatalog.ts       # Language packs, presets, FMOH pathways, sample case
    ├── utils/riskEngine.ts           # LMP calculator, age validator, risk stratification engine
    ├── utils/storageAndExport.ts     # LocalStorage persistence + CSV/JSON exporters
    ├── hooks/
    │   ├── usePWAInstall.ts          # Browser install prompt & iOS standalone detection
    │   └── useOnlineStatus.ts        # Live online/offline listener
    └── components/
        ├── Header.tsx                # Responsive desktop tabs + mobile bottom bar
        ├── TriageTrackerView.tsx     # Main 6-step antenatal assessment workspace
        ├── ClinicQueueView.tsx       # Daily/Total searchable queue + export actions
        ├── FairnessAuditView.tsx     # Regional & linguistic parity governance dashboard
        ├── HelpGuideView.tsx         # Offline reference manual & phrase guide
        ├── BpTrajectoryChart.tsx     # SVG 3-visit SBP/DBP trajectory chart
        ├── ReferralSlipModal.tsx     # Print-ready referral slip (`window.print`)
        ├── SampleConfirmModal.tsx    # Form overwrite confirmation modal
        ├── DemoVideoModal.tsx        # Video walkthrough player modal
        ├── PWAInstallButton.tsx      # Conditional PWA install button
        ├── OfflineIndicator.tsx      # Offline status banner
        └── RiskBadge.tsx             # High / Moderate / Low tier badge
```

---

## 2. Installation & Local Development

Requires **Node.js 20+**.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (`http://localhost:3000`):
   ```bash
   npm run dev
   ```
3. Build production PWA bundle into `dist/`:
   ```bash
   npm run build
   ```
4. Preview production bundle locally (including generated Service Worker):
   ```bash
   npm run preview
   ```

---

## 3. Customizing Branding & Colors

- **Colors**: Primary deep botanical teal (`#062522`, `#0B3B36`, `#0E4842`), champagne gold (`#DFB35C`, `#EFD08C`), and warm rose (`#C24162`, `#DB6482`) variables are defined in `src/index.css` and component utility classes.
- **App Name & PWA Manifest**: Update `manifest` inside `vite.config.ts` and `<title>` / meta tags in `index.html`.
- **Icons**: Replace files in `public/` (`icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`).
- **Languages & Clinic Presets**: Edit `LANGUAGE_PACK`, `NLP_KEYWORDS`, `SYMPTOM_ITEMS`, `PHC_PRESETS`, and `GEOPOLITICAL_ZONES` in `src/data/clinicalCatalog.ts`.

---

## 4. Deployment

The production output in `dist/` is a static single-page React PWA and can be hosted on any static provider (Netlify, Vercel, Cloudflare Pages, Firebase Hosting, Nginx, or Apache) over HTTPS so Service Worker offline caching and PWA installation activate automatically.
