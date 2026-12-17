# Android Installation & Offline Access Guide

**BPSC TRE-4 English Prep** includes a Web App Manifest (`manifest.webmanifest`) and a Service Worker (`sw.js`) so students can install it on Android like an app over HTTPS.

## How to Install on Android (Chrome / Edge)

1. Open the deployed HTTPS URL of **BPSC TRE-4 English Prep** in Google Chrome on Android.
2. Wait 2–3 seconds on first load until the top bar displays the **Cached Offline** badge (or tap **Install App** in the top bar if prompted).
3. Alternatively, tap Chrome's **⋮ (Three Dots)** menu → **Add to Home screen** → **Install** (not just a shortcut).
4. Confirm **Install**. An app icon labeled **TRE-4 English** appears on your home screen and launches full-screen without browser tabs.

## Offline Behavior & Local Data Safety

- **What works offline:** Once cached (indicated by **Cached Offline** in the top bar), the app shell and shipped JSON question banks run completely offline, and test attempts save into IndexedDB.
- **Important warning:** Clearing browser site data or uninstalling Chrome storage erases local bookmarks, mistakes, test history, and local Admin edits. Use **Admin & Backups → Export Full Student Backup** periodically to save a JSON backup file in your device Downloads folder.
