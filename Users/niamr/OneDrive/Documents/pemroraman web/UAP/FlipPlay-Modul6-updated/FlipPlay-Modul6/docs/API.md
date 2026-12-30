# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Tidak | Publik | Mendaftarkan akun baru dengan role default `user` |
| POST | `/auth/login` | Tidak | Publik | Login dan mendapatkan JWT |
| GET | `/auth/me` | Bearer | User/Creator | Mengambil profil pengguna aktif |
| POST | `/auth/logout` | Bearer | User/Creator | Logout dan invalidate token |
| GET | `/media` | Tidak | Publik | Menampilkan katalog media; mendukung query `search` |
| GET | `/media/{id}` | Tidak | Publik | Menampilkan detail media |
| POST | `/media` | Bearer | Creator | Menambahkan media; mendukung upload `thumbnail` |
| POST | `/media/{id}` | Bearer | Creator | Memperbarui media melalui method spoofing `_method=PATCH` |
| DELETE | `/media/{id}` | Bearer | Creator | Menghapus media dan thumbnail terkait |
| GET | `/users/{id}` | Bearer | User/Creator | Melihat profil dan koleksi akun sendiri (user ID harus sesuai token) |
| POST | `/users/{id}/collection` | Bearer | User/Creator | Menambahkan media ke koleksi akun sendiri (user ID harus sesuai token) |
| DELETE | `/users/{id}/collection/{media}` | Bearer | User/Creator | Menghapus media dari koleksi akun sendiri (user ID harus sesuai token) |

## Header autentikasi
Untuk endpoint dengan Auth `Bearer`, kirim:
```http
Accept: application/json
Authorization: Bearer <JWT_TOKEN>
```

## Contoh request login
```http
POST /api/auth/login
Content-Type: application/json
Accept: application/json

{
  "email": "creator@flipplay.test",
  "password": "password123"
}
```
Respons sukses berisi `user` dan `token`.

## Contoh tambah media
Kirim `multipart/form-data` dengan field `title`, `type` (`movie` atau `series`), `genre`, `year`, field `duration` untuk movie atau `episodes` untuk series, dan file opsional `thumbnail`. Jangan mengatur header `Content-Type` secara manual saat menggunakan `FormData`.

## Contoh update media dengan file
Kirim request sebagai `POST /api/media/{id}` dengan multipart form-data dan field `_method=PATCH`. Field `thumbnail` bersifat opsional; jika file baru tidak dipilih, thumbnail lama dipertahankan.

## Status yang perlu dikenali frontend
- `201 Created`: register atau tambah media berhasil.
- `200 OK`: request berhasil.
- `401 Unauthorized`: token tidak ada, tidak valid, atau kedaluwarsa.
- `403 Forbidden`: role tidak memiliki izin, misalnya user mengakses endpoint creator.
- `404 Not Found`: resource tidak ditemukan.
- `409 Conflict`: media sudah ada di koleksi user.
- `422 Unprocessable Entity`: validasi gagal; detail tersedia pada objek `errors` per field.
