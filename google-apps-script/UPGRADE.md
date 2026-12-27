# Upgrade V6.8 to V6.9 — cross-university email sign-in

**Keep your existing private Google Sheet and Script Properties.** No Users, Submissions or SubmissionData columns change. Your existing gradebook is not deleted, reset or shared. V6.9 no longer uses WORKSPACE_DOMAIN or the Google visitor session; it independently verifies each rostered email using an emailed code.

## A. Update your existing Apps Script project

1. Make a backup of your spreadsheet and Apps Script project.
2. Replace the existing **Code.gs**, **Portal.gs** and **Index.html** contents with the V6.9 files. Create a new Script file named **Auth** and paste **Auth.gs** into it. Leave existing **Assessment.gs** and **Rubrics.gs** unchanged.
3. In Project Settings, enable **Show appsscript.json manifest file in editor** and replace the manifest with the supplied **appsscript.json**. It adds the mail-sending permission and no longer needs visitor email scope. Save the project.
4. Under Project Settings → Script properties, keep your existing GRADEBOOK_ID and optional OPENAI_API_KEY / OPENAI_MODEL. Delete WORKSPACE_DOMAIN or leave it unused.
5. **Add AUTH_SECRET**, a new private 64-character hexadecimal random secret. On macOS Terminal run:

       openssl rand -hex 32

   Or run `python3 -c "import secrets; print(secrets.token_hex(32))"` in a terminal with Python. On Windows PowerShell use:

       $b = New-Object byte[] 32
       $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
       $rng.GetBytes($b)
       ($b | ForEach-Object { $_.ToString('x2') }) -join ''
       $rng.Dispose()

   Paste the output into the AUTH_SECRET Script Property; never paste it into source code, the Sheet, GitHub, or a chat message. It is separate from your OpenAI key. Rotating the secret invalidates existing sessions and codes.

6. To authorize MailApp and verify setup, temporarily add this to Code.gs and run **setupUpgrade** in the editor as the owner:

       function setupUpgrade() {
         initializePortal_();
         authSecret_();
         Logger.log("Remaining email recipients today: " +
           MailApp.getRemainingDailyQuota());
       }

   Authorize requested Sheets, external request and mail permissions if prompted. This does not send an email or delete any records. If the gradebook already has its three tabs, initialization only verifies headers.
7. **Delete setupUpgrade and any old setup/testLogin/debug wrappers before deploying.** These temporary functions must not be exposed to public web clients. All V6.9 protected RPCs require a valid verified session; only the login and logout operations are public by design.

## B. Use your existing Users roster

Keep the exact headers (including the historical name Google Email, which now accepts any supported email address):

| Google Email | Username | Role | Course | Active |
|---|---|---|---|---|
| teacher@example.org | teacher01 | teacher | | TRUE |
| student@example.edu | student01 | student | ECE 101 | TRUE |
| student2@gmail.com | student02 | student | ECE 101 | TRUE |

Replace examples with actual inboxes. Set Active TRUE, no duplicate email records. A teacher with a blank Course can see all courses; other teachers see only exact matching courses. Students see only their own approved grades. Turning Active to FALSE revokes access on future server requests. No passwords or verification codes are stored in Google Sheets.

## C. Redeploy for cross-domain access

**Do not make the older V6.8 code publicly accessible.** First install all changed files from V6.9, configure the secret, delete temporary setup/debug functions, and authorize the mail service.

1. Deploy → Manage deployments → select your existing web app → Edit (pencil).
2. Select **New version**.
3. **Execute as: Me.** Set Who has access to **Anyone** (including visitors without a Google account), if available and allowed by your organization. If only **Anyone with Google account** is available, that option also works for external visitors with a Google account; they still must verify their rostered email. A domain-only setting prevents external users reaching the V6.9 login page. Do not bypass your organization's restrictions; if cross-domain deployment is blocked, use an institution-approved owner/account or managed authentication service.
4. Click Deploy, authorize changes if prompted. Copy the resulting /exec URL. Editing your current deployment normally retains its URL, so your existing GitHub Pages configuration may not need to change. Test the URL directly first.
5. If you created a new deployment instead, update your existing portal-config.js on GitHub Pages with the new URL. If installing the full V6.9 website, **retain your configured PORTAL_URL** when replacing website files.

## D. Test live with actual teacher and student inboxes

- Open /exec; you should see the login form instead of Access denied.
- Enter the teacher's roster email and select Email me a verification code. An eight-digit code is sent via MailApp from the script owner's account. Enter it within 10 minutes. Teacher dashboard opens based on roster role.
- Sign out; try a student email from a different domain. Verify the student's code; Student submission portal opens. Submit a completed experiment and confirm the teacher sees it in the relevant course. Grade it manually first, then (if configured and permitted) try AI grading. Confirm the student sees only their own approved results.
- Try an unregistered/disabled email. No code should be sent. The generic response does not confirm whether an email is registered. If a code does not arrive, verify the exact roster address, Active flag, spam folder, deployment version, mail authorization, and remaining MailApp quota. Wait at least 60 seconds before requesting another code and use the latest code.

## E. Security and limits

- V6.9 uses email possession as authentication, not Google OAuth or a password, so even non-Google email addresses may be used. This is a small-class, institution-approved pilot, not high-assurance MFA or a production SIS. Protect teacher inboxes and the script owner, keep both the sheet and Script Properties private, and follow institutional student-record policies. For production or sensitive official grades, use institution-managed SSO/MFA.
- A code expires after 10 minutes, can be used once, and allows five incorrect attempts. Requests are limited to one per minute and five per hour per roster address, and 120 sends/hour across the project, subject to lower applicable Google quotas. These limits may delay workshops; email delivery is not guaranteed. The public mail request can be abused to consume limits or interfere with a login; monitor your deployment, restrict eligible roster, and disable access if abused. If MailApp quotas are depleted no code is sent. No raw codes or session tokens are stored in the sheet or server properties; server stores keyed hashes and expiry metadata.
- Sessions last four hours, are stored only in browser memory (refreshing the page requires a new code), and signing out invalidates the session. A new login replaces the old session for that account. Every protected server operation validates the session and rereads the roster.
- Existing AI grading, rubrics and instructor approval are unchanged. The API key remains server-side. Redact evidence before sending externally; never send restricted student records.
- Tests simulate MailApp, Sheets and OpenAI. Verify real delivery, account permissions and cross-domain access in your own deployment. No Google project has been changed automatically.
- Docs: https://developers.google.com/apps-script/reference/mail/mail-app and https://developers.google.com/apps-script/guides/web
