# Ruang Jual

Website katalog penjualan sederhana menggunakan HTML, CSS, JavaScript murni, dan data produk JSON.

## Fitur

- Katalog produk dari `data/products.json`
- Grid 3 kolom di desktop dan responsif di layar kecil
- Pagination, 6 produk per halaman
- Pratinjau gambar besar menggunakan elemen dialog
- Tombol pesan menuju WhatsApp dengan template pesan otomatis
- Tidak membutuhkan framework atau proses build

## Menjalankan secara lokal

Karena browser membatasi `fetch()` dari file lokal, jalankan melalui web server. Contoh:

```bash
python3 -m http.server 8000
```

Kemudian buka http://localhost:8000.

## Konfigurasi WhatsApp

Edit `STORE_CONFIG.whatsappNumber` pada `assets/js/app.js`:

```js
const STORE_CONFIG = {
  whatsappNumber: "6281234567890",
  productsPerPage: 6
};
```

Gunakan format nomor internasional tanpa tanda `+`, spasi, atau tanda baca. Ganti nomor contoh dengan nomor WhatsApp toko yang sebenarnya.

## Mengubah katalog

Edit `data/products.json`. Setiap produk memiliki:

- `id`: ID unik
- `name`: nama produk
- `category`: kategori
- `description`: deskripsi singkat
- `price`: harga dalam rupiah (angka)
- `thumbnail`: URL gambar kartu
- `image`: URL gambar resolusi besar untuk dialog

Data yang ada saat ini hanya contoh/dummy. Ganti dengan data dan foto produk milik toko sebelum digunakan.


## Versioning aset / cache busting

Setiap kali merilis perubahan dengan memperbarui `index.html`, buat satu versi rilis baru dengan format `Ymdhis` (contoh: `20261206113045`). Gunakan nilai versi yang **sama persis** pada semua aset lokal:

1. CSS di `index.html`: `assets/css/style.css?v=VERSI`
2. JavaScript di `index.html`: `assets/js/app.js?v=VERSI`
3. JSON di `assets/js/app.js`: `data/products.json?v=VERSI` melalui `ASSET_VERSION`.

Untuk setiap rilis berikutnya, ganti nilai versi pada dua URL di `index.html` dan konstanta `ASSET_VERSION` di `assets/js/app.js`. Dengan URL baru, browser mengunduh aset versi terbaru alih-alih memakai salinan cache dari URL versi sebelumnya. Pastikan hosting/CDN juga mengizinkan `index.html` divalidasi ulang (jangan menyimpan HTML entry point dalam cache jangka panjang tanpa revalidasi), karena HTML yang masih lama belum dapat menunjuk ke versi aset yang baru.
