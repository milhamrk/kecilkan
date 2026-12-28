"use strict";

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const queue = [];
let busy = false;
let id = navigator.language.toLowerCase().startsWith("id");
const t = (en, ind) => id ? ind : en;
const size = bytes => bytes < 1000 ? bytes + " B" : Math.ceil(bytes / 1000) + " KB";

function render() {
  document.documentElement.lang = t("en", "id");
  $("#lang").textContent = t("ID", "EN");
  for (const element of all("[data-id]")) {
    element.dataset.en ??= element.textContent;
    element.textContent = t(element.dataset.en, element.dataset.id);
  }
  $("#hint").textContent = t("Large images may be resized to fit. ", "Dimensi bisa diperkecil agar ukuran sesuai. ") +
    ($("#format").value === "jpeg" ? t("JPG fills transparent areas with white.", "Area transparan di JPG menjadi putih.") :
      t("Transparency is preserved.", "Transparansi dipertahankan."));
  for (const button of all("[data-kb]")) button.setAttribute("aria-pressed", String(button.dataset.kb === $("#target").value));
  $(".left").classList.toggle("active", queue.length > 0);
  $("#clear").hidden = queue.length === 0;
  const done = queue.filter(item => item.output);
  $("#zip").hidden = busy || done.length < 2;
  const total = list => list.reduce((sum, file) => sum + file.size, 0);
  $("#summary").textContent = done.length + "/" + queue.length + t(" ready", " siap") +
    (done.length ? " · " + size(total(done.map(r => r.file))) + t(" to ", " menjadi ") + size(total(done.map(r => r.output.blob))) : "");
  for (const item of queue) {
    const {info, link, output, remove} = item;
    info.className = "";
    info.textContent = size(item.file.size);
    remove.disabled = busy;
    remove.setAttribute("aria-label", t("Remove ", "Hapus ") + item.file.name);
    link.hidden = !output;
    if (output) {
      info.textContent += t(" to ", " menjadi ") + size(output.blob.size) + " · " + output.width + " × " + output.height;
      if (output.blob.size > $("#target").valueAsNumber * 1000) {
        info.textContent += t(" · Over target", " · Melebihi batas");
        info.className = "warn";
      }
      link.textContent = t("Save", "Unduh");
      link.href = output.url;
      link.download = output.name;
    } else if (item.failed) {
      info.textContent = t("Cannot convert this file. Try another format or smaller image.",
        "Gagal mengonversi. Coba format lain atau gambar yang lebih kecil.");
      info.className = "warn";
    }
  }
}

function invalidate(item) {
  item.failed = false;
  if (item.output) URL.revokeObjectURL(item.output.url);
  item.output = null;
  item.link.removeAttribute("href");
}

function removeItem(item) {
  invalidate(item);
  URL.revokeObjectURL(item.preview);
  queue.splice(queue.indexOf(item), 1);
  item.row.remove();
}

function add(files) {
  if (busy || !files.length) return;
  $("#error").textContent = "";
  for (const file of files) {
    if (queue.length >= 50 || file.size > 50000000 || !["image/png","image/jpeg","image/webp"].includes(file.type)) {
      $("#error").textContent = t("Some files skipped. Choose up to 50 JPG, PNG or WebP files under 50 MB each.",
        "Ada file yang dilewati. Pilih hingga 50 JPG, PNG, atau WebP maksimal 50 MB per file.");
      continue;
    }
    const row = document.createElement("div");
    row.className = "row";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = "";
    img.loading = "lazy";
    const label = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = file.name;
    const info = document.createElement("small");
    label.append(title, info);
    const link = document.createElement("a");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>';
    row.append(img, label, link, remove);
    $("#queue").append(row);
    const item = {row, file, info, link, preview: img.src, remove};
    queue.push(item);
    remove.onclick = () => { removeItem(item); render(); };
  }
  render();
}

async function processFile(file, options) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  try {
    return await Kecilkan.encodeWithin({
      width: bitmap.width, height: bitmap.height, maxEdge: options.edge,
      limit: options.limit, quality: 0.93, lossless: options.format === "png",
    }, async (width, height, quality) => {
      if (width !== canvas.width || height !== canvas.height || !canvas.dataset.ready) {
        canvas.width = width;
        canvas.height = height;
        if (options.format === "jpeg") {
          context.fillStyle = "white";
          context.fillRect(0, 0, width, height);
        }
        context.imageSmoothingQuality = "high";
        context.drawImage(bitmap, 0, 0, width, height);
        canvas.dataset.ready = "true";
      }
      const type = "image/" + options.format;
      const blob = await new Promise(resolve => canvas.toBlob(resolve, type, quality));
      if (!blob || blob.type !== type) throw Error("Unsupported encoder");
      return blob;
    });
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 1;
  }
}

function lock(value) {
  busy = value;
  for (const control of all("button,fieldset,input,select")) control.disabled = busy;
  render();
}

function settingsChanged() {
  queue.forEach(invalidate);
  render();
}

$("#lang").onclick = () => {id = !id; render();};
$("#files").onchange = event => {add(event.target.files); event.target.value = "";};
$("#drop").onclick = () => $("#files").click();
document.ondragover = event => event.preventDefault();
document.ondrop = event => {
  event.preventDefault();
  $("#drop").classList.remove("over");
  add(event.dataTransfer.files);
};
$("#drop").ondragenter = () => $("#drop").classList.add("over");
$("#drop").ondragleave = () => $("#drop").classList.remove("over");
$("#clear").onclick = () => {
  queue.slice().forEach(removeItem);
  $("#error").textContent = "";
  render();
};
for (const btn of all("[data-kb]")) btn.onclick = () => {
  $("#target").value = btn.dataset.kb;
  settingsChanged();
};
for (const input of all("fieldset input,select")) input.oninput = settingsChanged;

$("form").onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  if (!queue.length) return $("#files").click();
  settingsChanged();
  const options = {format: $("#format").value, limit: $("#target").valueAsNumber * 1000, edge: $("#edge").valueAsNumber};
  const used = new Set();
  lock(true);
  try {
    for (const item of queue) {
      item.info.textContent = t("Compressing…", "Memproses…");
      try {
        const result = await processFile(item.file, options);
        result.name = Kecilkan.filename(item.file.name, options.format === "jpeg" ? "jpg" : options.format, used);
        result.url = URL.createObjectURL(result.blob);
        item.output = result;
      } catch {
        item.failed = true;
      }
      render();
    }
  } finally {
    lock(false);
  }
};

$("#zip").onclick = async () => {
  lock(true);
  try {
    const blob = await Kecilkan.zip(queue.map(r => r.output).filter(Boolean));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "kecilkan.zip";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    $("#error").textContent = t("ZIP failed. Download each file separately.", "ZIP gagal. Unduh tiap file secara terpisah.");
  } finally {
    lock(false);
  }
};
render();
