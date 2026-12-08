
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://10.0.2.2:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('access_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const loginUser = async (email, password) => {
  const response = await api.post('/accounts/login/', {
    email,
    password,
  });

  if (response.data.access) {
    await AsyncStorage.setItem('access_token', response.data.access);
  }

  if (response.data.refresh) {
    await AsyncStorage.setItem('refresh_token', response.data.refresh);
  }

  return response.data;
};

export const registerUser = async (data) => {
  return api.post('/accounts/register/', data);
};

export const logoutUser = async () => {
  await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
};

export const getProfile = async () => {
  const response = await api.get('/accounts/profile/');
  return response.data;
};

export const getStudents = async () => {
  const response = await api.get('/students/');
  return response.data;
};

export const createStudent = async (data) => {
  const response = await api.post('/students/', data);
  return response.data;
};

export const updateStudent = async (id, data) => {
  const response = await api.put(`/students/${id}/`, data);
  return response.data;
};

export const deleteStudent = async (id) => {
  return api.delete(`/students/${id}/`);
};

export const getTasks = async () => {
  const response = await api.get('/tasks/');
  return response.data;
};

export const createTask = async (data) => {
  const response = await api.post('/tasks/', data);
  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await api.put(`/tasks/${id}/`, data);
  return response.data;
};

export const deleteTask = async (id) => {
  return api.delete(`/tasks/${id}/`);
};

export default api;
