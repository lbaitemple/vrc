# VRCL V6.9 — Multi-university email login, Google Sheets, and AI grading

**Upgrading an existing V6.8 deployment? Follow UPGRADE.md first. Keep the existing Sheet and records.**

The public GitHub Pages lab remains static. The authenticated portal runs on Google Apps Script and executes as the instructor owner. Students and teachers verify their rostered email using a single-use code sent via MailApp; a private Google Sheet roster assigns username, role and course. No common university domain is required. No sheet passwords, public grading API, or OpenAI key in client code. The original local practice and manual review continue to work without a login.

## 1. Configure a private gradebook

Create a **new private Google Sheet**, accessible only to its trusted owner/administrators (not students). Copy its ID between `/spreadsheets/d/` and the following slash in its URL. The portal creates three tabs:

- **Users**: the roster administered by you.
- **Submissions**: identity, lab, receipt time, formative checks, Pending/Approved status, AI score, final score, reviewer, date, checkpoint feedback/model. Approved grades appear in this tab and are available to the relevant student through the portal.
- **SubmissionData**: normalized submitted evidence, encoded and split across rows to respect cell-size limits. Encoding is not encryption; protect the whole spreadsheet. Do not alter headers or data rows manually.

## 2. Install the standalone Apps Script

1. Sign in at https://script.google.com/ with the trusted owner account that manages your gradebook. Select **New project**; name it VRCL Classroom Portal. Do not bind it to a student-accessible Sheet.
2. Paste **Code.gs** into the default script file. Create four additional Script files named **Portal**, **Auth**, **Rubrics**, and **Assessment** and paste the corresponding .gs files from this folder. Create an HTML file named **Index** and paste **Index.html**. The Assessment file is generated from existing lab code, including all objective/structural checks. Do not edit the generated code manually.
3. Under Project Settings, enable 'Show appsscript.json manifest file in editor' and replace the manifest with **appsscript.json** (or let Apps Script infer scopes). Save.
4. Under **Project Settings → Script properties**, add:

   | Property | Value |
   |---|---|
   | GRADEBOOK_ID | Private Sheet ID from Step 1 |
   | AUTH_SECRET | Private 64-character hexadecimal random secret (run `openssl rand -hex 32` or see UPGRADE.md for Windows) |
   | OPENAI_API_KEY | Your API project key, optional for manual grading |
   | OPENAI_MODEL | Available model supporting Responses API Structured Outputs, optional for manual grading |

   API billing is separate from ChatGPT; set budget/alerts and appropriate key permissions in your API project. Never hard-code the key or place it in a sheet cell, GitHub repo, or public HTML. Script Properties are accessible to script editors, so keep script edit rights restricted.

5. Temporarily add `function setupUpgrade(){ initializePortal_(); authSecret_(); Logger.log(MailApp.getRemainingDailyQuota()); }` to Code.gs. Run it in the editor as the owner to create the three tabs, verify the secret, and authorize mail. Then **delete it and any setup/debug wrappers before deployment**. Do not expose an initializer RPC.

## 3. Create usernames and roles in the Users tab

Enter one row per email account. Use the exact verified login email, a unique assigned username, role, optional course and Active = TRUE (a Google Sheet checkbox or Boolean TRUE). Example (replace these examples):

| Google Email | Username | Role | Course | Active |
|---|---|---|---|---|
| instructor@example.edu | teacher01 | teacher | ECE 101 | TRUE |
| student1@example.edu | student01 | student | ECE 101 | TRUE |
| student2@example.edu | student02 | student | ECE 101 | TRUE |
| lead@example.edu | leadteacher | teacher | | TRUE |

A teacher with a specified course sees only submissions with that exact course value; a teacher with a blank course sees all courses (use only for trusted administrators). Student course is captured from the roster at submission. Set Active FALSE to revoke portal access. Duplicate email entries are denied. Usernames are display identifiers, not passwords. Login uses a code sent to the email account; the sheet is the role and username registry. The historical column name Google Email is unchanged, but accepts non-Google email addresses. Do not share the sheet with students or set passwords in cells.

## 4. Deploy the login portal

