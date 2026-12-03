# Documentation — MamaCare Pro

## 1. Project Structure

```text
mamacare-pro/
├── .env.example
├── index.html
├── LICENSE
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
├── public/
│   ├── apple-touch-icon.png
│   ├── icon.svg
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── pwa-maskable-512x512.png
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── assets/images/
    │   ├── app-icon.jpg
    │   ├── bp-monitor.jpg
    │   ├── clinic-lounge.jpg
    │   ├── lab-diagnostics.jpg
    │   ├── midwife-care.jpg
    │   └── pregnancy-anatomy.jpg
    ├── components/
    │   ├── BpTrajectoryChart.tsx
    │   ├── ClinicQueueView.tsx
    │   ├── DemoVideoModal.tsx
    │   ├── FairnessAuditView.tsx
    │   ├── Header.tsx
    │   ├── HelpGuideView.tsx
    │   ├── OfflineIndicator.tsx
    │   ├── PWAInstallButton.tsx
    │   ├── ReferralSlipModal.tsx
    │   ├── RiskBadge.tsx
    │   ├── SampleConfirmModal.tsx
    │   └── TriageTrackerView.tsx
    ├── data/
    │   └── clinicalCatalog.ts
    ├── hooks/
    │   ├── useOnlineStatus.ts
    │   └── usePWAInstall.ts
    ├── types/
    │   └── maternal.ts
    └── utils/
        ├── riskEngine.ts
        ├── riskEngine.test.ts
        └── storageAndExport.ts
```

## 2. Local Setup & Verification

1. Extract the ZIP folder and run `npm install`.
2. Start local dev preview on port 3000 with `npm run dev`.
3. Verify TypeScript types and automated clinical logic tests:
   ```bash
   npm run lint
   npm test
   ```
4. Build production assets into `dist/`:
   ```bash
   npm run build
   ```

## 3. Customization

- **Clinical Thresholds & Logic**: Edit `src/utils/riskEngine.ts` and corresponding unit tests in `src/utils/riskEngine.test.ts`.
- **Languages, Symptoms & Presets**: Update `LANGUAGE_PACK`, `NLP_KEYWORDS`, `SYMPTOM_ITEMS`, `PHC_PRESETS`, `EXAMPLE_CASE`, and `GEOPOLITICAL_ZONES` in `src/data/clinicalCatalog.ts`.
- **Theme Colors & Typography**: Customize CSS variables in `src/index.css` and component styling classes.
- **PWA Identity & Icons**: Edit `manifest` fields in `vite.config.ts`, update page metadata in `index.html`, and replace PNG/SVG icons in `public/`.
- **Optional Walkthrough Video**: Copy `.env.example` to `.env` and set `VITE_WALKTHROUGH_VIDEO_URL` to a hosted MP4 URL if you want a video player inside the Workflow Tour dialog instead of the built-in image tour.

## 4. Deployment

Serve the `dist/` folder from any HTTPS static host (Netlify, Vercel, Cloudflare Pages, Nginx, or Apache). HTTPS enables the generated Service Worker (`dist/sw.js`) and Web App Manifest (`dist/manifest.webmanifest`) so users can install the app to Android, iOS, or desktop devices for offline clinic use.
