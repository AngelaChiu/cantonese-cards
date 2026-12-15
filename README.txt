CANTONESE CARDS — VERSION 2

WHAT'S INCLUDED
- Add, edit and delete your own vocabulary.
- Traditional Chinese characters, Jyutping and English.
- English appears on the front; flip to see Traditional Chinese, Jyutping and the Listen button.
- Previous/next, shuffle and category filtering.
- Mark words as learned.
- Built-in browser/iPhone speech synthesis, using a Cantonese / Hong Kong voice only (no Mandarin fallback).
- Local storage and JSON export/import backup.
- Installable Progressive Web App with offline app-shell caching.

IMPORTANT AUDIO NOTE
The app asks iOS for a zh-HK voice. Actual voice availability and quality depend on the voices installed on the iPhone and Safari/iOS support. If a Cantonese voice is unavailable, the app will tell you rather than play Mandarin by mistake. On iPhone, check Settings > Accessibility > Spoken Content > Voices and download a Cantonese (Hong Kong) voice if offered. Voice availability and menu wording can vary by iOS version. Close and reopen the app after downloading it. The app waits briefly for iOS voices to load and refreshes its voice list when iOS announces changes.

HOW TO PUT IT ON YOUR IPHONE
This folder must be hosted over HTTPS for service-worker/offline support and Add to Home Screen installation. It cannot be installed by opening index.html directly from the Files app.

Simple hosting route:
1. Create a free account at GitHub (if you don't already have one).
2. Create a new public repository, for example "cantonese-cards".
3. Upload all files in this folder to the repository root.
4. In the repository, open Settings > Pages.
5. Under Build and deployment, choose "Deploy from a branch", select "main" and "/ (root)", then Save.
6. Wait for GitHub Pages to publish. Open the published HTTPS URL in Safari on your iPhone.
7. In Safari, tap Share > Add to Home Screen > Add.

YOUR WORDS
Vocabulary is saved in local browser storage on that device. Use Settings > Export vocabulary periodically. Import the JSON backup on another device/browser. Clearing Safari website data may erase the local library if it has not been exported.

CUSTOMIZATION
The app is a static PWA. You can edit index.html, styles.css and app.js without Xcode. No backend or account is required for this first version.
