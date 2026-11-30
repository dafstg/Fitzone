# FitZone

Website gym FitZone Medan. Terdiri dari halaman utama, profil trainer, kalkulator BMI, pendaftaran membership, login, dashboard member, dan halaman admin.

## Fitur

- Halaman utama dengan fasilitas, program, jadwal, dan FAQ
- Profil enam trainer
- Kalkulator BMI di sisi browser
- Formulir pendaftaran membership dengan validasi
- Registrasi dan login akun
- Pendaftaran tersimpan di database
- Dashboard member: melihat, mengubah, dan menghapus pendaftaran sendiri
- Halaman admin: melihat, mengubah, dan menghapus seluruh pendaftaran
- Mode terang dan gelap

## Database

Tabel `profiles`:

| Kolom | Keterangan |
| --- | --- |
| id | UUID, primary key, merujuk ke akun pengguna |
| nim | NIM anggota, opsional |
| nama | Nama lengkap |
| role | `member` atau `admin` |
| created_at | Waktu pembuatan |

Tabel `pendaftaran`:

| Kolom | Keterangan |
| --- | --- |
| id | UUID, primary key |
| user_id | Foreign key ke `profiles.id` |
| nama, email, telepon, umur | Data pendaftar |
| paket, program, catatan | Pilihan membership |
| status | `Menunggu`, `Diproses`, `Disetujui`, atau `Ditolak` |
| created_at | Waktu pembuatan |

Akses diatur dengan Row Level Security. Member hanya melihat dan mengubah baris dengan `user_id` miliknya. Admin melihat dan mengubah semua baris. Peran admin ditentukan dari kolom `role` pada tabel `profiles`.

## Menyiapkan database

1. Buat project baru pada layanan database.
2. Buka SQL editor, lalu jalankan seluruh isi `database/schema.sql`.
3. Matikan konfirmasi email pada pengaturan autentikasi agar akun langsung aktif setelah daftar.
4. Buka pengaturan API, salin Project URL dan kunci anon/public.
5. Isi dua baris pada `js/database-config.js` dengan nilai tersebut.
6. Untuk membuat admin, daftar satu akun lalu ubah nilai `role` pada baris akun itu di tabel `profiles` menjadi `admin`.

Kunci anon/public aman untuk dipakai di browser. Jangan pernah menaruh kunci rahasia atau kunci layanan di file frontend.

## Komunikasi front-end dan back-end

Seluruh operasi memakai `fetch` dari `js/database.js`:

- `POST /auth/v1/signup` untuk daftar akun
- `POST /auth/v1/token` untuk masuk
- `GET /auth/v1/user` untuk mengecek sesi
- `POST /auth/v1/logout` untuk keluar
- `GET`, `POST`, `PATCH`, dan `DELETE /rest/v1/pendaftaran` untuk CRUD

## Hosting

File bersifat statis. Deploy ke Vercel, Netlify, atau GitHub Pages. Pastikan alamat website bisa dibuka oleh asisten lab selama presentasi dan cantumkan alamat tersebut di sini setelah deploy.

## Alur demo yang disarankan

1. Buka halaman utama, lalu masuk atau daftar akun.
2. Isi formulir gabung sampai data tersimpan di database.
3. Buka dashboard, ubah paket atau status, lalu tekan Simpan.
4. Hapus satu pendaftaran dari dashboard.
5. Masuk dengan akun admin, buka halaman admin, lalu tunjukkan semua data.
6. Buka tab Network pada DevTools saat demo untuk menunjukkan request dan response API.
7. Jelaskan tabel `profiles`, tabel `pendaftaran`, foreign key, dan aturan akses.

Rincian perubahan pada tampilan setelah UTS ada di `PERUBAHAN-UTS.md`.
