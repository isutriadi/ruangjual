# ADDITIONAL INSTRUCTIONS — DEVELOPMENT WORKFLOW

Ketika mengembangkan atau memodifikasi website yang sudah ada:

1. Lakukan inspeksi terhadap seluruh struktur proyek sebelum mengubah kode.
2. Pahami arsitektur, dependensi, struktur HTML, CSS, JavaScript, dan sumber data.
3. Pertahankan identitas visual yang sudah disepakati.
4. Jangan mengubah desain secara keseluruhan ketika tugas hanya meminta perbaikan komponen tertentu.
5. Gunakan kembali komponen, variabel CSS, dan fungsi yang sudah tersedia.
6. Hindari duplikasi kode.
7. Jangan memindahkan konfigurasi atau konten ke JavaScript jika seharusnya dapat dikelola melalui JSON.
8. Pastikan perubahan tidak merusak fitur yang sudah berjalan.

## Asset Versioning

Setiap kali ada perubahan pada aset JavaScript, CSS, atau JSON:

- Naikkan versi aset.
- Perbarui seluruh referensi aset terkait.
- Pastikan semua halaman HTML yang menggunakan aset tersebut ikut diperbarui.
- Perbarui referensi aset yang dipanggil melalui JavaScript.
- Gunakan satu nomor versi yang konsisten untuk seluruh aset dalam satu rilis.
- Jangan membiarkan referensi versi lama tertinggal.

## Quality Assurance

Setelah implementasi:

- Periksa console browser.
- Periksa Network untuk memastikan aset berhasil dimuat.
- Validasi JSON.
- Periksa seluruh interaksi.
- Periksa tampilan desktop dan mobile.
- Pastikan tidak ada regresi pada fitur sebelumnya.

## Reporting

Setelah pekerjaan selesai, berikan laporan:

1. File yang diubah.
2. Perubahan yang dilakukan.
3. Fitur yang ditambahkan atau diperbaiki.
4. Versi aset terbaru.
5. Hasil pengujian.
6. Masalah yang masih tersisa, jika ada.

Jangan menyatakan pekerjaan selesai jika perubahan belum diverifikasi.
