# Lacak DUIT – PWA Tracking Keuangan

Aplikasi Progressive Web App (PWA) untuk mencatat pemasukan/pengeluaran, scan dokumen (nota/uang) dengan Google Cloud Vision, rekap keuangan, dan manajemen kantong serta alokasi gaji otomatis.

Demo / Screenshot : [Lihat semua screenshot](./screenshot.md)

## ✨ Fitur

- Scan Dokumen (nota/uang)
  - OCR via Google Cloud Vision (REST, API Key)
  - Ekstraksi jumlah, deskripsi, kategori, tanggal
  - Deteksi jenis dokumen (receipt/money) dan parsing nominal
- Input Transaksi Manual
  - Pemasukan/Pengeluaran, kategori, tanggal, (opsional) kantong
- Rekap Keuangan
  - Total pemasukan, pengeluaran, saldo
  - Ringkasan per kategori, data bulanan (6 bulan)
  - Daftar kantong + saldo
- Manajemen Kantong
  - Tambah/edit/hapus kantong (% alokasi)
  - Alokasi gaji otomatis ke kantong
- Kelola Gaji
  - Set gaji, riwayat perubahan gaji
  - Riwayat alokasi gaji (detail per kantong)
- Riwayat Transaksi
  - Filter tanggal (dari–sampai), filter tipe (pemasukan/pengeluaran)
  - Detail transaksi (Tanggal Transaksi vs Dibuat)
- Autentikasi
  - Login/Register, JWT, Protected route
- UI/UX
  - Responsive dan elegant

## 🧰 Teknologi

- Backend: Go (Gin), GORM, MySQL, JWT, net/http
- OCR/AI Vision: Google Cloud Vision API (REST, API Key)
- Frontend: React 18 + TypeScript, Vite, Tailwind CSS
- State & Forms: Zustand, React Hook Form, Zod
- HTTP Client: Axios (interceptor auth + 401 handling)

## 📦 Struktur Proyek (ringkas)

```
backend/
  cmd/, config/, controllers/, middlewares/, models/, repositories/, services/, utils/
frontend/
  src/components, pages, services, stores, types, utils
```

## 🚀 Menjalankan Proyek

### 1) Backend

Persyaratan: Go 1.21+, MySQL.

- Konfigurasi env (salin dari contoh):
  ```bash
  cd backend
  cp env.example .env
  ```
  Isi `.env` (contoh):
  ```env
  PORT=8080
  DB_HOST=localhost
  DB_PORT=3306
  DB_USER=root
  DB_PASSWORD=your_mysql_password
  DB_NAME=tracking_duit
  JWT_SECRET=your_jwt_secret_here
  ALLOWED_ORIGINS=http://localhost:3000

  # Google Cloud Vision (REST, API Key)
  GOOGLE_CLOUD_API_KEY=your_google_cloud_api_key_here
  ```
- Jalankan:
  ```bash
  go run cmd/main.go
  ```

Catatan:
- Auto-migrate tabel (termasuk `salary_histories`, `allocation_histories`).
- Seeder membuat demo data (termasuk kantong demo) jika belum ada.

### 2) Frontend

Persyaratan: Node.js 18+

- Konfigurasi env:
  ```bash
  cd frontend
  cp env.example .env
  # default: VITE_API_BASE_URL=/api (pakai proxy dev ke backend)
  ```
- Install & jalan:
  ```bash
  npm install
  npm run dev
  ```
Akses di `http://localhost:3000`.

### 3) Login Demo

- Email: `demo@admin.com`
- Password: `demo123`

## 🔗 Repositori & Cara Menggunakan

- Repositori GitHub: [cahrur/lacak-duit](https://github.com/cahrur/lacak-duit)
- Langkah singkat:
  1) Clone repo di atas
  2) Setup backend (env, run), setup frontend (env, run)
  3) Login demo atau registrasi user
  4) Set gaji, tambah kantong, lakukan alokasi
  5) Tambah transaksi manual atau scan dokumen
  6) Buka Rekap & Riwayat untuk pantau keuangan

## ☕ Dukung Proyek

Dukung pengembangan dengan berdonasi di Saweria:
- https://saweria.co/cahrur

Terima kasih atas dukungannya!

## 📝 API Endpoint (ringkas)

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `PUT /api/auth/profile`, `PUT /api/auth/salary`
- Transactions: `POST /api/transactions/scan`, `POST /api/transactions`, `GET /api/transactions`, `GET /api/transactions/:id`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`, `GET /api/transactions/recap`
- Pockets: `POST /api/pockets`, `GET /api/pockets`, `GET /api/pockets/:id`, `PUT /api/pockets/:id`, `DELETE /api/pockets/:id`, `POST /api/pockets/allocate`
- History: `GET /api/history/salary`, `GET /api/history/allocation`

## 🔐 Catatan Penting

- Jangan commit `.env` dan kunci API ke repo publik.
- JWT secret wajib di-setup pada lingkungan produksi.
- Google Cloud Vision membutuhkan project dan billing aktif.
- Gunakan MySQL sesuai konfigurasi Anda (user/password/DB).

## 📄 Lisensi

MIT License.
