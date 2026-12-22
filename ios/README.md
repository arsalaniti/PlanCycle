# NityDo for iOS — 4.2 (build 10)

Same planner interface, data schema, themes, Persian / English layouts and app icon as Android NityDo 4.2. Native iOS WKWebView container, on-device atomic persistence, Files import/export (JSON, TXT, PDF, XLSX), native local notifications, haptics, and social links. No third-party SDK or network account required.

## Run on your own iPhone
Open NityDo.xcodeproj with Xcode 16 or newer on a Mac. In Xcode Settings > Accounts add your Apple Account. Under the NityDo target's Signing & Capabilities choose your Team, select Automatically manage signing, and if necessary choose a unique bundle identifier. Connect your iPhone, select it as the destination and press Run. Free Personal Team provisioning expires periodically. For distribution use an Apple Developer Program account and archive/export via Xcode; App Store/TestFlight publication requires Apple review and signing.

Unsigned IPA is a real arm64 device build, not a directly installable package. It must be signed with a suitable certificate and provisioning profile. Simulator app cannot be installed on an iPhone.

## Platform differences
iOS controls notification volume and vibration. Focus settings are configured by the user in System Settings. The nearest 60 uncompleted timed tasks are scheduled; opening the app or editing tasks refreshes the schedule. iOS determines actual alert delivery. Android backup JSON can be imported from Files. The app does not collect or transmit planner information.

## Verification
Run node tests/plan.test.cjs NityDo/index.html. Xcode workflow builds device and simulator artifacts. Debug simulator smoke tests verify native bridge load/save/readback and PDF/XLSX creation.
