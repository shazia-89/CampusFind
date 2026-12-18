# Run CampusFind

**Most reliable exam-day approach:** extract ZIP → double-click START.bat → open http://localhost:4173. It serves the included prebuilt React Native Web export using only Node. Use demo profiles to avoid any setup. No npm installation is needed for this path.

For editing in VS Code: open the folder containing package.json, run npm ci, then npm run web (or START-DEV.bat). The first install requires internet. On the phone use START-MOBILE.bat, scan the Expo QR with a compatible Expo Go client. Stop any server via Ctrl+C. To refresh the prepared demo after edits run npm run export:demo.

If the port is occupied: close the other demo process, or run `$env:DEMO_PORT="4174"; node scripts/serve-demo.mjs` and open http://localhost:4174. Node 22.13+ or 24.3+ is recommended. Do not run npm audit fix --force before the exam: it can change the dependency tree.
