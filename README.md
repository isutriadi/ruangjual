# Ruang Jual

Website katalog penjualan sederhana menggunakan HTML, CSS, JavaScript murni, dan data JSON. Tidak membutuhkan framework atau proses build.

## Fitur

- Katalog produk dari JSON
- Grid 3 kolom di desktop dan responsif di layar kecil
- Pencarian berdasarkan nama dan deskripsi produk
- Filter kategori dan pagination
- Pratinjau gambar produk
- Pemesanan melalui WhatsApp
- Antarmuka bahasa Indonesia dan Inggris
- Nama, deskripsi, dan kategori produk dapat diterjemahkan

## Menjalankan secara lokal

Karena browser membatasi `fetch()` dari file lokal, jalankan melalui web server. Contoh:

```bash
python3 -m http.server 8000
```

Kemudian buka http://localhost:8000.

## Konfigurasi toko

Semua pengaturan toko berada di `data/store-config.json`. JavaScript tidak perlu diedit untuk mengubah konfigurasi.

Pengaturan yang tersedia:

- `store.name`: nama toko
- `store.whatsappNumber`: nomor WhatsApp format internasional tanpa tanda `+`, spasi, atau tanda baca
- `catalog.productsPerPage`: jumlah produk per halaman
- `localization.defaultLanguage`: bahasa awal (`id` atau `en`)
- `localization.supportedLanguages`: daftar bahasa yang tersedia
- `localization.numberLocales`: locale untuk pemformatan harga
- `commerce.currency`: kode mata uang, misalnya `IDR`
- `commerce.whatsappMessage`: template pesan WhatsApp per bahasa
- `media.fallbackImage`: gambar pengganti jika gambar produk gagal dimuat

Ganti nomor placeholder `628xxxxxxxxxx` dengan nomor WhatsApp toko yang sebenarnya.

## Bahasa dan terjemahan

Antarmuka mendukung bahasa Indonesia (`id`) dan Inggris (`en`). Pengunjung dapat mengganti bahasa melalui pemilih di header. Bahasa awal dapat diatur melalui `localization.defaultLanguage` pada `data/store-config.json`.

- `data/translations.json`: teks antarmuka, label, tombol, pesan, dan notifikasi dalam setiap bahasa.
- `data/products.json`: data produk utama dan terjemahan produk pada properti `i18n.en`.

Jika menambah bahasa baru, tambahkan kode bahasa pada `supportedLanguages`, locale angka, terjemahan antarmuka, template WhatsApp, dan terjemahan produk.

## Data katalog

Edit `data/products.json`. Setiap produk memiliki:

- `id`: ID unik
- `name`: nama produk bahasa utama
- `category`: kategori utama
- `description`: deskripsi bahasa utama
- `price`: harga sebagai angka
- `thumbnail`: URL gambar kartu
- `image`: URL gambar resolusi besar untuk dialog
- `i18n.en`: nama, deskripsi, dan kategori terjemahan bahasa Inggris

Data produk saat ini hanya contoh/dummy. Ganti dengan data dan foto produk milik toko sebelum digunakan.

## Pembagian tanggung jawab file

- `index.html`: struktur dan elemen halaman.
- `assets/css/style.css`: tampilan dan responsivitas.
- `assets/js/app.js`: logika aplikasi seperti pencarian, filter, pagination, dialog gambar, pergantian bahasa, dan pemesanan WhatsApp.
- `data/store-config.json`: konfigurasi toko dan perilaku katalog.
- `data/translations.json`: teks antarmuka multibahasa.
- `data/products.json`: katalog dan terjemahan konten produk.

Dengan pembagian ini, perubahan nomor WhatsApp, mata uang, jumlah produk per halaman, bahasa awal, teks antarmuka, dan konten produk dapat dilakukan melalui JSON tanpa mengubah logika JavaScript.

## Versioning aset / cache busting

Setiap rilis kode menggunakan satu versi bersama dengan format `Ymdhis`. Gunakan nilai yang sama pada:

1. CSS di `index.html`: `assets/css/style.css?v=VERSI`
2. JavaScript di `index.html`: `assets/js/app.js?v=VERSI`
3. JSON yang dimuat oleh JavaScript: `store-config.json`, `translations.json`, dan `products.json`, melalui konstanta `ASSET_VERSION` di `assets/js/app.js`.

Setiap kali ada perubahan pada aset atau kode, naikkan versi di referensi CSS/JavaScript pada `index.html` dan konstanta `ASSET_VERSION` di `app.js`. Pastikan hosting/CDN mengizinkan `index.html` divalidasi ulang agar browser menerima referensi versi aset terbaru.
