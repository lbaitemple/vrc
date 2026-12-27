# VRCL V6.8 — Student and teacher login, Google Sheets, and AI grading

The public GitHub Pages lab remains static. The authenticated portal runs on Google Apps Script and executes as the instructor owner. Students/teachers use the same Google Workspace domain, while a private Google Sheet roster assigns username and role. No sheet passwords, public grading API, or OpenAI key in client code. The original local practice and manual review continue to work without a login.

## 1. Configure a private gradebook

Create a **new private Google Sheet**, accessible only to its trusted owner/administrators (not students). Copy its ID between `/spreadsheets/d/` and the following slash in its URL. The portal creates three tabs:

- **Users**: the roster administered by you.
- **Submissions**: identity, lab, receipt time, formative checks, Pending/Approved status, AI score, final score, reviewer, date, checkpoint feedback/model. Approved grades appear in this tab and are available to the relevant student through the portal.
- **SubmissionData**: normalized submitted evidence, encoded and split across rows to respect cell-size limits. Encoding is not encryption; protect the whole spreadsheet. Do not alter headers or data rows manually.

## 2. Install the standalone Apps Script

1. Sign in at https://script.google.com/ with an account belonging to the same Workspace domain as your students and teachers. Select **New project**; name it VRCL Classroom Portal. Do not bind it to a student-accessible Sheet.
2. Paste **Code.gs** into the default script file. Create three additional Script files named **Portal**, **Rubrics**, and **Assessment** and paste the corresponding .gs files from this folder. Create an HTML file named **Index** and paste **Index.html**. The Assessment file is generated from existing lab code, including all objective/structural checks. Do not edit the generated code manually.
3. Under Project Settings, enable 'Show appsscript.json manifest file in editor' and replace the manifest with **appsscript.json** (or let Apps Script infer scopes). Save.
4. Under **Project Settings → Script properties**, add:

   | Property | Value |
   |---|---|
   | GRADEBOOK_ID | Private Sheet ID from Step 1 |
   | WORKSPACE_DOMAIN | Exact Google Workspace domain, without @ (e.g. temple.edu if your accounts are actually on that Workspace domain) |
   | OPENAI_API_KEY | Your API project key, optional for manual grading |
   | OPENAI_MODEL | Available model supporting Responses API Structured Outputs, optional for manual grading |

   API billing is separate from ChatGPT; set budget/alerts and appropriate key permissions in your API project. Never hard-code the key or place it in a sheet cell, GitHub repo, or public HTML. Script Properties are accessible to script editors, so keep script edit rights restricted.

5. Select the function **initializePortal_** in the Apps Script editor and Run, authorize requested scopes as the owner. If the editor does not list private-suffix functions, add a temporary function `function initializeOnce(){ initializePortal_(); }`, run it in the editor, then **delete it before deployment**. It creates the three tabs. Do not expose an initializer RPC.

## 3. Create usernames and roles in the Users tab

Enter one row per Google account. Use the exact verified login email, a unique assigned username, role, optional course and Active = TRUE (a Google Sheet checkbox or Boolean TRUE). Example (replace these examples):

| Google Email | Username | Role | Course | Active |
|---|---|---|---|---|
| instructor@example.edu | teacher01 | teacher | ECE 101 | TRUE |
| student1@example.edu | student01 | student | ECE 101 | TRUE |
| student2@example.edu | student02 | student | ECE 101 | TRUE |
| lead@example.edu | leadteacher | teacher | | TRUE |

A teacher with a specified course sees only submissions with that exact course value; a teacher with a blank course sees all courses (use only for trusted administrators). Student course is captured from the roster at submission. Set Active FALSE to revoke portal access. Duplicate email entries are denied. Usernames are display identifiers, not passwords. Login is the Google account; the sheet is the role and username registry. Do not share the sheet with students or set passwords in cells.

## 4. Deploy the login portal

