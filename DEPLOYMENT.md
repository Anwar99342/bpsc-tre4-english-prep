# Zero-Cost GitHub Pages Deployment Guide — BPSC TRE-4 English Prep

This application is a 100% static client-side bundle (`dist/`) using relative asset paths (`base: './'`) and hash routing (`#/route`). It requires **zero paid APIs, zero database servers, zero paid domains, and ₹0 hosting**.

---

## Pre-Deployment Repository & Technical Settings

| Setting | Exact Value |
| :--- | :--- |
| **Target Repository Name** | `bpsc-tre4-english-prep` |
| **Default Branch** | `main` |
| **Workflow File** | `.github/workflows/deploy.yml` (Build & Deploy to GitHub Pages) |
| **Vite Base Path** | `'./'` (`vite.config.ts`) — works automatically under `/bpsc-tre4-english-prep/` |
| **Navigation & Refresh Strategy** | Hash routes (`#/home`, `#/class-6-8`, `#/test-series`, etc.) + `public/404.html` subpath redirect + `public/.nojekyll` |
| **PWA Manifest Scope & Start URL** | `id: "./"`, `start_url: "./"`, `scope: "./"` (`manifest.webmanifest`) |
| **Service Worker Path & Scope** | `./sw.js`, `{ scope: './' }` (precaches `./index.html`, `./manifest.webmanifest`, icons, and all `./assets/*` chunks) |
| **Expected Published HTTPS URL** | `https://<your-github-username>.github.io/bpsc-tre4-english-prep/` |

---

## Step-by-Step Deployment Instructions

### Step 1: Create or Select the GitHub Repository (`bpsc-tre4-english-prep`)
1. Sign in to GitHub (`https://github.com`).
2. Click **`+` → `New repository`** (or select your existing **`bpsc-tre4-english-prep`** repository — do **not** push to an unrelated repository).
3. Enter **Repository name:** `bpsc-tre4-english-prep`.
4. Choose **Public** (GitHub Pages is free for Public repositories).
5. Leave *"Add a README"*, *".gitignore"*, and *"license"* unchecked so the local project pushes cleanly as the initial commit. Click **Create repository**.

### Step 2: Initialize Git and Push the Complete Project
Run these commands inside `c:\Users\SAMSUNG\Downloads\bpsc-tre4-english-prep` in PowerShell:

```powershell
cd c:\Users\SAMSUNG\Downloads\bpsc-tre4-english-prep

# Initialize repository if not already initialized
git init
git branch -M main

# Configure Git author identity (if not already configured globally)
git config user.name "Your Name"
git config user.email "your-email@example.com"

# Stage all project source files (node_modules and dist stay ignored via .gitignore)
git add .
git commit -m "Prepare BPSC TRE-4 English Prep for zero-cost GitHub Pages deployment"

# Connect to your exact bpsc-tre4-english-prep repository and push
git remote add origin https://github.com/<your-github-username>/bpsc-tre4-english-prep.git
git push -u origin main
```

### Step 3: Enable GitHub Pages Using GitHub Actions
1. Open your repository on GitHub: `https://github.com/<your-github-username>/bpsc-tre4-english-prep`.
2. Go to **Settings** → left sidebar **Pages**.
3. Under **Build and deployment → Source**, select **`GitHub Actions`** (do **not** select "Deploy from a branch").

### Step 4: Check Deployment Status
1. Click the **Actions** tab in your repository.
2. Open the latest run of **Deploy BPSC TRE-4 English Prep to GitHub Pages**.
3. Verify the **`build`** job (`npm ci` → `npm test` → `npm run lint` → `npm run build` → `upload-pages-artifact`) and **`deploy`** job (`deploy-pages`) both finish with green checkmarks.
4. Note the live HTTPS URL displayed inside the **`deploy`** job summary:
   `https://<your-github-username>.github.io/bpsc-tre4-english-prep/`

### Step 5: Open the Final HTTPS Website on Android Chrome
1. Open **Google Chrome** on your Android phone.
2. Visit `https://<your-github-username>.github.io/bpsc-tre4-english-prep/`.
3. Verify the Home Dashboard loads over HTTPS, navigate to **Class 6–8 Prep**, **Class 9–10 Prep**, **Test Series**, and **Pending Class PYQs**, refresh on a route (e.g. `/#/test-series`), and wait 2–3 seconds for **Cached Offline** to activate.

### Step 6: Install on Android via Add to Home Screen & Test Offline
1. In Chrome on Android, tap the **⋮ (three dots)** menu → **Add to Home screen** → choose **Install** (or tap the **Install App** button in the top bar if shown).
2. Confirm **Install**. Launch **`TRE-4 English`** from your Android home screen.
3. Turn on **Airplane Mode** to verify the app opens, reloads routes, opens a practice test, saves answers, and submits to Results cleanly offline.
