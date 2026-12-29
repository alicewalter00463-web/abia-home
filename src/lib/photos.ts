// Redrawing a photo drops hidden data such as the GPS location where it was taken.
export async function cleanPhoto(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Photo could not be read"))), "image/jpeg", 0.85),
  );
}

const TABS = ["Overview", "My properties", "Add property"] as const;
type Tab = (typeof TABS)[number];
