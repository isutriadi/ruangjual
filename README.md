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
