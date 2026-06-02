import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Preferences } from '@capacitor/preferences';

const API = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "https://spotter-cane-zebra.ngrok-free.dev/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { i18n } = useTranslation();

  useEffect(() => {
    const loadUser = async () => {
      const { value: token } = await Preferences.get({ key: 'token' });
      const { value: userData } = await Preferences.get({ key: 'user' });
      if (token && userData) {
        setUser(JSON.parse(userData));
        const lang = JSON.parse(userData).langue || 'fr';
        i18n.changeLanguage(lang);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      setLoading(false);
    };
    loadUser();
  }, [i18n]);

  const login = async (email, password) => {
    const url = `${API}/auth/login`;
    const res = await axios.post(url, { email, password });
    const { token, user } = res.data;
    await Preferences.set({ key: 'token', value: token });
    await Preferences.set({ key: 'user', value: JSON.stringify(user) });
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    i18n.changeLanguage(user.langue || 'fr');
    return user;
  };

  const register = async (data) => {
    const url = `${API}/auth/register`;
    const res = await axios.post(url, data);
    const { token, user } = res.data;
    await Preferences.set({ key: 'token', value: token });
    await Preferences.set({ key: 'user', value: JSON.stringify(user) });
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    i18n.changeLanguage(user.langue || 'fr');
    return user;
  };

  const logout = async () => {
    await Preferences.remove({ key: 'token' });
    await Preferences.remove({ key: 'user' });
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const updateProfile = async (data) => {
    const res = await axios.put(`${API}/user/profile`, data);
    const updated = { ...user, ...data };
    await Preferences.set({ key: 'user', value: JSON.stringify(updated) });
    setUser(updated);
    if (data.langue) i18n.changeLanguage(data.langue);
    return res.data;
  };

  const changePassword = async (oldPassword, newPassword) => {
    const res = await axios.put(`${API}/user/change-password`, { oldPassword, newPassword });
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};