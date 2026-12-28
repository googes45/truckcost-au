# TruckingCostr AU for iOS

Run from the app’s Git checkout on a Mac with Xcode 26 or later, Node.js 22 or later, npm and network access. The script builds **committed HEAD** in a temporary directory. Save the code you intend to ship in Git first. No existing iOS project is changed. The GitHub Actions device build runs the unsigned check on changes to the release script or its workflow. You can also start it manually on a specific branch. It never uses Apple credentials.

For an unsigned Release archive targeting an iPhone or iPad, run the following command. Replace the example numbers with the intended release version and build.

```bash
bash release/ios-app-store.sh unsigned 1.0.0 1
```

For a signed export, select the correct paid Apple Developer team in Xcode and confirm signing access for `au.com.truckingcostr.app`. Automatic signing may create or update provisioning profiles and certificates. Run this command only when authorised. Replace the sample team ID with the team’s ten-character ID. Match the version in App Store Connect and use a fresh build number for every upload.

```bash
bash release/ios-app-store.sh export 1.0.0 1 ABCDE12345
```

Each run prints a private output folder in your home directory. A successful signed export checks the IPA’s app ID, version, build, platform, packaged files and signature. Apple still needs to validate the build. No signing files or passwords go into the repository. The script never uploads the app.

Use Transporter to upload the signed IPA to the matching App Store Connect record, or use Xcode Organizer to validate and distribute the archive. Test through TestFlight before submitting for review. App privacy, reviewer access, screenshots and subscription setup are separate tasks.
