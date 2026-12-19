# MediRecord

ABDM-ready EMR/EHR Progressive Web App for Indian clinics and hospitals. Built with React, Vite, Tailwind CSS, and `vite-plugin-pwa` for offline-capable Android installation.

## Features

- **OPD Dashboard**: Live queue counts, synced record summary, pending claims, revenue total, and interactive hourly OPD flow chart.
- **Patient Charts**: Register patients with auto-generated ABHA IDs, edit vitals, ICD-10 diagnoses, allergies, DPDP consent status, and clinical notes.
- **Smart e-Prescribing**: Indian clinic formulary with drug interaction and allergy checks, generic substitute notes, and printable prescriptions.
- **Token Queue**: Waiting room queue progression, visit types (OPD, Follow-up, Teleconsult), and reminder logging.
- **GST Billing**: GST tax invoices with CGST/SGST breakdown, payment modes including NHCX TPA claims, and printable receipts.
- **Offline & Android Install**: Service worker caching, localStorage persistence, JSON backup export, and home-screen install support.

## Local Development

```bash
npm install
npm run dev
```

## Build & Type-Check

```bash
npm run lint
npm run build
```

## Deploy to GitHub Pages

This repository includes an automated GitHub Actions workflow (`.github/workflows/deploy.yml`) that computes the right base path for both user sites (`<user>.github.io`) and project sites (`<user>.github.io/<repo>/`), creates `.nojekyll` and `404.html`, and deploys `dist/`.

1. Push this project to the `main` branch on GitHub.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Wait for the **Deploy MediRecord to GitHub Pages** workflow to finish — your live URL will appear in the Pages settings and workflow summary.
