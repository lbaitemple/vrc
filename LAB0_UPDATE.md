# V6.10 Lab 0 update
The former Lab 6 SCARA foundation is now Lab 0 (Foundation, 60–90 minutes). It is listed before Labs 1–5. The SCARA ID, submission format, rubric, checkpoint data and existing grades remain unchanged.

## Existing GitHub Pages deployment
Extract the website patch and replace the six root website files in your repository. Keep your existing portal-config.js — it contains your working Apps Script deployment URL. Hard-refresh experiments.html after GitHub Pages publishes the update.

## Optional Apps Script metadata sync
The patch includes google-apps-script/Assessment.gs and google-apps-script/Rubrics.gs. The existing V6.9 grader still supports all old/new Lab 0 submissions; no immediate server update is needed. To align the backend's lab number with the UI, replace those two script files in your existing Apps Script project, save and deploy a new version of the existing web app. Do not recreate the Google Sheet, change Script Properties or replace Auth.gs/Index.html. Your Return to Lab Home link continues working.

## Full installation
The full V6.10 package includes the same change plus all earlier features, including the email login and Return to Lab Home link. If replacing an existing website with the full package, preserve your configured portal-config.js.
