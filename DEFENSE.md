# CampusFind — English defense

## Five-minute speaking script
**0:00–0:40 — Problem.** Students often lose phones, keys, IDs or bags on campus. Reports are scattered across group chats and it is hard to identify the owner. CampusFind brings lost and found reports together in one cross-platform application.

**0:40–1:20 — Solution.** The dashboard shows real report statistics. I can browse and filter items by type, category, location and incident date. Reports use an optional photo and clear status. I will demonstrate the student and finder demo profiles.

**1:20–2:30 — Live workflow.** As Demo Student I open a lost report or a found item, inspect the matching suggestions, and submit a claim with identifying information. The claim is pending. I switch to Demo Finder, who owns the found item, and approve the claim. Only that item's reporter can review it in the local workflow. After confirming the return, the report becomes resolved and the dashboard count changes. The student can see the update when signing in again.

**2:30–3:10 — Forms and storage.** The report form is divided into three steps. It validates the title, category, location and date. Photos can be selected from the gallery or camera. AsyncStorage stores profiles, reports, cache, appearance, favorites and activity, so local information can survive restarting the application.

**3:10–4:20 — Technical design.** React Native and Expo share code between native platforms and web. Screens are composed of reusable components and props. useState controls inputs and filters; useEffect manages side effects; useContext exposes shared data; useReducer centralizes transitions. React Navigation provides stack routes with item IDs and responsive tabs. The item API uses a transport abstraction: an embedded REST router works offline, and a real optional Node REST server exposes report endpoints. The matching function computes a score from weighted attributes, not an AI model.

**4:20–5:00 — Quality and limits.** I can show the tests and the modular folder structure. The application builds JavaScript bundles for web, Android and iOS, and includes a prebuilt web demo. A native signed release and physical phone testing still need to be completed. This version is a classroom-local application: authentication, claims and messages are not secure multi-device services. Production improvements would include verified campus authentication, a shared database, secure authorization and notifications. Thank you.

## Live demo checklist
1. Open START.bat and the dashboard. 2. Demo Student → Browse → search "AirPods" → favorite → Saved. 3. Open Black AirPods case → submit ownership claim. 4. Profile → sign out → Demo Finder → Activity inbox → Approve → Confirm return. 5. Return to dashboard; show increased resolved count. 6. Switch to Demo Student; view updates, create a new item with wizard and check My reports. 7. Toggle dark theme. 8. Show source folders and TEST.bat. If time allows, message the finder about another open report and flag/moderate a report.

## 45 possible technical questions

1. **What is React Native?** A framework that uses React to build mobile interfaces with native components and can target the web through React Native Web.
2. **Why Expo?** It provides tooling and compatible native modules that simplify building and running React Native apps.
3. **What is JSX?** JavaScript syntax for describing the UI in a component tree.
4. **What is a functional component?** A JavaScript function returning UI; it can use hooks to manage logic.
5. **What are props?** Values and callback functions passed from parent to child, for example an item and onPress to ItemCard.
6. **Where is useState used?** Search, form input, selected wizard step, errors, and local UI state.
7. **Where is useEffect used?** Restoring local records, fetching reports, persistence and generating match alerts.
8. **What is useContext?** A hook for reading shared state without passing it manually through every component.
9. **Why useReducer?** It centralizes actions and makes changes predictable and testable.
10. **What is a custom hook?** A function that bundles reusable React logic, e.g. useItemFilters.
11. **Why useMemo?** It avoids recomputing filtered lists or metrics unless the inputs change.
12. **Why useCallback?** It preserves a callback identity until its dependencies change.
13. **What is FlatList?** A virtualized list that renders relevant items rather than all list content at once.
14. **What is StyleSheet?** A React Native API for defining reusable style objects.
15. **What is Flexbox?** A layout system for arranging and aligning components.
16. **How is the layout responsive?** Window dimensions determine list columns and desktop sidebar versus mobile bottom tabs.
17. **How does navigation work?** A native stack contains onboarding, main tabs, item details, and activity routes.
18. **How are route parameters used?** Details accepts an itemId and title, then uses the ID to retrieve the requested report.
19. **What is AsyncStorage?** Persistent key-value storage on a device, used here for JSON.
20. **Where are reports stored?** Embedded mode stores them in AsyncStorage. Optional HTTP mode uses a JSON file on the Node service.
21. **What is a REST API?** An HTTP-style interface for reading, creating, updating and deleting resources.
22. **Which HTTP report methods are available?** GET lists/reads, POST creates, PATCH updates, DELETE removes.
23. **Why separate the API service?** Screens do not need to know whether the transport is HTTP or embedded.
24. **What is offline cache?** Previously loaded reports that can still be displayed if the request fails.
25. **What is request timeout?** The client aborts a request that takes too long and displays a friendly error.
26. **How is data validated?** Pure validation helpers check domain, item name, category, location, date and optional time.
27. **Why a form wizard?** A long form is split into understandable steps, with validation before moving forward.
28. **How does camera/gallery work?** Expo Image Picker requests permission and returns an image; the app shows a preview. This needs physical-device testing.
29. **How is a photo stored?** Generated demo photos use bundled asset references, selected photos use a small image data URI when available.
30. **Is matching AI?** No. It is a transparent weighted similarity heuristic.
31. **How is match score calculated?** 30 category, 20 location, 20 title keyword overlap, 10 description overlap, 10 date proximity, 5 color, 5 brand.
32. **Why compare only opposite report types?** A lost report needs a found counterpart and vice versa.
33. **Does a high score prove ownership?** No. The reporter must review identifying information.
34. **How does claim approval work?** The reducer checks owner identity, claim status and open report state before applying a valid decision.
35. **Why reject duplicate claims?** It avoids multiple active requests from the same person for the same item.
36. **How does returning an item affect metrics?** The reports API marks the item resolved; derived metrics recalculate.
37. **How does messaging work?** Local messages reference a report and sender/recipient; the recipient sees a local notification.
38. **How do notifications work?** The reducer appends relevant events. Read/unread state is stored per local email.
39. **How are favorite items handled?** A persistent map associates saved report IDs with each local profile.
40. **What does the moderator do?** In the demo, a local role exposes flag review, dismiss and flagged report removal. This is not secure backend administration.
41. **Is the login production-secure?** No. It is a classroom-local profile and salted digest demonstration without server verification. Use fictional passwords.
42. **How is testing performed?** Jest tests pure helpers, reducers, components, API transport and application interactions. Refer to TEST_RESULTS.md for actual runs.
43. **What is the difference between web export and APK?** The compiled web export is browser JavaScript; a signed APK is an Android installation package that needs a native build.
44. **How is performance improved?** Reusable memoized cards, FlatList virtualization, memoized derived state and debounced search.
45. **What would you improve next?** Secure verified account backend, shared database, multi-device messages, server-side authorization, native push and native release testing.

## Architecture in one sentence
UI components → screen and custom hook → shared context/reducer → API transport and AsyncStorage; navigation passes IDs rather than copying whole report objects.

## Before exam
Practice the demo, explain the matching and reducer code in your own words, complete independent peer review, publish your repository yourself, and disclose allowed assistance honestly.
