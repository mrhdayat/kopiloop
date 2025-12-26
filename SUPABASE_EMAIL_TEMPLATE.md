# Template Email Supabase KopiLoop

Karena template email diatur langsung dari **Dashboard Supabase**, Anda perlu menyalin kode HTML di bawah ini ke menu pengaturan Supabase Anda.

## 1. Lokasi Pengaturan
1. Buka [Supabase Dashboard](https://supabase.com/dashboard).
2. Pilih Project **KopiLoop**.
3. Masuk ke **Authentication** (ikon gembok di kiri).
4. Pilih **Configuration** -> **Email Templates**.
5. Pilih tab **Confirm Signup**.

---

## 2. Pengaturan Subject & Content

### Subject (Judul Email)
```text
Verifikasi Akun KopiLoop Anda ☕
```

### Body (Isi Email - HTML)
Copy kode berikut dan paste ke bagian **Body**:

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; background-color: #f9fafb; margin: 0; padding: 0; color: #374151; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%); padding: 32px; text-align: center; }
    .header h1 { margin: 0; color: #ffffff; font-size: 28px; letter-spacing: -0.5px; }
    .content { padding: 40px 32px; text-align: center; }
    .btn { display: inline-block; background-color: #0f766e; color: #ffffff; font-weight: bold; text-decoration: none; padding: 14px 32px; border-radius: 50px; font-size: 16px; transition: background-color 0.2s; margin-top: 24px; }
    .footer { background-color: #f3f4f6; padding: 24px; text-align: center; font-size: 12px; color: #9ca3af; }
    .link-text { font-size: 12px; color: #6b7280; margin-top: 24px; word-break: break-all; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>KopiLoop</h1>
    </div>
    <div class="content">
      <h2>Selamat Datang, Sobat Ngopi! 👋</h2>
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
        Terima kasih telah bergabung dengan komunitas KopiLoop. <br/>
        Untuk mulai menjelajahi spot ngopi terbaik di Banjarmasin, silakan verifikasi email Anda dengan menekan tombol di bawah.
      </p>
      
      <a href="{{ .ConfirmationURL }}" class="btn">Verifikasi Email Saya</a>

      <p class="link-text">
        Jika tombol tidak berfungsi, salin link ini ke browser Anda:<br/>
        <a href="{{ .ConfirmationURL }}" style="color: #0f766e;">{{ .ConfirmationURL }}</a>
      </p>
    </div>
    <div class="footer">
      <p>Link ini hanya berlaku selama 10 menit.<br/>
        Jika Anda tidak merasa mendaftar di KopiLoop, abaikan email ini.</p>
      <p>&copy; 2024 KopiLoop Banjarmasin</p>
    </div>
  </div>
</body>
</html>
```

---

## 4. Template Reset Password
Gunakan template ini di menu **Email Templates** -> **Reset Password**.

### Subject
```text
Reset Password Akun KopiLoop 🔐
```

### Body (HTML)
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; background-color: #f9fafb; margin: 0; padding: 0; color: #374151; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #be185d 0%, #db2777 100%); padding: 32px; text-align: center; }
    .header h1 { margin: 0; color: #ffffff; font-size: 28px; letter-spacing: -0.5px; }
    .content { padding: 40px 32px; text-align: center; }
    .btn { display: inline-block; background-color: #be185d; color: #ffffff; font-weight: bold; text-decoration: none; padding: 14px 32px; border-radius: 50px; font-size: 16px; transition: background-color 0.2s; margin-top: 24px; }
    .footer { background-color: #f3f4f6; padding: 24px; text-align: center; font-size: 12px; color: #9ca3af; }
    .link-text { font-size: 12px; color: #6b7280; margin-top: 24px; word-break: break-all; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>KopiLoop Security</h1>
    </div>
    <div class="content">
      <h2>Lupa Kata Sandi? 🤔</h2>
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
        Kami menerima permintaan untuk mereset kata sandi akun Anda. <br/>
        Jika ini benar Anda, silakan klik tombol di bawah untuk membuat kata sandi baru.
      </p>
      
      <a href="{{ .ConfirmationURL }}" class="btn">Reset Password Saya</a>

      <p class="link-text">
        Atau salin link berikut:<br/>
        <a href="{{ .ConfirmationURL }}" style="color: #be185d;">{{ .ConfirmationURL }}</a>
      </p>
    </div>
    <div class="footer">
      <p>Link ini berlaku selama 10 menit.<br/>
        Jika Anda tidak meminta reset password, abaikan email ini. Akun Anda tetap aman.</p>
      <p>&copy; 2024 KopiLoop Banjarmasin</p>
    </div>
  </div>
</body>
</html>
```

---

## 3. Mengatur Batas Waktu Expired (5-10 Menit)
Supaya link expire dalam 5 - 10 menit (agar aman dan user cepat konfirmasi):

1. Masih di **Authentication** -> **Configuration**.
2. Pilih submenu **Security** atau **Tokens** / **URL Configuration** (tergantung versi update Supabase).
3. Cari bagian **"Mailer OTP Expiry"** atau **"Link Expiry"**.
4. Ubah nilainya menjadi `600` (detik) untuk 10 menit, atau `300` untuk 5 menit.
5. Simpan (Save).

---
**Catatan:** Template ini menggunakan desain yang sama dengan aplikasi (warna Teal + Clean Look).

---

## 5. Troubleshooting (PENTING)
Jika Anda mengalami error **"Error sending confirmation email" (Status 500)** saat mendaftar:

1. **Rate Limit (Batas Kirim Email)**: 
   Supabase versi Gratis (Default SMTP) membatasi pengiriman email hanya **3-4 email per jam** untuk mencegah spam. Jika Anda sedang testing dan mendaftar berkali-kali, Anda pasti terkena limit ini.
   - **Solusi Cepat**: Tunggu 1 jam sebelum mencoba lagi.
   - **Solusi Permanen**: Gunakan Layanan SMTP Gratis (seperti Resend.com atau Gmail) di menu **Project Settings -> Authentication -> SMTP Settings**.

2. **Cek Template Error**: 
   Jika Anda baru saja mengganti template HTML dan langsung error, coba kembalikan ke template default/kosong untuk memastikan bukan karena kode HTML yang salah (syntax error).

3. **Redirect URL**: 
   Pastikan alamat `http://localhost:3000` (dan domain production nanti) sudah terdaftar di menu **Authentication -> URL Configuration -> Redirect URLs**.
