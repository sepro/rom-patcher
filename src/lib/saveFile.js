export function saveFile(bytes, fileName) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers start the download after the click has been handled
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
