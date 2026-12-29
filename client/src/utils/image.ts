type ImageOptions = {
  url: string;
  width: number;
};

// Ask Cloudinary for a smaller image in a modern format; other links stay as they are
export function getOptimizedImage({ url, width }: ImageOptions) {
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  return url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
