# Panduan SMTP Gratis Menggunakan Gmail (100% Free)

Jika Resend terasa ribet (karena harus beli domain atau add kartu kredit), solusi terbaik dan **BENAR-BENAR GRATIS** adalah menggunakan akun Gmail / Google Workspace Anda sendiri.

Metode ini menggunakan **App Password** Google. Batasannya adalah 500 email per hari (sangat cukup untuk KopiLoop di awal).

---

## 🚀 Langkah 1: Buat App Password di Google

Anda tidak bisa menggunakan password login biasa. Anda harus membuat password khusus aplikasi.

1. Login ke akun Gmail yang ingin dijadikan pengirim (misal: `kopiloop.official@gmail.com`).
2. Masuk ke halaman **[Manage your Google Account](https://myaccount.google.com/)**.
3. Pilih menu **Security** (Keamanan).
4. Pastikan **2-Step Verification** (Verifikasi 2 Langkah) sudah **ON / AKTIF**. (Wajib).
5. Setelah 2-Step Verification aktif, cari opsi **"App passwords"** (Sandi Aplikasi).
   - *Tips: Jika tidak ketemu, ketik "App passwords" di kolom pencarian di bagian atas halaman akun.*
6. Buka menu **App passwords**.
7. DI bagian "Start using App passwords":
   - **App name**: Ketik `Supabase KopiLoop`.
8. Klik **Create**.
9. Google akan memberikan **16 karakter password** (misal: `abcd efgh ijkl mnop`).
10. **Salin password ini**. Jangan tutup dulu.

---

## 🚀 Langkah 2: Masukkan ke Supabase

1. Buka **[Supabase Dashboard](https://supabase.com/dashboard)** -> Project KopiLoop.
2. Masuk ke **Project Settings** (ikon Roda Gigi di paling bawah kiri).
3. Pilih menu **Authentication** -> **SMTP Settings**.
4. Aktifkan **Enable Custom SMTP**.
5. Isi formulir dengan data berikut:

| Setting | Isi Dengan |
| :--- | :--- |
| **Sender Email** | Alamat Gmail Anda (misal `kopiloop.official@gmail.com`) |
| **Sender Name** | `KopiLoop Admin` |
| **Host** | `smtp.gmail.com` |
| **Port** | `465` |
| **Username** | Alamat Gmail Anda (sama dengan Sender Email) |
| **Password** | **16 Karakter App Password** tadi (tanpa spasi) |
| **Minimum Interval** | `60` (default) |

6. Klik **Save**.

---

## ✅ Selesai!

Sekarang coba daftar akun baru di aplikasi KopiLoop.
- Email akan dikirim **instan** menggunakan akun Gmail Anda.
- **Tidak ada limit 3 email/jam** lagi.
- Limitnya mengikuti limit harian Gmail (500 email/hari).
- Benar-benar **GRATIS** dan tidak perlu domain berbayar.
