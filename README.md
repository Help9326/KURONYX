<div align="center">
  <img src="app/src/main/assets/logo.webp" width="240" alt="KURONYX">
  <p>Personal workout planner for Android · فارسی</p>
</div>

## برنامه‌ریز تمرین کورونیکس

برنامه‌های هفتگی جداگانه بسازید، حرکات کلیستنیکس، بدنسازی، کششی، هوازی و گرم‌کردن را ترکیب کنید و هنگام تمرین ست‌ها و زمان استراحت را ثبت کنید. برنامه‌ها و سابقه روی گوشی ذخیره می‌شوند. از بخش تنظیمات می‌توانید نسخهٔ پشتیبان JSON بگیرید.

این مخزن شامل کد برنامه و راهنمای متنی ۶۴۵ حرکت است. برای دریافت تصاویر تمرین باید منبع تصاویر خودتان را تنظیم کنید.

## Build

Open the project in Android Studio or use JDK 17, Gradle 9.3.1, Android SDK 36 and Build Tools 36.0.0. Android 8.0 or later is required on the device.

    gradle :app:assembleDebug

The debug APK is written to app/build/outputs/apk/debug/. Use your own signing configuration for release builds.

## Project layout

- [Android entry point](app/src/main/java/ir/setnama/training/Main.java) connects the bundled WebView UI to local storage, notifications and file import/export.
- [Interface](app/src/main/assets) contains the Persian UI, workout logic, catalogs and timer.
- [ExerciseFiles](app/src/main/java/ir/setnama/training/ExerciseFiles.java) checks file sizes and SHA-256 digests before storing exercise media.

## Optional media hosting

The default build has no media server. Plans, exercise descriptions, timers and history work locally. To enable downloads supply a public HTTPS directory ending in a slash, for example:

    gradle :app:assembleDebug -PKURONYX_MEDIA_URL=https://example.org/exercises/

The URL is embedded in the resulting app. Never supply secrets. Supply your own permitted media matching the relative paths, lengths and hashes in [files.txt](app/src/main/assets/files.txt). Update the inventory and the byte sizes in banks.js and movement.js together if replacing files. For the AI prompt, serve catalog.json, gym/catalog.json and movement.json under the same directory with an exercises array containing id and name for each exercise.

## Credits

- [Vazirmatn](app/src/main/assets/font.txt) and [Lucide](app/src/main/assets/icons.txt)
- Exercise references include [ExerciseDB / AscendAPI](https://github.com/semih-turan/fitness-exercises-dataset). Exercise GIFs and external videos are excluded.

For a local-only, unsigned build without Gradle, set ANDROID_HOME and run `bash scripts/assemble.sh`. Sign build/kuronyx-unsigned.apk with your own key before installation.
