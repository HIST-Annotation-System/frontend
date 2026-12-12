/** Offer a blob to the user as a file download. */
export const saveBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // HACK: revoking synchronously can cancel the download in some browsers. Remove when: none of the supported
  // browsers do.
  setTimeout(() => URL.revokeObjectURL(url), 0);
};
