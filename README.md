# Stockfish Chess for Android

A chess training app that runs fully offline (Stockfish 10 is bundled inside):

- **Play** 8 fictional bots, from beginner to full-strength Stockfish, each with its own style
- **Coach** explains your moves in plain words and lets you take back mistakes
- **Puzzles** generated with Stockfish, with a puzzle rating, themes, hints and a daily puzzle
- **Learn** 24 opening courses plus 3,865 named openings, variations and gambits to drill
- **Review** any game (PGN file, paste or share) with chess.com-style move labels and accuracy

## Option A: build with Android Studio (easiest on a computer)
1. Install Android Studio (free): https://developer.android.com/studio
2. Unzip this folder, then in Android Studio choose **File > Open** and pick the `StockfishChess` folder.
3. Wait for "Gradle sync" to finish (first time downloads a few hundred MB).
4. Menu **Build > Build App Bundle(s) / APK(s) > Build APK(s)**.
5. Click **locate** in the popup. The file is `app/build/outputs/apk/debug/app-debug.apk`.
6. Copy the APK to your phone and open it. Allow "Install unknown apps" when Android asks.

Or plug in your phone with USB debugging on and press the green Run button.

## Option B: let GitHub build it (no Android Studio needed)
1. Create a new GitHub repository and upload everything in this folder
   (including the hidden `.github` folder).
2. Open the **Actions** tab. The "Build APK" job runs automatically (about 5 minutes).
3. Open the finished run and download **StockfishChess-apk** under Artifacts.
   Unzip it to get the APK and install it on your phone.

## Where things are
- `app/src/main/assets/www/` – the chess app itself (HTML/JS), Stockfish and the rules library
- `app/src/main/java/.../MainActivity.java` – the Android screen that shows it
- Your current game and settings are saved on the phone and come back when you reopen the app.

## Licences
Stockfish.js is GPL v3 (see `assets/www/STOCKFISH-LICENSE-GPL3.txt`); if you share the APK,
share this source with it. chess.js is BSD-2-Clause. Pieces: cburnett, CC BY-SA 3.0.
The release build is signed with a debug key: fine for your own phone, but make your own
signing key before publishing on Google Play.
