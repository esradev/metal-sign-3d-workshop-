export function downloadDataUrlPNG(dataUrl: string, projectName: string): void {
  const slug =
    projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'furniture-render';
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${slug}-3d-view.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function triggerPrintableSpecSheet(): void {
  window.print();
}
