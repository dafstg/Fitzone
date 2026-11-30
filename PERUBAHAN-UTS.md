# Perubahan Setelah UTS

Dokumen ini mencatat perubahan pada sisi tampilan dan interaksi website FitZone setelah UTS. Sesuaikan kalimat pada kolom catatan dengan catatan feedback UTS kelompok Anda.

| Area | Sebelum | Sesudah | Bukti |
| --- | --- | --- | --- |
| Formulir pendaftaran | Validasi di browser, pesan sukses muncul tanpa penyimpanan | Data dikirim ke database lewat API dan hanya bisa diakses oleh akun yang bersangkutan | `gabung.html`, `js/script.js`, `js/database.js` |
| Akun pengguna | Tidak ada halaman login atau daftar | Ada `login.html` dan `daftar.html`, sesi disimpan di browser | `login.html`, `daftar.html` |
| Dashboard | Tidak ada | Anggota melihat, mengubah, dan menghapus pendaftarannya sendiri | `dashboard.html`, `js/pendaftaran.js` |
| Halaman admin | Tidak ada | Admin melihat dan mengelola seluruh pendaftaran | `admin.html` |
| Navigasi | Hanya beranda, trainer, BMI, dan membership | Ditambah tautan Masuk dan Dashboard di semua halaman | `index.html`, `trainers.html`, `bmi.html`, `gabung.html` |
| Teks formulir | Menyatakan data tidak dikirim ke server | Menyatakan data disimpan di database | `gabung.html` |
| Kalkulator BMI | Berjalan di browser | Tidak diubah, tetap berjalan di browser | `bmi.html` |
| Tampilan | Mode terang dan gelap | Tidak diubah, komentar dan gaya lama dipertahankan | `css/style.css`, `js/script.js` |

## Ringkasan untuk presentasi

- Perubahan difokuskan pada fitur yang diminta setelah UTS, bukan mengganti seluruh desain.
- Gaya visual lama, komentar pada kode lama, dan struktur halaman tetap dipertahankan.
- Fungsi baru ditambahkan pada file terpisah supaya tidak mengganggu kode yang sudah ada.
