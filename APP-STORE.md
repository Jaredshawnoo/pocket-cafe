# Putting Pocket Café in the App Store (notes)

Right now the game is a home-screen web app: free, offline, updates itself from GitHub. That already works on iPhone and iPad.
The App Store is optional. These are the steps and the rules to check first. **Rules change: check every item against the official source before you sign up or submit.**

## What it takes
1. **Apple Developer Program**, enrolled as an individual (your legal name shows as the seller). Apple lists it at 99 USD a year, in local currency. Needs an Apple Account with two-factor on.
   Official: https://developer.apple.com/programs/enroll/
2. **A Mac with Xcode** to build and upload the app (or a cloud Mac service).
3. **A native wrapper** around the game. The game is one HTML file, so it can be bundled inside the app with a tool such as Capacitor, and it then runs fully offline with no website behind it.
4. **Store assets**: app icon (we have one), screenshots for iPhone and iPad, a short description, age rating answers.
5. **A privacy policy** at a public web address, and the App Privacy answers in App Store Connect.

## Rules to check (official: https://developer.apple.com/app-store/review/guidelines/)
- **Kids Category (guideline 1.3) and kids' data (5.1.4):** no third-party advertising or analytics, and links, purchases and other things that leave the app must sit behind a parental gate. Pocket Café already has no ads, no analytics, no purchases and a grown-up gate.
- **Online Clash:** it sends game numbers (hearts, customers served) and the chef animal to our own small server. No names or accounts. Check how Apple's kids rules treat data sent to your own server, and describe it plainly in the privacy policy and App Privacy answers. If in doubt, ship the App Store version with Online Clash switched off.
- **Minimum functionality (4.2):** Apple rejects apps that are "just a website". A complete game bundled offline is not a website, but say so in the review notes.

## Kids' privacy laws (check the official sources)
- US: COPPA, from the FTC: https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa
- Canada: PIPEDA, from the Office of the Privacy Commissioner: https://www.priv.gc.ca/
- Full saves stay on the device. Global scores have a separate parent switch. Document the public preset nickname, chef number, scores and deletion controls, plus the private key hash kept by the server. The relay sees each connection's internet address.

## Suggested order
1. Keep using the home-screen version with the family for a while.
2. If you still want the App Store, enroll, then I can set up the Capacitor project and write the privacy policy draft for you to review.
