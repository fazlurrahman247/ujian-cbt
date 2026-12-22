# Simulasi Ujian

Aplikasi desktop untuk latihan ujian. Bank soal JSON disimpan di database SQLite lokal, sehingga dapat dipilih kembali setelah aplikasi ditutup.

## Menjalankan dari source

Pasang Node.js, lalu jalankan:

```sh
npm install
npm start
```

## Membuat aplikasi distribusi

```sh
npm run build
```

Hasil build dibuat di folder `dist`. Konfigurasi build menyediakan target AppImage untuk Linux, NSIS untuk Windows, dan DMG untuk macOS. Build tiap sistem operasi sebaiknya dijalankan pada sistem operasi targetnya.

## Membuat aplikasi Android

Pasang dependensi, Android SDK, dan Java 21 atau yang lebih baru, lalu jalankan:

```sh
npm install
npm run android:debug
```

APK debug dibuat di `android/app/build/outputs/apk/debug/app-debug.apk`. Untuk membuka proyek Android di Android Studio, jalankan `npm run android:open`.

Di Android, bank soal disimpan di IndexedDB lokal aplikasi. Versi desktop tetap menggunakan SQLite.

## Format impor

File JSON dapat berupa array soal atau objek dengan properti `soal` dan `waktu` dalam menit:

```json
{
  "waktu": 30,
  "soal": [
    {
      "id": 1,
      "tipe": "pilihan_ganda",
      "pertanyaan": "Contoh pertanyaan?",
      "opsi": ["Jawaban A", "Jawaban B"],
      "jawaban_benar": "Jawaban A",
      "penjelasan": "Pembahasan jawaban."
    }
  ]
}
```

Jenis soal yang didukung oleh antarmuka adalah `pilihan_ganda`, `pilgan_kompleks` (jawaban benar berupa array), dan `benar_salah`. Database `questions.sqlite` diletakkan di direktori data aplikasi milik pengguna, bukan di folder instalasi aplikasi.
