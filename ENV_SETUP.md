# Panduan Konfigurasi Environment Variables (`ENV_SETUP.md`)

Dokumen ini menjelaskan seluruh variabel environment yang digunakan pada proyek **Mount Bromo Trip**, fungsi masing-masing variabel, tempat memperoleh kredensialnya, serta perilaku aplikasi jika layanan opsional belum dikonfigurasi.

---

## Ringkasan Variabel

| Variabel | Wajib / Opsional | Digunakan Oleh | Fungsi |
|---|---|---|---|
| `DATABASE_URL` | **Wajib** | Prisma ORM (`lib/prisma.ts`, seluruh API) | Connection string PostgreSQL utama (Transaction Pooler Supabase, port `6543`) untuk runtime aplikasi. |
| `DIRECT_URL` | **Wajib** | Prisma CLI (`prisma/schema.prisma`) | Connection string langsung PostgreSQL (Session/Direct, port `5432`) untuk validasi/migrasi Prisma. |
| `JWT_SECRET` | **Wajib (Production)** | `lib/auth.ts`, `proxy.ts` | Kunci rahasia HMAC-SHA256 minimal 16 karakter (disarankan >= 32 karakter) untuk menandatangani cookie sesi `admin_token`. Di mode `production`, aplikasi menolak token jika belum diatur. |
| `NEXT_PUBLIC_APP_URL` | Disarankan | `app/layout.tsx`, `app/sitemap.ts`, `/api/system` | URL dasar website (mis. `http://localhost:3000` di lokal atau `https://mountbromotrip.com` di production). |
| `NEXT_PUBLIC_APP_NAME` | Opsional | `lib/constants.ts` | Nama brand aplikasi (default: `Mount Bromo Trip`). |
| `ADMIN_WHATSAPP_NUMBER` | Disarankan | `lib/whatsapp.ts` (Server), `/api/system` | Nomor WhatsApp koordinator/admin (tanpa tanda `+` atau spasi, contoh `6281234567890`). |
| `NEXT_PUBLIC_ADMIN_WHATSAPP_NUMBER` | Disarankan | `lib/whatsapp.ts` (Client), `BookingModal`, Footer, Chatbot | Nomor WhatsApp yang dibuka oleh tombol/redirect WhatsApp di sisi browser. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Opsional | `lib/whatsapp.ts` | Cadangan jika `NEXT_PUBLIC_ADMIN_WHATSAPP_NUMBER` tidak diisi. |
| `NEXT_PUBLIC_OFFICIAL_PHONE` | Opsional | `lib/constants.ts` | Nomor telepon tampilan di halaman Contact dan Footer. |
| `NEXT_PUBLIC_OFFICIAL_EMAIL` | Opsional | `lib/constants.ts` | Alamat email tampilan di halaman Contact, Footer, dan Help Center. |
| `NEXT_PUBLIC_OFFICIAL_ADDRESS` | Opsional | `lib/constants.ts` | Alamat kantor/basecamp resmi perusahaan. |
| `NEXT_PUBLIC_OFFICIAL_OPERATING_HOURS` | Opsional | `lib/constants.ts` | Jam operasional layanan customer. |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Opsional | Footer, Contact, HelpCenterFloat | Link Instagram resmi. Jika dikosongkan, ikon tidak ditampilkan. |
| `NEXT_PUBLIC_FACEBOOK_URL` | Opsional | Footer, Contact, HelpCenterFloat | Link Facebook resmi. Jika dikosongkan, ikon tidak ditampilkan. |
| `NEXT_PUBLIC_YOUTUBE_URL` | Opsional | Footer, Contact, HelpCenterFloat | Link YouTube resmi. Jika dikosongkan, ikon tidak ditampilkan. |
| `NEXT_PUBLIC_TIKTOK_URL` | Opsional | HelpCenterFloat | Link TikTok resmi. Jika dikosongkan, ikon tidak ditampilkan. |
| `NEXT_PUBLIC_SUPABASE_URL` | Opsional* | `lib/supabase.ts`, `/api/upload`, `next.config.ts` | URL proyek Supabase untuk menyimpan foto di Supabase Storage bucket `images`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Opsional* | `lib/supabase.ts` | Public anon key proyek Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Opsional* | `lib/supabase.ts`, `/api/upload` | Service role key server-side agar API upload dapat menulis ke bucket `images` secara aman. |
| `GEMINI_API_KEY` | Opsional | `/api/ai/blog-suggestions`, `/api/ai/generate-blog` | Kunci Google Gemini API untuk fitur AI Blog Generator & AI Topic Suggestions di dashboard Admin. |
| `RESEND_API_KEY` | Opsional | `lib/email.ts` (Server-side APIs) | API Key Resend (`re_...`) untuk mengirim notifikasi email ke Admin. |
| `EMAIL_FROM` | Opsional | `lib/email.ts` (Server-side APIs) | Alamat pengirim resmi (mis. `Mount Bromo Trip <notifications@domainanda.com>` atau `onboarding@resend.dev` saat testing Resend). |
| `ADMIN_NOTIFICATION_EMAIL` | Opsional | `lib/email.ts` (Server-side APIs) | Email tujuan Admin penerima notifikasi booking/inquiry baru, review baru, dan pesan kontak baru. |

