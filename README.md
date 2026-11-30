# 🌋 Bromo Tour — Fullstack Travel Platform

Bromo Tour merupakan platform website pariwisata yang menyediakan informasi destinasi wisata Gunung Bromo, katalog paket perjalanan, artikel wisata, galeri dokumentasi, serta layanan pemesanan tur. Website ini juga dilengkapi dengan asisten perjalanan berbasis AI untuk membantu pengunjung memperoleh informasi seputar perjalanan wisata.

---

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

---

## 🛠️ Teknologi

- Next.js
- React
- TypeScript
- Tailwind CSS
- Prisma ORM
- Database sesuai konfigurasi project
- Google Gemini AI

---

## 💻 Instalasi Lokal

### 1. Clone Repository

```bash
git clone https://github.com/qurrotanuril/bromotour.git
cd bromotour
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment Variables

Buat file `.env` berdasarkan `.env.example`, kemudian sesuaikan konfigurasi yang diperlukan.

Contoh variabel lingkungan:

```env
DATABASE_URL="your_database_url"
GEMINI_API_KEY="your_gemini_api_key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_WHATSAPP_NUMBER="your_whatsapp_number"
```

Jangan mengunggah file `.env` yang berisi informasi rahasia ke repository GitHub.

### 4. Jalankan Aplikasi

```bash
npm run dev
```

Buka aplikasi melalui browser:

```text
http://localhost:3000
```

---

## ⚙️ Perintah yang Tersedia

```bash
# Menjalankan development server
npm run dev

# Membuat production build
npm run build

# Menjalankan production server
npm run start

# Sinkronisasi database menggunakan Prisma
npm run db:push
```

---

## 🚀 Deployment

Project dapat di-deploy menggunakan Vercel atau platform hosting lain yang mendukung Next.js.

Langkah deployment melalui Vercel:

1. Buka [Vercel](https://vercel.com/).
2. Hubungkan akun GitHub.
3. Import repository `bromotour`.
4. Sesuaikan konfigurasi build jika diperlukan.
5. Tambahkan Environment Variables melalui pengaturan project Vercel.
6. Jalankan deployment.

Pastikan konfigurasi database dan seluruh environment variables sudah sesuai dengan lingkungan produksi sebelum melakukan deployment.

---

## 📄 Lisensi

Project Bromo Tour dikembangkan sebagai bagian dari pengembangan platform layanan informasi dan pemesanan wisata.