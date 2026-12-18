# Peer code review checklist (Week 14)

Use it to review a classmate's capstone (or your own before submitting). Mark ✅ / ⚠️ / ❌ and write one comment per ⚠️/❌.

## Runs

- [ ] `npm install` and `npx expo start` work without errors
- [ ] `npm test` passes, `npm run lint` shows no errors

## Structure & quality

- [ ] Folders separate screens, components, API, state, utils
- [ ] Components are small and reusable (props, no copy-paste)
- [ ] No `fetch` calls inside screens (API layer exists)
- [ ] Clear names, no unused code, consistent formatting

## React Native concepts

- [ ] Stack **and** tab navigation, params between screens
- [ ] State with hooks; shared state with Context / useReducer
- [ ] At least one custom hook
- [ ] AsyncStorage persistence
- [ ] One device capability (camera, location, haptics…) with permission handling

## Data & errors

- [ ] Form validation with readable messages
- [ ] Loading, error and empty states on data screens
- [ ] App does not crash when the network fails

## UI / UX

- [ ] Consistent colors, spacing, fonts
- [ ] Works on small phones and tablets
- [ ] Buttons have accessibility labels

## Documentation & release

- [ ] README: install, structure, features, technologies, usage
- [ ] `app.json` has name, icon, package id, version; release build profile exists
- [ ] Libraries and sources are credited
