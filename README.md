# KopiLoop Banjarmasin ☕️

> **"Find your space. Get into the loop."**

![KopiLoop Banner](public/og-image.jpg) 

**KopiLoop** adalah platform pemetaan *coffee shop & coworking space* pintar berbasis komunitas (crowdsourcing). Aplikasi ini hadir untuk menjawab keresahan Digital Nomad, Freelancer, dan Mahasiswa di Banjarmasin yang sulit mencari spot *nugas* yang kondusif, ber-WiFi kencang, dan memiliki colokan listrik yang memadai.

Aplikasi ini bukan sekadar direktori biasa. KopiLoop adalah **ekosistem gamifikasi** di mana pengguna berkontribusi memvalidasi data lapangan secara *real-time* ("Sepi", "Ramai", "Full") dan mendapatkan XP serta reputasi sebagai imbalannya.

---

## 🌟 Fitur Unggulan (Key Features)

### 1. 📡 Live Crowdsourcing
Status keramaian tempat di-*update* oleh pengguna secara langsung.
- **Indikator**: 🟢 Sepi, 🟡 Sedang, 🔴 Ramai, ⚫ Full.
- **Real-time reset**: Status otomatis kadaluarsa setiap 24 jam untuk menjaga akurasi.
- **Anti-Spam**: Mencegah vote berulang dari user yang sama dalam 1 jam.

### 2. 🎮 Gamification System (Level & Rank)
Pengguna tidak sekadar berkontribusi gratis. Setiap aksi diberikan XP!
- **XP Rules**:
  - Tulis Review: **+50 XP**
  - Update Status Live: **+10 XP**
  - Validasi Fasilitas: **+5 XP**
- **Rank Tiers**:
  - `0 - 99 XP`: **Warga Sipil**
  - `100 - 299 XP`: **Kopi Scout 🥉**
  - `300 - 599 XP`: **Coffee Hunter 🥈**
  - `600 - 999 XP`: **Caffeine Elite 🥇**
  - `1000+ XP`: **Kopi Lord 👑**
- **Leaderboard**: Papan peringkat Top 50 user dengan XP tertinggi.

### 3. 🔊 Immersive Audio & Haptic Feedback
Pengalaman pengguna ditingkatkan dengan respons audio visual yang kaya.
- **Sound Effects**: Suara hujan saat cuaca buruk, suara "ding" saat filter aktif, dan efek *typing* saat vote.
- **Haptic (Getaran)**: Respons getar di HP saat menekan tombol penting.
- **Weather Integration**: Tampilan peta berubah menjadi gelap/hujan mengikuti cuaca asli Banjarmasin melalui OpenWeather API.

### 4. 🛠 Smart Tools & Filters
- **Mode Nugas 💻**: Satu tombol untuk mengaktifkan filter gabungan (WiFi + Colokan + AC).
- **Find Sepi 🤫**: Tombol darurat untuk langsung mencari spot terdekat yang statusnya "Sepi".
- **Speed Test Simulator**: Fitur simulasi tes kecepatan WiFi untuk memberi gambaran kualitas internet.

### 5. 📧 Zero-Cost SMTP Email System
Menggunakan solusi cerdas untuk mem-bypass limit email gratisan Supabase.
- Dukungan 100% Gratis menggunakan **Gmail SMTP**.
- Panduan lengkap tersedia di [`SMTP_FREE_GUIDE.md`](./SMTP_FREE_GUIDE.md).

---

## 🛠 Tech Stack (Teknologi)

Project ini dibangun dengan stack modern yang fokus pada performa dan UX:

| Kategori | Teknologi | Kegunaan |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14** (App Router) | Core Framework untuk SSR/CSR hybrid. |
| **Styling** | **Tailwind CSS** | Styling modern, responsive, glassmorphism. |
| **Animation** | **Framer Motion** | Animasi smooth (Page Transitions, Tilt Cards). |
| **Map Engine** | **React Leaflet** (OSM) | Peta interaktif performa tinggi. |
| **Backend** | **Supabase** (PostgreSQL) | Database, Auth, Realtime Subscription, Storage. |
| **Audio** | **Custom Hook `useKopiSound`** | Manajemen audio dan SFX system. |
| **State** | **React Hooks** | Manajemen state lokal yang kompleks. |

---

## 📂 Struktur Project

```bash
├── 📁 public/                 # Aset statis (Gambar, Suara MP3)
│   ├── 📁 sounds/kopiloop/    # Kumpulan SFX (ui_click, rain, intro, dll)
├── 📁 src/
│   ├── 📁 app/                # Next.js App Router
│   │   ├── 📁 map/            # Dashboard Peta Utama
│   │   ├── 📁 admin/          # CMS Dashboard (Login & Manage)
│   ├── 📁 components/         # Komponen UI Modular
│   │   ├── 📁 map/            # Komponen Peta (TiltCard, CoffeeShopDetail)
│   │   ├── LeaderboardModal   # Modal Gamifikasi
│   ├── 📁 hooks/              # Custom Hooks (useKopiSound, useWeather)
│   ├── 📁 lib/                # Konfigurasi (Supabase Client)
├── SMTP_FREE_GUIDE.md         # Panduan Setup Email Gratis
├── fix_gamification_logic.sql # Script SQL untuk Trigger XP
├── package.json               # Dependencies
```

---

## 📦 Cara Install & Jalanin (Local)

1.  **Clone Repo**
    ```bash
    git clone https://github.com/username/kopiloop.git
    cd kopiloop
    ```

2.  **Install Library**
    ```bash
    npm install
    ```

3.  **Setup Environment**
    Buat file `.env.local` di root, isi dengan API Key Supabase Anda:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxhGV...
    ```

4.  **Siapkan Database**
    Jalankan script SQL di folder root (`gamification_schema.sql`, `fix_user_profiles.sql`, dll) di Supabase SQL Editor.

5.  **Jalanin App**
    ```bash
    npm run dev
    ```
    Buka `http://localhost:3000`.

---

## 🤝 Kontribusi

Mau bantu nambah data kafe atau benerin kode? Pull Request sangat diterima!
Khusus untuk menambah titik lokasi baru, gunakan halaman Admin di `/admin/login` (Hubungi maintainer untuk kredensial).

**License:** MIT
**Created by:** KopiLoop Team
