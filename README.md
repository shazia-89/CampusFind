# CampusFind — Reconnecting Campus Life

A responsive **React Native + Expo** campus lost-and-found classroom application. CampusFind addresses the problem of scattered lost-property posts, unclear ownership, and missed handovers by putting reporting, search, matching, claims and recovery tracking in one place.

This upgraded edition preserves the uploaded CampusFind project's navigation, data architecture, onboarding, email contact flow, verification questions, status timeline and tests, and adds a substantially redesigned dashboard and marketplace, an offline local recovery workflow, an activity inbox and local demo accounts. The bundled photos are generated illustrative assets for fictional reports, not evidence of real lost belongings.

## Quick start (Windows)

**Fastest method — no npm installation required for the prebuilt browser demo**

1. Extract the entire ZIP into a folder. Do not run files directly inside the ZIP viewer.
2. Ensure Node.js is installed. Node 22.13+ (22 LTS) or Node 24.3+ (24 LTS) is recommended.
3. Double-click **START.bat**.
4. Your browser opens at **http://localhost:4173**. If it does not, visit that address manually. Leave the terminal open.

The compiled web demo is generated from the React Native source in this same ZIP. It runs offline after extraction and requires only Node.js. No cloud account, external API key, database setup or subscription is needed. Alternatively, from PowerShell:

```powershell
node scripts/serve-demo.mjs
```

**Source/development version** (internet required for first installation):

```powershell
npm ci
npm run web
```

Or use START-DEV.bat. To rebuild the fast demo after changing the source: `npm run export:demo`. The fast demo and Expo dev server use different browser origins, so their local databases are separate.

**Android or iPhone**: run START-MOBILE.bat, or `npm ci` then `npm start`. Install a compatible Expo Go client (SDK 58) and scan the QR code. Keep phone and PC on the same Wi-Fi; Windows Firewall may need to permit Node for private networks. On Windows you cannot launch an iOS simulator locally. The included demo is a web build, not an APK. If Expo Go does not support SDK 58 on the phone, use a compatible development build instead.

## Demo accounts (fictional, no password needed for these quick buttons)

| Quick button | Local identity | Role |
|---|---|---|
| Demo student | student.demo@almau.edu.kz | Claimant |
| Demo finder | finder.demo@almau.edu.kz | Finder/report owner |
| Demo moderator | moderator.demo@almau.edu.kz | Local moderation |

The regular Create account / Sign in form accepts a fictional university email and an 8–72 character **demo-only** password. It verifies a salted digest from the local account record. This does not verify university ownership or protect data from someone with local-storage access. Do not enter a real password or real sensitive details.

## Five-minute demonstration

1. Skip onboarding or complete the slides; choose Demo student.
2. Show Home: real counts from 20 fictional reports, recovery percentage, recent activity, categories and possible matches.
3. Open Explore items. Search AirPods or choose Electronics/Library. Save it with the heart; view Saved items.
4. Open **Black AirPods case**. The finder's verification question asks what sticker is on the case. Enter a fictional identifying answer (e.g. "Small cat sticker inside the lid"), submit an ownership claim. It appears Pending in Activity.
5. Open Profile & settings → Sign out → Demo finder. Open Activity inbox → Claims → Approve, then Confirm return.
6. Show returned status and increased dashboard metric. Switch to Demo student again to show the returned claim and notification. This switching happens on the same browser/device; separate devices do not share the local recovery data.
7. Open New report and complete the three steps. Publish and find the new report in My reports/Browse. Show dark mode in Profile.
8. Optionally send a message from another open report, switch to its demo owner, and inspect the conversation. Flag an inappropriate report then sign in as Demo moderator and review/remove it.
9. Show the terminal tests and the project structure. Explain local demo limits honestly.

## Main features

- Original branded dashboard, image cards, desktop sidebar/header and mobile bottom navigation; system/light/dark themes.
- 20 fictional demo reports (with generated photos), debounced search, type/category/location/date filters, A–Z/date sorting, grid/list view.
- Three-step form with validation, optional brand/color/time, camera/gallery, verification question and contact preference.
- Own report editing/deletion, status timeline, resolved/reopen actions, favorites scoped by local account, editable profile and photo.
- Transparent match scoring, match notifications, claims with owner-only approval/rejection and completion, messages and unread activity updates.
- Local moderation of flagged reports; monitor counts, dismiss/review a flag or remove a flagged listing.
- AsyncStorage for account, favorites, report cache/database, appearance, and recovery state.
- Optional real HTTP REST CRUD for reports with timeout and cached read fallback. Default demo mode uses the same REST router in process.

## Architecture

