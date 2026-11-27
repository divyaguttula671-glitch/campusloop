import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from cookie on mount
  const checkAuth = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      if (res.success && res.user) {
        setUser(res.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      // User not authenticated; silent fallback
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success) {
        setUser(res.user);
        toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
        return { success: true };
      }
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
      return { success: false, error: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.success) {
        setUser(res.user);
        toast.success('Account created successfully! Welcome to CampusLoop.');
        return { success: true };
      }
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      toast.success('Logged out successfully.');
    } catch (err) {
      setUser(null);
    }
  };

  const updateProfile = async (formData) => {
    try {
      const res = await api.patch('/users/me', formData);
      if (res.success) {
        setUser(res.user);
        toast.success('Profile updated successfully!');
        return { success: true };
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
      return { success: false, error: err.message };
    }
  };

  const refreshUser = async () => {
    await checkAuth();
  };

  // Convenient 1-click test credentials for live demos and grading
  const demoLogin = async (role = 'student') => {
    if (role === 'admin') {
      return login('admin@campusloop.edu', 'AdminPassword123!');
    }
    return login('aarav.sharma@campusloop.edu', 'StudentPassword123!');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
        demoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
