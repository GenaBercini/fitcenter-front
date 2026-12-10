const MAX_LADO = 1200;

export default function ajustarImagen(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("No se pudo procesar la imagen"));
          const ext = blob.type.split("/")[1];
          const nombre = file.name.replace(/\.[^.]+$/, "") + "." + ext;
          resolve(new File([blob], nombre, { type: blob.type }));
        },
        "image/webp",
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen. Probá con otra."));
    };
    img.src = url;
  });
}
