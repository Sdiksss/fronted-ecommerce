export function safeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('http://res.cloudinary.com/')) {
    return url.replace('http://', 'https://');
  }
  return url;
}