```
App.js
src/
  api/          Item API adapter, local REST router, HTTP/mock transports, seed and local accounts
  components/   Reusable cards, image field, search, inputs, status, dashboard UI
  constants/    Campus locations, categories and configuration
  context/      Auth, Theme, Items and Recovery context providers
  hooks/        Debounce, item fetching, filters, photo picker, responsive columns
  navigation/   Root native stack, bottom tabs and responsive desktop sidebar
  screens/      Onboarding, auth, dashboard, browse, report, details, saved, profile, activity
  storage/      Safe JSON persistence over AsyncStorage
  theme/        Design tokens, layout, light/dark palettes
  utils/        Validators, date/filter logic, recovery reducer and scoring
server/         Optional local Node report REST service
scripts/        Dependency-free browser demo server
__tests__/      Jest unit/component/integration tests
docs/           Defense support, review checklist and actual screenshots
demo-web/       Prebuilt Expo web showcase (valuable offline fallback)
```

Data flow: screen → hook/context → itemsApi → transport → pure REST router/database. RecoveryContext uses a pure reducer to guard state transitions and persist local inbox/claims/messages/flags. No paid services.

Matching: category 30, same campus location 20, title overlap up to 20, description up to 10, date difference ≤3 days 10, exact color 5 and exact brand 5. All applicable factors add up to at most 100; only open, opposite-type reports of the same category are considered. A score is a heuristic, not identity proof.

## Optional real REST server

For the normal exam demo, do NOT start a backend: the embedded transport performs the core workflow offline. If the teacher wants to see HTTP calls:

1. Double-click START-API.bat or run `npm run server` (Node 22.13+).
2. In another PowerShell run:
   ```powershell
   $env:EXPO_PUBLIC_API_URL="http://localhost:4000"
   npm run web
   ```
3. The report service uses server/db.json. Routes: GET /health, GET/POST /items, GET/PATCH/DELETE /items/:id. The optional HTTP service is a classroom demonstration, not an authenticated production API; it binds to loopback by default. Do not expose it publicly. Claims, account login, messages, favorites, notifications and moderation remain local to the device. To restore offline mode, stop Expo and remove the environment variable (`Remove-Item Env:EXPO_PUBLIC_API_URL`).

## Testing and release

```powershell
npm ci
npm run test:ci
npm run lint
npm run export:demo
npx expo export --platform all
```

TEST.bat runs the automated suite. Tests exercise validation, filtering, components, API, storage mocks, navigation, onboarding, report publishing, email verification, favorites, local accounts, claim approval/return, messaging and moderation rules. See TEST_RESULTS.md for exact checks and limitations.

The app includes app.json, icon/splash assets, Android/iOS IDs and eas.json preview/production profiles. Android APK preparation: `npx eas-cli build -p android --profile preview` (Expo account and build service availability needed). An iOS standalone signed build requires appropriate Apple setup. The JS bundles are not a signed APK or IPA.

## GitHub and course defense

Create a repository in your own GitHub account, then run from the extracted project folder:
```powershell
git init
git add .
git commit -m "CampusFind final project"
git branch -M main
git remote add origin <your-repository-URL>
git push -u origin main
```
Do not commit secrets or test personal data. This ZIP does not publish a repository or conduct the required peer review. Ask a classmate to review the project with docs/PEER_REVIEW.md and record actual feedback. Follow the instructor's academic-integrity policy, disclose assistance appropriately, and learn the code before defense. See DEFENSE.md and REQUIREMENTS.md.

## Honest limitations

- Local demo accounts, local role gating, messaging, notifications, and claims are not a secure multi-device production backend. Local accounts use a salted digest, not a production password KDF or verified university login.
- The optional HTTP service handles reports only and is intentionally localhost-bound. A secure network service for all other features is future work.
- No push notifications, delivery receipts, remote synchronization, verified user administration, or signed native release files. Admin is a local flag moderation/report removal interface, not full enterprise user management.
- A single attached photo per report; small photo size guard. Native camera, gallery, haptic effects and actual phone installation need a physical-device test.
- Some originally requested extras are simplified: contact preference is displayed, not an enforced channel policy; score reasons are shown as a list rather than a dedicated side-by-side comparison; dashboard category and weekly bars are hand-built; result statuses reflect report and claim history separately.
- No claim of guaranteed exam grade. Read the instructor’s rubric and verify the live demo before submission.

## Actual browser screenshots

[Desktop dashboard](docs/screenshots/final/01-dashboard.png) · [Marketplace](docs/screenshots/final/02-marketplace.png) · [Report details](docs/screenshots/final/03-details.png) · [Pending ownership claim](docs/screenshots/final/04-claim-pending.png) · [Return workflow](docs/screenshots/final/05-claim-return.png) · [Report wizard](docs/screenshots/final/06-report-wizard.png) · [Mobile dashboard](docs/screenshots/final/07-mobile-dashboard.png) · [Mobile dark-mode marketplace](docs/screenshots/final/08-mobile-dark-marketplace.png)
