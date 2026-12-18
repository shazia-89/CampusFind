# Course requirements mapping
Based on React Native syllabus page 3 (capstone, documentation, peer code review, repository, release and defense) and assessment appendix pages 8–9. The code demonstrates the assigned technical concepts; requirements involving a real submission, signed native build and independent review remain actions for the student.

| Syllabus area | Concrete implementation / evidence |
|---|---|
| Setup, Expo, cross-platform | package.json, app.json, START-MOBILE.bat, START-DEV.bat, Expo export; Native device test pending |
| JSX, functional components, reusable props | src/components/ItemCard.js, Studio.js, AppButton.js |
| State, event handling, forms | screens/ReportItemScreen.js; useState, TextInput, controls, three validated steps |
| StyleSheet, Flexbox, platform styling | theme/layout.js, colors.js, useStyles.js; responsive desktop sidebar and tabs |
| Lists, rendering, filtering | components/ItemList.js, React.memo in ItemCard, utils/filterItems.js |
| useEffect / async data | ItemsContext.js (fetch/cache), RecoveryContext.js (hydrate and persist) |
| API integration & errors | api/itemsApi.js, router.js, mockTransport.js, httpTransport.js; optional server/index.mjs |
| Navigation & params | navigation/RootNavigator.js, MainTabs.js; ItemDetails id/title, activity route |
| AsyncStorage | storage/storage.js, contexts, localAccounts.js |
| Device capabilities | hooks/usePhotoPicker.js, PhotoField.js, Share, Linking, Haptics; physical device pending |
| Context, useReducer | ItemsContext.js, itemsReducer.js, RecoveryContext.js, utils/recovery.js |
| Custom hooks, memo/callback | useItemFilters, useItem, useDebounce, useResponsiveColumns, usePhotoPicker |
| Animation | FadeInView, FavoriteButton, OnboardingScreen |
| Debugging and testing | __tests__/, TEST_RESULTS.md; Expo JS bundle exports; browser smoke checks |
| Performance | FlatList, memoized item cards, debounced search, local cache |
| Capstone MVP and documentation | README.md, DEFENSE.md, RUN_GUIDE.md, full report/claim/return demonstration |
| Release configuration | eas.json, app.json; included built web demo. Native signed APK/IPA NOT produced |
| Repository | Git instructions in README; actual upload required by user |
| Peer review | docs/PEER_REVIEW.md checklist; actual independent review not performed |
| Presentation/defense | DEFENSE.md five-minute demo and 45 questions |
| Originality/independent work | Understand the code, disclose external or AI assistance as required, do not claim work you did not perform |

## Additional requested features
Implemented: dashboard, local account register/login, responsive navigation, 20 illustrative listings, wizard, matching, claim review/return, messaging, in-app updates, local favorites, report CRUD, profile edit/photo, light/dark mode, local moderator flag review/removal. 
Partial: backend beyond report REST CRUD is local demo; password verification not production; no on-device test or signed app; contact preference informational; no push notifications or full registered-user management. 
