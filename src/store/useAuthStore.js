import { create } from 'zustand';
import axios from 'axios';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      set({ user: data, token: data.token, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Login failed', loading: false });
    }
  },

  signup: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/signup', userData);
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      set({ user: data, token: data.token, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Signup failed', loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  switchWorkspace: async (workspaceId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/api/auth/switch-workspace', 
        { workspaceId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        const updatedUser = { ...JSON.parse(localStorage.getItem('user')), activeWorkspace: workspaceId };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        set({ user: updatedUser });
        window.location.reload(); // Refresh to reload all data for new workspace
      }
    } catch (error) {
      console.error('Failed to switch workspace', error);
    }
  },

  syncProfile: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const { data } = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.setItem('user', JSON.stringify(data));
      set({ user: data });
    } catch (error) {
      console.error('Failed to sync profile', error);
    }
  }
}));

export default useAuthStore;
