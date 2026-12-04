/**
 * Triggers browser print dialog for generated HTML without using window.open().
 * Falls back to direct .html download if printing is blocked or fails.
 */
export function printHtmlSafely(htmlContent: string, fallbackFilename?: string): void {
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      if (fallbackFilename) downloadHtmlSafely(htmlContent, fallbackFilename);
      return;
    }

    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        if (fallbackFilename) downloadHtmlSafely(htmlContent, fallbackFilename);
      }
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 2000);
    }, 350);
  } catch {
    if (fallbackFilename) downloadHtmlSafely(htmlContent, fallbackFilename);
  }
}

export function downloadHtmlSafely(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
