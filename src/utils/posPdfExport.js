import dejavuRegularUrl from "dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url";
import dejavuBoldUrl from "dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url";
import bloomLifeLogoUrl from "../assets/bloomlife-logo.png";
import { buildPosPdfFilename, createPosPdfDocument } from "./posPdfCore";

export { buildPosPdfFilename, createPosPdfDocument };

let cachedAssetsPromise = null;

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function loadImageAsPngDataUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL("image/png"),
          ratio: canvas.width / Math.max(1, canvas.height)
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadBrowserPdfAssets() {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all([
      fetch(dejavuRegularUrl).then((r) => r.arrayBuffer()).then(arrayBufferToBase64),
      fetch(dejavuBoldUrl).then((r) => r.arrayBuffer()).then(arrayBufferToBase64),
      loadImageAsPngDataUrl(bloomLifeLogoUrl)
    ])
      .then(([regularB64, boldB64, logo]) => ({ regularB64, boldB64, logo }))
      .catch((err) => {
        cachedAssetsPromise = null;
        throw err;
      });
  }
  return cachedAssetsPromise;
}

export async function exportPosBillPdf(payload) {
  const assets = await loadBrowserPdfAssets();
  const doc = createPosPdfDocument(payload, assets);
  const filename = buildPosPdfFilename(payload?.billNo);
  doc.save(filename);
  return { filename, pages: doc.getNumberOfPages() };
}
