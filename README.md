<p align="center"><img src="icon.svg" width="82" alt=""></p>
<h1 align="center">Kecilkan</h1>
<p align="center">Resize a whole batch of images to fit an upload limit. Everything runs in your browser.</p>
<p align="center">
  <a href="https://github.com/milhamrk/kecilkan/actions/workflows/test.yml"><img src="https://github.com/milhamrk/kecilkan/actions/workflows/test.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/milhamrk/kecilkan/releases/latest"><img src="https://img.shields.io/github/v/release/milhamrk/kecilkan?color=4455bb" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-188565" alt="MIT"></a>
</p>
<p align="center">
  <b>English</b> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="https://milhamrk.github.io/kecilkan/">Live demo</a> · <a href="https://github.com/milhamrk/kecilkan/releases/latest">Download</a>
</p>

![Kecilkan](preview.png)

## My form only accepts files under 200 KB

Pick **200 KB**, add your photos, then press **Compress images**. Download individual files or save the whole batch as a ZIP. The original files stay untouched.

| Use case | Try these settings |
| --- | --- |
| Application photo | 200 KB · JPG · 1200 px |
| Product images | 500 KB · WebP · 1600 px |
| Screenshot with transparency | 1 MB · PNG · 1920 px |

## Run online or offline

[Open the app](https://milhamrk.github.io/kecilkan/) or grab **kecilkan-offline.zip** from [Releases](https://github.com/milhamrk/kecilkan/releases/latest). Extract the archive and double-click `index.html`. No server, account, package manager or browser extension is required.

- Drop up to 50 images per batch. Files over 50 MB are skipped.
- Set a custom limit in decimal KB. The longest edge is a ceiling and smaller inputs keep their dimensions when possible.
- Switch between English and Indonesian. Downloaded filenames get a suffix and duplicates are numbered.
- Photo processing happens on your device using browser APIs. There are no analytics, upload endpoints or third-party scripts.

## How it reaches the target

[The encoder](engine.js) measures the actual output size. For JPG and WebP it searches for the highest quality that fits at the current dimensions. If necessary, it reduces both dimensions proportionally and tries again. PNG skips the quality search. A warning appears if the best result still exceeds the cap.

## Limits

Use a recent browser with Canvas and `createImageBitmap`. WebP export varies by browser. Animated inputs yield a still image. JPG uses white behind transparent pixels. Re-encoding can remove metadata, reduce detail or enlarge an already optimized file. Check legibility and dimensions before submitting a photo. ZIP downloads are limited to ZIP32 and available memory.

## Contributing

Run `node --test` before opening a pull request. For bug reports, include steps to reproduce and a synthetic example free of personal data.

## License

[MIT](LICENSE) · Ilham Karyanto
