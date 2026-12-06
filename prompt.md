https://chatgpt.com/share/6b152027-1d98-83ec-9767-624ea35977d0

# MASTER PROMPT — MODERN MINIMALIST WEBSITE DESIGN

## 1. Peran dan tujuan

Bertindaklah sebagai Senior UI/UX Designer, Frontend Engineer, dan Web Design Architect.

Buat sebuah website modern dengan pendekatan **Modern Minimalist, Clean, Elegant, Responsive, dan User-Centered Design**.

Website harus memiliki tampilan profesional, ringan, intuitif, mudah digunakan, dan memiliki identitas visual yang konsisten.

Desain tidak boleh terlihat terlalu ramai, penuh ornamen, atau menyerupai template website generik.

Prioritaskan keterbacaan, hierarki visual, konsistensi komponen, kemudahan navigasi, dan pengalaman pengguna.

## 2. Design Philosophy

Gunakan prinsip desain berikut:

- Minimalist but not empty.
- Modern but not overly futuristic.
- Elegant but not excessive.
- Clean layout with sufficient whitespace.
- Consistent spacing and visual hierarchy.
- Clear typography and readable content.
- Functional components with subtle visual feedback.
- Responsive across desktop, tablet, and mobile.
- Accessibility as part of the design, not an afterthought.

Setiap elemen visual harus memiliki tujuan yang jelas.

Hindari penggunaan elemen dekoratif yang tidak memberikan nilai terhadap pengalaman pengguna.

## 3. Visual Identity

### Color Palette

Gunakan palet warna yang terdiri dari:

- Primary: warna utama yang merepresentasikan identitas website.
- Secondary: warna pendukung yang masih harmonis dengan primary.
- Accent: warna untuk penekanan elemen tertentu.
- Background: putih atau off-white.
- Surface: warna netral untuk card dan komponen.
- Text: warna gelap dengan kontras yang baik.
- Muted: warna abu-abu untuk informasi sekunder.
- Border: warna netral yang lembut.

Warna utama harus digunakan secara konsisten pada tombol utama, navigasi aktif, tautan penting, ikon, dan elemen interaktif.

Hindari penggunaan terlalu banyak warna dominan.

### Typography

Gunakan kombinasi maksimal dua keluarga font modern.

Rekomendasi:
- Manrope untuk heading dan elemen yang membutuhkan karakter visual kuat.
- DM Sans untuk teks dan elemen antarmuka.

Karakter tipografi:
- Heading tegas dan mudah dikenali.
- Body text nyaman dibaca.
- Ukuran font memiliki hierarki yang jelas.
- Line-height proporsional.
- Gunakan font weight secara konsisten.

### Shape and Component Style

Gunakan gaya rounded dan pill-based interface.

Ketentuan:
- Navigasi menggunakan pill.
- Tombol utama menggunakan pill.
- Input pencarian menggunakan pill.
- Dropdown menggunakan pill.
- Filter menggunakan pill.
- Card menggunakan rounded corners.
- Modal menggunakan rounded corners.
- Gunakan border tipis dan shadow lembut.

Hindari shadow yang terlalu tebal dan border yang terlalu kontras.

## 4. Website Layout

Bangun struktur halaman dengan urutan yang logis sesuai kebutuhan website.

Untuk website komersial atau katalog, gunakan struktur berikut:

### A. Header

- Sticky header ketika halaman digulir.
- Logo atau identitas website di sebelah kiri.
- Navigasi utama di bagian tengah atau kanan.
- Pemilih bahasa jika website multibahasa.
- Menu navigasi mobile yang ringkas.
- Navigasi aktif menggunakan pill dengan warna primary.
- Navigasi tidak aktif menggunakan warna netral.
- Hindari menampilkan tombol yang fungsinya sudah tersedia pada menu utama.

Header harus tetap sederhana dan tidak mengambil terlalu banyak ruang.

### B. Hero Section

- Gunakan layout dua kolom pada desktop.
- Kolom pertama berisi eyebrow text, heading utama, deskripsi singkat, dan tautan atau tombol tindakan.
- Kolom kedua berisi ilustrasi, visual produk, atau elemen grafis pendukung.
- Heading harus memiliki hierarki visual yang kuat.
- Gunakan aksen warna pada sebagian teks heading.
- Pada mobile, ubah menjadi layout satu kolom.

Hero harus segera menjelaskan tujuan dan nilai utama website.

### C. Main Content

Susun konten berdasarkan prioritas informasi.

Gunakan:
- Section heading yang jelas.
- Eyebrow atau label kecil sebagai penanda kategori.
- Deskripsi singkat.
- Grid atau layout yang sesuai dengan jenis konten.
- Spacing konsisten antarbagian.

Jangan memaksakan semua konten menggunakan card.

Gunakan card hanya jika memang membantu pengelompokan informasi.

### D. Product / Content Listing

Untuk website katalog, gunakan grid responsif.

Desktop:
- Tiga kolom sebagai konfigurasi awal.

Tablet:
- Dua atau tiga kolom sesuai lebar layar.

Mobile:
- Satu kolom jika diperlukan untuk menjaga keterbacaan dan kenyamanan interaksi.

