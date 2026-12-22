export function formatKgExact(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return '0.00';
  }
  return Number.isInteger(num) ? `${num}.0` : num.toFixed(2).replace(/0$/, '');
}

export function formatBytes(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) {
    return '0 KB';
  }
  if (num < 1024 * 1024) {
    return `${Math.max(1, Math.round(num / 1024))} KB`;
  }
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimestamp(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

export function validateClientImageFile(file) {
  if (!file) {
    return 'Please select an image file first.';
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ALLOWED_IMAGE_MIME_TYPES.includes((file.type || '').toLowerCase());

  if (!hasValidExt || !hasValidMime) {
    return 'Unsupported format. Please choose a JPG, JPEG, PNG, or WEBP image.';
  }

  if (file.size === 0) {
    return 'The selected file is empty. Please choose a valid image.';
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return `Image is too large (${formatBytes(file.size)}). Maximum allowed size is 5 MB.`;
  }

  return null;
}
