const canvas = document.getElementById("pdfCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
const fileInput = document.getElementById("fileInput");
const loadBtn = document.getElementById("loadBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const pageInfo = document.getElementById("pageInfo");
const zoomInfo = document.getElementById("zoomInfo");

let pdfDoc = null;
let currentPage = 1;
let currentScale = 1.0;
const MIN_SCALE = 0.25;
const MAX_SCALE = 10.0;
const SCALE_STEP = 0.15;

async function renderPage(pageNum) {
  if (!pdfDoc) return;
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: currentScale });
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const renderContext = { canvasContext: ctx, viewport: viewport };
  await page.render(renderContext).promise;
  pageInfo.textContent = `${currentPage} / ${pdfDoc.numPages}`;
  zoomInfo.textContent = `${Math.round(currentScale * 100)}%`;
}

async function loadPdf(url) {
  try {
    const loadingTask = pdfjsLib.getDocument({ url });
    pdfDoc = await loadingTask.promise;
    currentPage = 1;
    currentScale = 1.0;
    await renderPage(currentPage);
  } catch (e) {
    alert("PDF yüklenemedi. Dosya yolunu kontrol et.\n" + e.message);
  }
}

function goPrev() { if (!pdfDoc || currentPage <= 1) return; currentPage--; renderPage(currentPage); }
function goNext() { if (!pdfDoc || currentPage >= pdfDoc.numPages) return; currentPage++; renderPage(currentPage); }
function zoomIn() { if (!pdfDoc) return; currentScale = Math.min(MAX_SCALE, currentScale + SCALE_STEP); renderPage(currentPage); }
function zoomOut() { if (!pdfDoc) return; currentScale = Math.max(MIN_SCALE, currentScale - SCALE_STEP); renderPage(currentPage); }

document.getElementById("viewerContainer").addEventListener("wheel", (e) => {
  if (e.ctrlKey || e.metaKey) { e.preventDefault(); const d = Math.sign(e.deltaY); if (d < 0) zoomIn(); else zoomOut(); }
}, { passive: false });

loadBtn.addEventListener("click", () => { const url = fileInput.value.trim(); if (url) loadPdf(url); });
prevBtn.addEventListener("click", goPrev);
nextBtn.addEventListener("click", goNext);
zoomInBtn.addEventListener("click", zoomIn);
zoomOutBtn.addEventListener("click", zoomOut);
window.addEventListener("load", () => { if (fileInput.value) loadPdf(fileInput.value.trim()); });