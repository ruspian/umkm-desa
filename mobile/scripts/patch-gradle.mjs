// Menyesuaikan proyek Android hasil `cap add android` sebelum dibangun:
// nomor versi dari env, tanda tangan APK, dan matikan minify.
//
// Tanda tangan:
// - Kalau ANDROID_KEYSTORE_FILE terisi (build release): pakai kunci milik pemilik.
// - Kalau tidak: pakai signing/debug.keystore bawaan repo, supaya tanda tangan
//   APK sama di setiap build dan bisa di-update tanpa uninstall. Kunci ini
//   bukan rahasia; cukup untuk dibagikan langsung (sideload), bukan untuk Play Store.
import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../android/app/build.gradle", import.meta.url);
let gradle = readFileSync(file, "utf8");

const replaceOnce = (from, to) => {
  if (!gradle.includes(from)) {
    throw new Error(`Pola tidak ditemukan di build.gradle: ${from}`);
  }
  gradle = gradle.replace(from, to);
};

const versionCode = Number.parseInt(process.env.VERSION_CODE ?? "1", 10) || 1;
const versionName = (process.env.VERSION_NAME || "1.0").replace(/[^0-9A-Za-z._-]/g, "");

replaceOnce("versionCode 1", `versionCode ${versionCode}`);
replaceOnce('versionName "1.0"', `versionName "${versionName}"`);

replaceOnce(
  "    buildTypes {",
  `    signingConfigs {
        debug {
            storeFile file("\${rootProject.projectDir}/../signing/debug.keystore")
        }
        release {
            def keystorePath = System.getenv("ANDROID_KEYSTORE_FILE")
            if (keystorePath) {
                storeFile file(keystorePath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }
    buildTypes {`,
);

replaceOnce("minifyEnabled true", "minifyEnabled false\n            signingConfig signingConfigs.release");

writeFileSync(file, gradle);
console.log(`build.gradle diperbarui: versi ${versionName} (${versionCode})`);
