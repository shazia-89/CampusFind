# CampusFind — verification record

Tested during implementation on December 18, 2026. These are observed results, not a claim that every possible flow has been tested.

| Check | Observed result |
|---|---|
| npm dependency installation | Succeeded |
| Jest automated test suite | 9 suites, 71 tests passed, zero failures |
| ESLint | Passed (no lint diagnostics) |
| Expo Doctor (final configuration) | 20/20 checks passed |
| Expo export --platform all | Web, Android and iOS JavaScript exports completed |
| Expo web offline demo export | Completed; demo-web is included |
| Local Node report API | Health 200, listing 200, create 201, read 200, patch 200, delete 200, listing 200 |
| Real Chromium browser — web build | Dashboard, search, favorites, claim submission, owner approval and return, updated metrics, claimant status, wizard publishing and persistence across reload succeeded |
| Chromium phone-size viewport | Mobile layout and dark theme verified |
| Browser runtime errors during above checks | None observed |

The Jest suite includes component, utility, storage-mock, API and reducer tests covering account creation/validation, filters, matching, claims and ownership authorization, notifications, messaging, and moderation. These checks do not establish real multi-device security.

The browser workflow used the same bundled React Native web application included in demo-web. The screenshots in docs/screenshots/final are actual captured app screens. Automated browser smoke checks verified the core workflow in Chromium; the Jest tests are reproducible with npm run test:ci.

## Unverified or not delivered

- Actual Android/iOS hardware camera/gallery permission flow, signed native packages, Windows batch execution, and Safari/iOS rendering were not tested on those platforms. Native JavaScript bundling is not equivalent to a device test.
- Native app distribution and Expo Go compatibility on a specific phone must be checked on the student's device.
- Authentication, cross-account messaging, claim verification, notifications, and moderation are local classroom demonstrations, not a secure multi-device backend. Optional loopback HTTP service provides report CRUD, not authenticated all-feature endpoints.
- Independent peer code review and GitHub repository publication remain student actions.
- The exam result depends on the instructor's requirements and the student's defense.