1. Select **Deploy → New deployment → Web app**.
2. Set **Execute as: Me** (your trusted owner account) and Who has access to **Anyone** if permitted by your organization. **Anyone with Google account** can also work for outside users who have Google accounts. V6.9's public login page has no gradebook data; every protected request requires a verified email session. Do not deploy the old V6.8 code with public access. If your organization disallows cross-domain access, use an approved account or institution-approved authentication service. See UPGRADE.md for details.
3. Copy the deployed URL ending in `/exec`. In the extracted VRCL website folder, edit **portal-config.js** and set `PORTAL_URL` to that exact URL (no extra query string). Upload the website files to your GitHub Pages repo. The URL is safe to put in the public repo; it is not a credential. Both Student login and Teacher login open the same email-verification portal; roles are resolved on the server, not selected by the browser. Keep the real Apps Script configuration and gradebook private. The included source files have no API key.
4. For script updates: Deploy → Manage deployments → Edit → New version → Deploy.

## 5. Student workflow

1. Complete one of the six labs and save **Download completed submission**.
2. Open **Student & teacher login** and select Student login. Enter your rostered email address, request a verification code and enter the eight-digit code from your inbox.
3. Upload the completed JSON. Its claimed name and course are replaced by the authenticated roster identity. The server rechecks all five checkpoints, records a Pending submission, and saves its full normalized evidence in the private gradebook. Uploads are limited to 1.5 MB at the browser and bounded server-side. One pending submission per lab per student is allowed; after approval a new submission can be made and retained as a separate record.
4. Open My submissions and grades to view status. Only final approved scores and final feedback are displayed, and only for the authenticated student.

## 6. Teacher workflow

1. Open Teacher login using the rostered teacher email. Select a Pending submission (course-restricted according to roster).
2. Review the original written and attached evidence and the canonical checkpoint rubric. Grade manually using the five equal 20-point criteria, or open **Optional: generate AI suggestions**.
3. The AI packet is generated from normalized evidence and server-recalculated formative checks. Top-level student name, email, course and attachment filename are not included; text and file contents can still contain personal information. Read/redact the JSON and confirm institution authorization before sending. Evidence file excerpts are capped at 12,000 characters; review complete files yourself.
4. Select Suggest grades with AI. The API key stays in server-side properties; the server sends the rubric and redacted packet to OpenAI via Responses API, validates the structured suggestions, and displays scores and feedback. If no model/key is configured or AI fails, manual grading is available.
5. Enter or revise five final scores (0–20 in half-point increments) and feedback. Enter overall feedback, confirm instructor approval, and save. This atomically changes the submission row to Approved with final score, feedback, AI suggestion (if used), reviewer and time. A second approval is rejected; the approved row is read-only in the portal. The student sees the approved result on refresh. No grades are published on GitHub Pages.
6. Local Instructor Review remains available without an account for offline review and export. To use the integrated portal, have the student upload through their authenticated account. AI packet export in the local review is an optional review aid.

## Security, limits and testing

- Email verification and a private roster are mandatory. All protected server functions verify a session and recheck role, ownership/course and status. Code validity is 10 minutes, at most five incorrect attempts, with one-minute resend cooldown, five sends per roster email per hour and 120 sends/hour app-wide plus Google MailApp quota. Sessions expire after four hours and are kept in browser memory. Only public login RPCs are unauthenticated. Never share sheet/script credentials. Email possession is not MFA; use institution-approved authentication/data handling for official grades. See UPGRADE.md for limitations and testing.
- Students may edit their original simulator file. Structural and mathematical checks are not proof of authenticity or a secure exam; verify evidence independently. AI is susceptible to prompt injection and errors; approved final grades require teacher action. Robot hardware validation remains separate.
- AI API calls have an app-wide limit of 30 attempts/hour and may incur charges. Requests use `store:false`, which is not a guarantee of zero retention. Use institutional approved data-handling policies and only necessary evidence. AI keys never reach the browser.
- Google Sheet is a small-class gradebook; quotas, row count and total spreadsheet cell limits apply. Do not use as a formal institutional gradebook without institutional approval, backups, retention and access governance.
- Local tests mock Apps Script, Sheets, and OpenAI; you must verify live deployment, roster permissions, mail delivery, session behavior and a real API call in your own institutional account. No accounts, cloud deployment or sheet have been created automatically.

Official docs: https://developers.google.com/apps-script/guides/properties · https://developers.google.com/apps-script/guides/web · https://developers.google.com/apps-script/reference/mail/mail-app · https://developers.openai.com/api/docs/guides/structured-outputs
