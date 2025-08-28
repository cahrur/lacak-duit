# Tracking Duit Frontend

Frontend PWA untuk aplikasi tracking keuangan menggunakan React TypeScript dengan Vite.

## Fitur

- 📱 Progressive Web App (PWA)
- 🔐 Autentikasi dengan JWT
- 📸 Scan receipt dengan kamera
- 💰 Input manual transaksi
- 📊 Dashboard dan rekap keuangan
- 🏦 Managemen kantong keuangan
- 📱 Responsive design untuk mobile
- 🎨 Modern UI dengan Tailwind CSS

## Tech Stack

- **Framework**: React 18 dengan TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **PWA**: Vite PWA Plugin
- **Notifications**: React Hot Toast

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp env.example .env
```

3. Update environment variables:
```
VITE_API_BASE_URL=/api
```

4. Start development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Struktur Project

```
src/
├── components/          # Komponen reusable
├── pages/              # Halaman aplikasi
├── services/           # API services
├── stores/             # Zustand stores
├── types/              # TypeScript types
├── utils/              # Utility functions
└── styles/             # CSS styles
```

## PWA Features

- Install ke home screen
- Offline support
- Background sync
- Push notifications (coming soon)

## API Integration

Frontend berkomunikasi dengan backend melalui REST API:
- Base URL: `/api` (proxy ke localhost:8080)
- Authentication: Bearer token di header
- Auto logout saat token expired

## Development

1. Pastikan backend berjalan di port 8080
2. Frontend akan berjalan di port 3000
3. Vite proxy akan meneruskan request `/api/*` ke backend

## Build & Deploy

```bash
# Build production
npm run build

# Preview build
npm run preview
```

File hasil build akan ada di folder `dist/` dan siap untuk deploy ke static hosting seperti Netlify, Vercel, atau GitHub Pages.
