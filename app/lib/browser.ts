export function downloadFile(content: BlobPart, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Ouvre un lien dans un nouvel onglet, ou à la place de la page si le navigateur bloque l'ouverture. */
export function openInNewTab(url: string) {
  // Avec l'option « noopener », window.open renvoie null même quand l'onglet s'est ouvert
  const opened = window.open(url, '_blank');
  if (opened) opened.opener = null;
  else window.location.assign(url);
}

export function copyToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => copyWithSelection(text));
    return;
  }
  copyWithSelection(text);
}

/** Pour les navigateurs intégrés aux applications, qui refusent souvent l'accès au presse-papiers. */
function copyWithSelection(text: string) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

/** Le visiteur a demandé à son système de limiter les animations. */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
