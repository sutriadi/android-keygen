# android-keygen

Pembuat keystore untuk menandatangani APK Android, berupa satu file HTML yang berjalan di browser tanpa server dan tanpa koneksi internet.

Aplikasinya ada di branch [`keygen`](../../tree/keygen).

## Cara pakai

1. Unduh `index.html` dari branch `keygen`.
2. Buka di Chrome atau browser modern lain.
3. Isi alias, password (atau tekan **Buat password acak**), dan nama, lalu tekan **Buat keystore**.
4. Unduh file `.p12` dan cadangkan bersama passwordnya.

## Hasil

- Keystore PKCS12 (`.p12`), RSA 2048 atau 4096
- Sertifikat publik (`.pem`)
- Sidik jari SHA-1 dan SHA-256

## Tanda tangani APK

```sh
apksigner sign --ks key0.p12 --ks-key-alias key0 app-aligned.apk
```

Di Gradle, set `storeType "pkcs12"` dengan `keyPassword` sama dengan `storePassword`.

## GitHub Actions

Setelah keystore dibuat, buka **Untuk GitHub Actions** untuk menyalin `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`, dan contoh workflow. Simpan keempat nilai itu sebagai *Secrets*, bukan *Variables*.

## Membangun ulang

Setelah mengubah `src/`, jalankan `npm ci && npm run build`, lalu commit `index.html` dan `version.json` bersamaan. Nomor versi dibuat otomatis dari isi halaman. Jika kelak ada aset terpisah, panggil dengan `?v=<versi>`.

## Keamanan

Jangan pernah commit file `.p12`, `.pem` privat, atau password ke repo ini.
