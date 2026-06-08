import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export async function exportElementAsPng(
  element: HTMLElement,
  filename: string,
  maxSize = 1048576
): Promise<{ blob: Blob; size: number; scale: number; withinLimit: boolean }> {
  const normalizedFilename = filename.endsWith('.png') ? filename : `${filename}.png`;
  const scales = [1.5, 1, 0.75, 0.5];
  let lastBlob: Blob | null = null;
  let lastScale = scales[scales.length - 1];

  for (const scale of scales) {
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale,
      useCORS: true,
      logging: false,
    });

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      throw new Error('Gagal membuat file PNG dari elemen.');
    }

    lastBlob = blob;
    lastScale = scale;

    if (blob.size <= maxSize || scale === scales[scales.length - 1]) {
      downloadBlob(blob, normalizedFilename);
      return {
        blob,
        size: blob.size,
        scale,
        withinLimit: blob.size <= maxSize,
      };
    }
  }

  return {
    blob: lastBlob!,
    size: lastBlob!.size,
    scale: lastScale,
    withinLimit: lastBlob!.size <= maxSize,
  };
}

export async function exportElementAsPdf(
  element: HTMLElement,
  filename: string,
  maxSize = 1048576
): Promise<{ blob: Blob; size: number; withinLimit: boolean }> {
  const normalizedFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  const qualitySteps = [0.9, 0.8, 0.7, 0.6];
  let lastBlob: Blob | null = null;

  for (const quality of qualitySteps) {
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 1,
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', quality);
    const pdf = new jsPDF({ unit: 'px', format: [canvas.width, canvas.height] });
    pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);

    const blob = pdf.output('blob');
    if (!blob) {
      throw new Error('Gagal membuat file PDF dari elemen.');
    }

    lastBlob = blob;
    if (blob.size <= maxSize || quality === qualitySteps[qualitySteps.length - 1]) {
      downloadBlob(blob, normalizedFilename);
      return {
        blob,
        size: blob.size,
        withinLimit: blob.size <= maxSize,
      };
    }
  }

  return {
    blob: lastBlob!,
    size: lastBlob!.size,
    withinLimit: lastBlob!.size <= maxSize,
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function classNames(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}
