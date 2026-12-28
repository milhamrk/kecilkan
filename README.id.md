<p align="center"><img src="icon.svg" width="82" alt=""></p>
<h1 align="center">Kecilkan</h1>
<p align="center">Atur batas ukuran banyak gambar sekaligus di browser. Foto tetap di perangkatmu.</p>
<p align="center">
  <a href="https://github.com/milhamrk/kecilkan/actions/workflows/test.yml"><img src="https://github.com/milhamrk/kecilkan/actions/workflows/test.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/milhamrk/kecilkan/releases/latest"><img src="https://img.shields.io/github/v/release/milhamrk/kecilkan?color=4455bb" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-188565" alt="MIT"></a>
</p>
<p align="center">
  <a href="README.md">English</a> · <b>Bahasa Indonesia</b> · <a href="https://milhamrk.github.io/kecilkan/">Coba langsung</a> · <a href="https://github.com/milhamrk/kecilkan/releases/latest">Unduh</a>
</p>

![Kecilkan](preview.png)

## Formulir hanya menerima foto di bawah 200 KB?

Pilih **200 KB**, masukkan foto, lalu tekan **Kecilkan gambar**. Unduh satu per satu atau simpan semua hasil dalam ZIP. Foto asli tetap utuh.

| Kebutuhan | Pengaturan awal |
| --- | --- |
| Pasfoto | 200 KB · JPG · 1200 px |
| Foto produk | 500 KB · WebP · 1600 px |
| Tangkapan layar transparan | 1 MB · PNG · 1920 px |

## Pakai online atau offline

[Buka aplikasinya](https://milhamrk.github.io/kecilkan/) atau unduh **kecilkan-offline.zip** di [halaman rilis](https://github.com/milhamrk/kecilkan/releases/latest). Ekstrak lalu buka `index.html` langsung di browser.

- Masukkan hingga 50 gambar sekaligus. File di atas 50 MB akan dilewati.
- Ketik batas sendiri dalam KB desimal. Sisi terpanjang membatasi resolusi tanpa memperbesar gambar kecil.
- Ganti bahasa dengan tombol ID atau EN. File dengan nama sama mendapat nomor berbeda.
- Gambar diproses di perangkatmu. Aplikasi ini tidak mengunggah gambar atau menjalankan skrip pihak ketiga.

## Cara kerja

[Mesin kompresi](engine.js) mengukur hasil setiap percobaan. Untuk JPG dan WebP, aplikasi mencari kualitas tertinggi yang muat di batas ukuran. Jika masih terlalu besar, dimensi diperkecil secara proporsional. PNG hanya menyesuaikan dimensi. Peringatan akan muncul jika hasilnya masih melebihi batas.

## Batasan

Gunakan browser modern dengan Canvas dan `createImageBitmap`. Ekspor WebP bergantung pada browser. Gambar animasi menjadi gambar diam dan bagian transparan menjadi putih di JPG. Konversi dapat menghilangkan metadata, mengurangi ketajaman atau memperbesar file yang sudah optimal. Periksa dimensi dan keterbacaan sebelum mengunggah. ZIP dibatasi format ZIP32 dan memori perangkat.

## Kontribusi

Jalankan `node --test` sebelum mengirim perubahan. Untuk laporan bug, sertakan langkah reproduksi dan contoh sintetis tanpa data pribadi.

## Lisensi

[MIT](LICENSE) · Ilham Karyanto
