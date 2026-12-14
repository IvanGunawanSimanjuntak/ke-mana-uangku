# Ke Mana Uangku — Personal Finance Management App

![CI Pipeline](https://github.com/IvanGunawanSimanjuntak/ke-mana-uangku/actions/workflows/ci.yml/badge.svg)

Aplikasi manajemen keuangan pribadi berbasis web untuk mencatat pemasukan, pengeluaran, pengelolaan kategori, serta visualisasi ringkasan finansial secara *real-time*. Proyek ini dibangun dengan arsitektur *containerized* dan alur *CI/CD* otomatis.

## Tech Stack

- **Frontend & Backend:** Next.js 16 (App Router, Standalone Output), React 19, TypeScript, Tailwind CSS
- **Database & ORM:** SQLite (`@libsql/client`), Drizzle ORM & Drizzle Kit
- **Authentication:** Better Auth
- **DevOps & Infrastructure:** Docker (Multi-Stage Build), Docker Compose, GitHub Actions CI/CD, Healthcheck Monitoring

## Fitur Utama

- **Autentikasi Pengguna:** Sistem registrasi dan login aman menggunakan Better Auth.
- **Pencatatan Transaksi:** Tambah, ubah, hapus, dan filter riwayat pemasukan serta pengeluaran.
- **Manajemen Kategori:** Pengelompokan transaksi berdasarkan kategori kustom.
- **Dashboard & Visualisasi:** Ringkasan arus kas dan grafik pengeluaran interaktif.
- **Production-Ready Container:** Dilengkapi volume persisten untuk database SQLite, migrasi skema otomatis saat *startup*, dan *endpoint* `/api/health` untuk pemantauan status kontainer.

## Cara Menjalankan Aplikasi

### Opsi 1: Menggunakan Docker Compose (Direkomendasikan)

1. **Clone repositori:**
   ```bash
   git clone [https://github.com/IvanGunawanSimanjuntak/ke-mana-uangku.git](https://github.com/IvanGunawanSimanjuntak/ke-mana-uangku.git)
   cd ke-mana-uangku