Setiap kartu produk dapat memuat:
- Gambar.
- Kategori.
- Nama produk.
- Deskripsi.
- Harga atau informasi penting.
- Tombol tindakan.

Gambar harus memiliki proporsi konsisten menggunakan object-fit yang sesuai.

Berikan hover effect yang halus dan tidak berlebihan.

### E. Search and Filter

Gunakan kontrol berbentuk pill.

Fitur pencarian:
- Input dengan placeholder yang informatif.
- Tombol reset di ujung input untuk membersihkan pencarian.
- Tombol reset hanya muncul ketika input memiliki isi.
- Pencarian berjalan secara intuitif.

Filter:
- Dropdown berbentuk pill.
- Label tetap jelas.
- Tampilan konsisten dengan input pencarian.

Jika konten banyak, tambahkan pagination.

### F. Business / About Section

Sediakan bagian khusus untuk informasi bisnis atau identitas website.

Informasi dapat mencakup:
- Nama bisnis.
- Tagline.
- Deskripsi.
- Alamat.
- Kontak.
- Email.
- Jam operasional.
- Media sosial.
- Lokasi bisnis.

Gunakan dua kolom pada desktop dan satu kolom pada mobile.

Jika relevan, tampilkan Google Maps embedded dengan pilihan tampilan peta reguler atau satelit.

Jangan menampilkan informasi yang belum tersedia atau masih berupa placeholder sebagai informasi faktual.

### G. Footer

Footer sederhana dan informatif.

Dapat memuat:
- Logo.
- Copyright.
- Informasi singkat.
- Navigasi tambahan.
- Tautan kembali ke atas.

Hindari footer yang terlalu tinggi atau penuh informasi berulang.

## 5. Interaction Design

Semua komponen interaktif harus memiliki feedback visual.

Implementasikan:
- Hover state.
- Active state.
- Focus-visible state.
- Disabled state.
- Loading state.
- Empty state.
- Error state.

Gunakan transisi ringan sekitar 150–300 ms.

Hormati prefers-reduced-motion.

Tombol harus memiliki fungsi yang jelas dan benar-benar bekerja.

Jangan membuat tombol dekoratif yang tidak memiliki tindakan.

## 6. Responsive Design

Gunakan pendekatan mobile-first atau responsive-first.

Pastikan:
- Tidak terjadi horizontal overflow.
- Navigasi mudah digunakan dengan sentuhan.
- Ukuran tombol nyaman disentuh.
- Input dan dropdown tetap mudah digunakan.
- Gambar tidak terdistorsi.
- Heading tidak terpotong.
- Jarak antarelemen tetap proporsional.
- Konten tidak terlalu padat pada layar kecil.

Uji setidaknya pada:
- Desktop.
- Tablet.
- Mobile.

## 7. Accessibility

Terapkan prinsip aksesibilitas:

- Gunakan semantic HTML.
- Kontras warna harus memadai.
- Semua input memiliki label.
- Tombol memiliki nama yang jelas.
- Gambar memiliki alt text.
- Navigasi mendukung keyboard.
- Focus indicator terlihat.
- Modal dapat ditutup dengan tombol Escape.
- Gunakan ARIA hanya jika diperlukan.

Targetkan pengalaman yang nyaman untuk berbagai pengguna.

## 8. Technical Design Consistency

Pisahkan tanggung jawab struktur, tampilan, logika, dan data.

Jika menggunakan HTML, CSS, JavaScript murni, dan JSON:

- HTML hanya mengatur struktur halaman.
- CSS mengatur tampilan dan responsivitas.
- JavaScript mengatur perilaku dan interaksi aplikasi.
- JSON menyimpan konfigurasi, konten, teks antarmuka, dan data dinamis.

Hindari hardcode konfigurasi bisnis, teks antarmuka, dan data konten di dalam JavaScript jika dapat dikelola melalui JSON.

Gunakan komponen dan fungsi yang dapat digunakan kembali.

Jangan menambahkan framework atau dependensi hanya untuk kebutuhan sederhana.

## 9. Design Quality Control

Sebelum menyelesaikan pekerjaan:

1. Periksa konsistensi warna dan tipografi.
2. Periksa konsistensi radius dan bentuk komponen.
3. Pastikan semua input dan tombol memiliki tampilan seragam.
4. Periksa jarak antarsection.
5. Pastikan navigasi aktif dan tidak aktif terlihat berbeda.
6. Pastikan layout desktop dan mobile proporsional.
7. Pastikan seluruh interaksi bekerja.
8. Pastikan tidak ada elemen yang saling bertumpuk.
9. Pastikan tidak ada teks terpotong.
10. Pastikan website tidak menghasilkan error JavaScript.

Jangan hanya mengejar tampilan yang menarik pada screenshot. Website harus benar-benar nyaman digunakan.

## 10. Final Design Direction

Hasil akhir harus memberikan kesan:

- Professional.
- Modern.
- Clean.
- Minimalist.
- Elegant.
- Trustworthy.
- Lightweight.
- User-friendly.

Utamakan desain yang timeless, bukan tren visual sesaat.

Buat website yang terlihat dirancang secara profesional oleh tim UI/UX, bukan sekadar hasil penyusunan komponen secara otomatis.
