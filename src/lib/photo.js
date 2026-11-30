// Resize + compress a customer photo in the browser before it is sent to the API.
// Shared by the admin testimonial editor and the public review form.
export async function prepareTestimonialPhoto(file) {
  if (!file) return '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Gunakan foto JPG, PNG, atau WEBP.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5 MB.');
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Foto tidak dapat dibaca.'));
      element.src = objectUrl;
    });
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Browser tidak mendukung pemrosesan foto.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    let byteLength = Math.ceil((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
    if (byteLength > 700 * 1024) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.62);
      byteLength = Math.ceil((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
    }
    if (byteLength > 700 * 1024) throw new Error('Foto terlalu besar setelah dikompres. Pilih foto lain.');
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
