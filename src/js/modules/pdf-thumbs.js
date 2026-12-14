// Gambar halaman pertama sertifikat PDF ke <canvas data-pdf="...">.
// pdf.js baru dimuat bila halaman memang punya thumbnail PDF.
export async function renderPdfThumbnails() {
  const canvases = document.querySelectorAll("canvas[data-pdf]");
  if (!canvases.length) return;

  const [pdfjs, { default: workerSrc }] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  canvases.forEach(async (canvas) => {
    try {
      const pdf = await pdfjs.getDocument(canvas.dataset.pdf).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
    } catch (err) {
      console.error(`Gagal memuat ${canvas.dataset.pdf}`, err);
    }
  });
}
