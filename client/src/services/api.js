import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').trim();

const apiClient = axios.create({
  baseURL: baseURL || '',
  timeout: 30000,
});

export function extractApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your connection and try again.';
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export async function fetchHealth() {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function fetchCarbonFactors() {
  const { data } = await apiClient.get('/api/carbon-factors');
  return data;
}

export async function fetchWallet() {
  const { data } = await apiClient.get('/api/wallet');
  return data;
}

export async function analyzeClothingImage(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('image', file);

  const { data } = await apiClient.post('/api/analysis', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
    onUploadProgress: (progressEvent) => {
      if (typeof onUploadProgress === 'function' && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(Math.min(100, Math.max(0, percent)));
      }
    },
  });

  return data;
}

export async function previewEcoScore({ scanId, selectedAction, items }) {
  const { data } = await apiClient.post('/api/eco-score/preview', {
    scanId,
    selectedAction,
    items,
  });
  return data;
}

export async function submitEcoScore({ scanId, selectedAction, items }) {
  const { data } = await apiClient.post('/api/eco-score', {
    scanId,
    selectedAction,
    items,
  });
  return data;
}

export async function fetchOffers() {
  const { data } = await apiClient.get('/api/offers');
  return data;
}

export async function redeemOfferById(offerId) {
  const { data } = await apiClient.post('/api/redeem', { offerId });
  return data;
}
