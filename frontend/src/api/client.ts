import axios from 'axios';
import Constants from 'expo-constants';

const client = axios.create({
  baseURL: process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000/api',
});

// Add interceptor for auth token if needed
// client.interceptors.request.use(...)

export default client;