*\*Catatan Upload Gambar:* Jika kredensial Supabase Storage belum diisi di lokal, endpoint `/api/upload` tetap berjalan dengan fallback penyimpanan sementara ke folder `public/uploads/`. Namun untuk lingkungan production serverless seperti **Vercel** (yang filesystem-nya read-only), konfigurasi `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` beserta bucket publik `images` **wajib** dilengkapi.

---

## Cara Memperoleh Kredensial

### 1. Supabase (PostgreSQL Database & Storage)
1. Buka [https://supabase.com/dashboard](https://supabase.com/dashboard) dan pilih proyek Anda.
2. **Database (`DATABASE_URL` & `DIRECT_URL`):**
   - Masuk ke **Project Settings → Database → Connection string** (atau tombol **Connect** di bar atas).
   - Salin **Transaction pooler** (port `6543`) ke `DATABASE_URL` dan pastikan parameter `?pgbouncer=true` ada.
   - Salin **Direct connection** atau **Session pooler** (port `5432`) ke `DIRECT_URL`.
3. **Storage (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`):**
   - Masuk ke **Project Settings → API** (atau **API Keys**).
   - Salin **Project URL** ke `NEXT_PUBLIC_SUPABASE_URL`.
   - Salin **anon / public key** ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Salin **service_role secret key** ke `SUPABASE_SERVICE_ROLE_KEY` (jangan pernah mengekspos ke variabel `NEXT_PUBLIC_*`).
   - Pastikan di menu **Storage** Anda telah membuat bucket bernama **`images`** dengan status **Public bucket**.

### 2. Google Gemini API (`GEMINI_API_KEY`)
1. Buka [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) dan login dengan akun Google.
2. Klik **Create API Key**, pilih/buat project Google Cloud, lalu salin API key ke `GEMINI_API_KEY`.
3. Jika tidak diisi, seluruh fitur inti website (katalog paket, Plan Trip, booking, dashboard admin) tetap berjalan normal; hanya generator artikel AI di Admin Blog yang tidak akan aktif.

### 3. Resend Email Notifications (`RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`)
1. Buka [https://resend.com/api-keys](https://resend.com/api-keys) lalu buat API Key dengan izin pengiriman (*Sending access*), kemudian isi ke `RESEND_API_KEY`.
2. Untuk pengiriman produksi, verifikasi domain Anda di **Resend → Domains**, lalu isi `EMAIL_FROM` (contoh: `Mount Bromo Trip <notifications@domainanda.com>`). Untuk uji coba awal di Resend Sandbox, Anda dapat memakai `onboarding@resend.dev` selama `ADMIN_NOTIFICATION_EMAIL` adalah alamat email akun Resend Anda.
3. Isi `ADMIN_NOTIFICATION_EMAIL` dengan alamat email administrator yang akan menerima notifikasi permintaan trip/booking baru, ulasan baru, dan pesan Contact Us baru.
4. Jika salah satu dari ketiga variabel belum diisi, aplikasi tetap berjalan normal tanpa crash dan hanya mencatat keterangan skip di server log.

### 4. `JWT_SECRET`
Generate string acak yang kuat (minimal 32 karakter), misalnya lewat PowerShell atau Node.js:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Konfigurasi di Vercel
Saat deploy ke Vercel, buka **Project Settings → Environment Variables**, lalu masukkan seluruh variabel di atas sesuai environment (`Production`, `Preview`, `Development`) tanpa tanda kutip berlebih.

---

## Catatan Tentang Variabel yang Tidak Digunakan
- **`NEXTAUTH_URL` / `NEXTAUTH_SECRET`:** Sistem autentikasi proyek ini memakai custom JWT (`jose`) + cookie `admin_token`, bukan NextAuth. Kedua variabel tersebut tidak lagi dibutuhkan.
- **SMTP Konvensional:** Pengiriman email notifikasi Admin kini terintegrasi resmi menggunakan SDK **Resend** melalui modul server-side `lib/email.ts`, bukan kredensial SMTP manual.
