# FlipPlay — Demo Modul 6 Pemrograman Web

FlipPlay adalah aplikasi katalog anime dan novel. Project ini melanjutkan backend Laravel dari Demo Modul 5 dan menambahkan frontend JavaScript murni untuk autentikasi, pengelolaan role, integrasi konten, upload thumbnail, serta penanganan loading dan error. Frontend juga menyediakan navigasi hamburger responsif, filter katalog, dan Collection pribadi.

## Teknologi
- Backend: PHP 8.2+, Laravel 12, MySQL/MariaDB
- Autentikasi: JWT (`php-open-source-saver/jwt-auth`)
- Frontend: HTML, CSS, JavaScript murni (Fetch API)
- Upload: `FormData` dan Laravel Storage

## Struktur penting
```text
FlipPlay/
├── app/                    # Controller, middleware, model, request, resource
├── config/cors.php         # Konfigurasi CORS frontend
├── database/               # Migration dan seeder creator
├── routes/api.php           # Endpoint REST API
├── frontend/                # Frontend JavaScript murni
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── creator.html
│   └── assets/js/           # config.js, api.js, auth.js, dan halaman
├── docs/API.md              # Dokumentasi endpoint
└── docs/FlipPlay.postman_collection.json
```

## Persiapan backend
1. Pastikan PHP, Composer, dan MySQL/MariaDB (misalnya dari Laragon) aktif.
2. Buka terminal di folder root project `FlipPlay`.
3. Install dependency:
   ```bash
   composer install
   ```
4. Buat file environment lokal:
   ```bash
   cp .env.example .env
   ```
   Di Windows, bisa salin `.env.example` lalu ubah nama salinannya menjadi `.env`.
5. Isi konfigurasi database pada `.env` sesuai database lokal Laragon. Atur juga `APP_URL` sesuai alamat backend.
6. Generate key aplikasi dan secret JWT:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
7. Jalankan migration dan seeder:
   ```bash
   php artisan migrate --seed
   ```
   Jika database Modul 5 sudah memiliki tabel dan data, jangan menghapus database atau menjalankan `migrate:fresh`. Cukup jalankan `php artisan migrate` lalu `php artisan db:seed --class=CreatorSeeder` jika akun creator belum ada.
8. Buat symbolic link untuk file upload:
   ```bash
   php artisan storage:link
   ```
9. Bersihkan cache konfigurasi setelah mengubah `.env` atau `config/cors.php`:
   ```bash
   php artisan config:clear
   ```
10. Jalankan backend:
   ```bash
   php artisan serve
   ```
   Default URL: `http://127.0.0.1:8000`.

## Menjalankan frontend
1. Buka folder `frontend` di VS Code.
2. Buka `assets/js/config.js` dan sesuaikan `API_BASE_URL` jika alamat backend berbeda.
3. Jalankan `index.html` menggunakan VS Code Live Server.
4. Live Server biasanya memakai `http://127.0.0.1:5500`. Jika port berbeda, tambahkan origin tersebut ke `allowed_origins` di `config/cors.php`, lalu jalankan `php artisan config:clear`.

## Akun demo
Seeder menyediakan akun creator:
- Email: `creator@flipplay.test`
- Password: `password123`

Akun user dapat dibuat melalui halaman Register. Registrasi publik menghasilkan role `user`; role creator tidak dipilih dari form publik.

## Alur pengujian demo
1. Buka halaman Register dan buat akun user.
2. Login sebagai user. Katalog diambil dari `GET /api/media`; menu Creator Studio tidak ditampilkan. Gunakan tombol `+ Collection` untuk menyimpan konten, lalu buka bagian My Collection untuk melihat atau menghapus simpanan.
3. Coba buka `creator.html` secara langsung sebagai user. Frontend akan mengarahkan ke halaman login. Backend tetap melindungi endpoint creator dengan middleware `role:creator`. Navigasi hamburger tersedia pada layar kecil.
4. Logout, lalu login sebagai creator menggunakan akun seeder.
5. Creator Studio menampilkan konten dari API. Tambahkan konten dan file cover; data dikirim dengan `FormData`.
6. Coba submit data tidak valid untuk melihat pesan validasi per field (HTTP 422).
7. Edit konten untuk menguji method spoofing `_method=PATCH`, atau hapus konten setelah konfirmasi.
8. Hapus token dari DevTools lalu coba aksi protected. API mengembalikan 401 dan frontend mengarahkan kembali ke login.
9. Logout dan periksa bahwa token serta data user di localStorage sudah dihapus.

## Catatan keamanan
- Jangan commit file `.env`. File ini berisi kredensial lokal dan secret. Repository hanya perlu menyertakan `.env.example`.
- Token JWT pada demo ini disimpan di `localStorage` sesuai materi modul. Untuk aplikasi production, pertimbangkan mitigasi XSS dan pola cookie HttpOnly.
- `config/cors.php` diisi origin localhost untuk pengembangan. Batasi origin sesuai domain frontend saat deployment.
- Jangan membagikan akun demo atau secret production ke publik.
