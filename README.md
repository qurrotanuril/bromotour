
# 🌋 Bromo Tour — Fullstack Travel Platform

Platform website pariwisata yang menyediakan informasi destinasi wisata Gunung Bromo, paket perjalanan, artikel wisata, galeri, pemesanan tur, serta layanan asisten perjalanan berbasis AI.

## 🚀 Fitur Utama

- Informasi dan pengelolaan destinasi wisata.
- Katalog paket perjalanan.
- Sistem pemesanan tur.
- Artikel dan panduan wisata.
- Galeri dokumentasi wisata.
- Dashboard administrasi.
- Chatbot untuk membantu pengunjung.
- AI Travel Assistant.
- Integrasi WhatsApp.
- Sistem FAQ dan Rule Engine chatbot.

## 🛠️ Teknologi

- Next.js
- React
- TypeScript
- Tailwind CSS
- Prisma ORM
- Database sesuai konfigurasi project
- Google Gemini AI

## 💻 Instalasi Lokal

Clone repository:

```bash
git clone https://github.com/qurrotanuril/bromotour.git
```

Masuk ke direktori project:

```bash
cd bromotour
```

Install dependencies:

```bash
npm install
```

Buat file `.env` berdasarkan konfigurasi `.env.example` dan isi environment variables yang diperlukan.

Jalankan server:

```bash
npm run dev
```

Buka:

```text
http://localhost:3000
```

## ⚙️ Perintah Pengembangan

```bash
# Development
npm run dev

# Production build
npm run build

# Production server
npm run start

# Database push
npm run db:push
```

## 🔐 Environment Variables

Konfigurasi environment mengikuti kebutuhan aplikasi, seperti:

- DATABASE_URL
- GEMINI_API_KEY
- NEXT_PUBLIC_APP_URL
- ADMIN_WHATSAPP_NUMBER
- Kredensial layanan lain yang digunakan project

Jangan mengunggah file `.env` atau membagikan API Key dan kredensial rahasia ke repository publik.

## 📦 Deployment

Project dapat di-deploy menggunakan Vercel atau platform hosting yang mendukung Next.js.

Pastikan seluruh environment variables telah dikonfigurasi pada platform deployment sebelum melakukan build.

## 📄 License

Project ini dikembangkan untuk kebutuhan pengembangan website Bromo Tour.
