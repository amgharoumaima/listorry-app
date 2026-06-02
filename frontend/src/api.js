import axios from 'axios';
import { Preferences } from '@capacitor/preferences';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/api`
    : 'https://spotter-cane-zebra.ngrok-free.dev/api',
  withCredentials: false,
  headers: {
    'ngrok-skip-browser-warning': 'true'
  }
});

api.interceptors.request.use(async config => {
  const { value: token } = await Preferences.get({ key: 'token' });
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;