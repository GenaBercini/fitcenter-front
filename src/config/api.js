export const API_URL = import.meta.env.VITE_API_URL || "https://fitcenter-back-ay1a.onrender.com";

export const getImageUrl = (img) => {
  if (!img) return "";
  if (/^(https?:|blob:|data:)/.test(img)) return img;
  return `${API_URL}/uploads/${img}`;
};

export default API_URL;