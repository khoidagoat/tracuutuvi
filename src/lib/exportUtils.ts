'use client';

import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

function slugifyFileName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export async function exportElementToPng(element: HTMLElement, personName: string, filePrefix = 'la-so-tu-vi'): Promise<void> {
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: getComputedStyle(element).backgroundColor,
    cacheBust: true,
  });

  const link = document.createElement('a');
  const slug = slugifyFileName(personName || 'duong-so') || 'duong-so';
  link.download = `${filePrefix}-${slug}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportReportContainerToPdf(
  container: HTMLElement,
  personName: string
): Promise<void> {
  const blocks = Array.from(container.querySelectorAll<HTMLElement>('[data-pdf-block]'));
  if (blocks.length === 0) {
    throw new Error('Không tìm thấy nội dung báo cáo để xuất PDF.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const marginX = 12;
  const marginTop = 12;
  const marginBottom = 14;
  const contentWidth = pageWidth - marginX * 2;
  const usableHeight = pageHeight - marginTop - marginBottom;

  const backgroundColor = getComputedStyle(container).backgroundColor;
  const channels = backgroundColor.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [253, 251, 247];
  const fillPage = () => {
    pdf.setFillColor(channels[0], channels[1], channels[2]);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  };
  fillPage();
  let cursorY = marginTop;

  for (const block of blocks) {
    const dataUrl = await toPng(block, {
      pixelRatio: 2,
      backgroundColor,
      cacheBust: true,
    });

    const blockW = Math.max(1, block.offsetWidth);
    const blockH = Math.max(1, block.offsetHeight);
    let imgHeightMm = (blockH / blockW) * contentWidth;
    let drawWidthMm = contentWidth;

    // Scale down slightly only if a single block itself exceeds 1 full A4 page
    if (imgHeightMm > usableHeight) {
      const ratio = usableHeight / imgHeightMm;
      imgHeightMm = usableHeight;
      drawWidthMm = contentWidth * ratio;
    }

    // Never split a block across pages: move to a new page cleanly before drawing
    if (cursorY > marginTop && cursorY + imgHeightMm > pageHeight - marginBottom) {
      pdf.addPage();
      fillPage();
      cursorY = marginTop;
    }

    const offsetX = marginX + (contentWidth - drawWidthMm) / 2;
    pdf.addImage(dataUrl, 'PNG', offsetX, cursorY, drawWidthMm, imgHeightMm, undefined, 'FAST');
    cursorY += imgHeightMm + 4;
  }

  // Add clean page numbering footer on every page
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8.5);
    pdf.setTextColor(container.dataset.chartTheme === 'dark' ? '#b9c4d5' : '#78716c');
    pdf.text(
      `Huyen Co Tu Vi  |  Trang ${i} / ${totalPages}`,
      pageWidth / 2,
      pageHeight - 6,
      { align: 'center' }
    );
  }

  const slug = slugifyFileName(personName || 'duong-so') || 'duong-so';
  pdf.save(`bao-cao-tu-vi-${slug}.pdf`);
}