1. Select **Deploy → New deployment → Web app**.
2. Set **Execute as: Me** (your trusted Workspace owner). Set access to **users within your Workspace domain** (your organization), NOT Anyone or Anyone with a Google account. This allows server-side Sheet access without sharing the gradebook. Google must provide the active visitor email; the app rejects blank emails, other domains, non-rostered/disabled users and wrong-role calls. Google generally makes email available within the same Workspace domain, but administrator settings can differ. Test using an actual teacher and an actual student in the same domain. If email is unavailable or domain deployment is not offered, STOP; use a separately authenticated backend rather than relaxing security. See https://developers.google.com/apps-script/reference/base/session.
3. Copy the deployed URL ending in `/exec`. In the extracted VRCL website folder, edit **portal-config.js** and set `PORTAL_URL` to that exact URL (no extra query string). Upload the website files to your GitHub Pages repo. The URL is safe to put in the public repo; it is not a credential. Both Student login and Teacher login open the same Google-authenticated portal; roles are resolved on the server, not selected by the browser. Keep the real Apps Script configuration and gradebook private. The included source files have no API key.
4. For script updates: Deploy → Manage deployments → Edit → New version → Deploy.

## 5. Student workflow

1. Complete one of the six labs and save **Download completed submission**.
2. Open **Student & teacher login** and select Student login. Sign in with the rostered Workspace account.
3. Upload the completed JSON. Its claimed name and course are replaced by the authenticated roster identity. The server rechecks all five checkpoints, records a Pending submission, and saves its full normalized evidence in the private gradebook. Uploads are limited to 1.5 MB at the browser and bounded server-side. One pending submission per lab per student is allowed; after approval a new submission can be made and retained as a separate record.
4. Open My submissions and grades to view status. Only final approved scores and final feedback are displayed, and only for the authenticated student.

## 6. Teacher workflow

1. Open Teacher login using the rostered teacher Google account. Select a Pending submission (course-restricted according to roster).
2. Review the original written and attached evidence and the canonical checkpoint rubric. Grade manually using the five equal 20-point criteria, or open **Optional: generate AI suggestions**.
3. The AI packet is generated from normalized evidence and server-recalculated formative checks. Top-level student name, email, course and attachment filename are not included; text and file contents can still contain personal information. Read/redact the JSON and confirm institution authorization before sending. Evidence file excerpts are capped at 12,000 characters; review complete files yourself.
4. Select Suggest grades with AI. The API key stays in server-side properties; the server sends the rubric and redacted packet to OpenAI via Responses API, validates the structured suggestions, and displays scores and feedback. If no model/key is configured or AI fails, manual grading is available.
5. Enter or revise five final scores (0–20 in half-point increments) and feedback. Enter overall feedback, confirm instructor approval, and save. This atomically changes the submission row to Approved with final score, feedback, AI suggestion (if used), reviewer and time. A second approval is rejected; the approved row is read-only in the portal. The student sees the approved result on refresh. No grades are published on GitHub Pages.
6. Local Instructor Review remains available without an account for offline review and export. To use the integrated portal, have the student upload through their authenticated account. AI packet export in the local review is an optional review aid.

## Security, limits and testing

- Google Workspace sign-in and a private roster are mandatory. All callable server functions reauthenticate and enforce role, ownership/course and status. Do not broaden deployment access or share sheet/script credentials.
- Students may edit their original simulator file. Structural and mathematical checks are not proof of authenticity or a secure exam; verify evidence independently. AI is susceptible to prompt injection and errors; approved final grades require teacher action. Robot hardware validation remains separate.
- AI API calls have an app-wide limit of 30 attempts/hour and may incur charges. Requests use `store:false`, which is not a guarantee of zero retention. Use institutional approved data-handling policies and only necessary evidence. AI keys never reach the browser.
- Google Sheet is a small-class gradebook; quotas, row count and total spreadsheet cell limits apply. Do not use as a formal institutional gradebook without institutional approval, backups, retention and access governance.
- Local tests mock Apps Script, Sheets, and OpenAI; you must verify live deployment, roster permissions, identity availability and a real API call in your own institutional account. No accounts, cloud deployment or sheet have been created automatically.

Official docs: https://developers.google.com/apps-script/guides/properties · https://developers.google.com/apps-script/guides/web · https://developers.google.com/apps-script/reference/base/session · https://developers.openai.com/api/docs/guides/structured-outputs
