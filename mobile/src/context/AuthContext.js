// Global Authentication & User State Context
import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiRequest, setAuthSession, clearAuthSession, getStoredSession } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [mistriProfile, setMistriProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load existing session on startup
  useEffect(() => {
    async function loadSession() {
      try {
        const session = await getStoredSession();
        if (session && session.token) {
          setToken(session.token);
          setUser(session.user);
          setMistriProfile(session.mistriProfile);
          // Unlock app UI immediately using locally cached credentials (instant cold start)
          setLoading(false);

          // Verify & refresh profile with backend silently in background
          try {
            const data = await apiRequest('/api/auth/me', {
              headers: { Authorization: `Bearer ${session.token}` },
            });
            if (data.user) {
              setUser(data.user);
              setMistriProfile(data.mistriProfile);
              await setAuthSession(session.token, data.user, data.mistriProfile);
            }
          } catch (e) {
            console.log('Session refresh error (token may have expired):', e.message);
          }
          return;
        }
      } catch (err) {
        console.error('Failed to load session:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, []);

  // Login handler
  const login = async (identifier, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });

    setToken(data.token);
    setUser(data.user);
    setMistriProfile(data.mistriProfile || null);
    await setAuthSession(data.token, data.user, data.mistriProfile);
    return data;
  };

  // Register handler
  const register = async (registrationData) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(registrationData),
    });

    setToken(data.token);
    setUser(data.user);
    setMistriProfile(data.mistriProfile || null);
    await setAuthSession(data.token, data.user, data.mistriProfile);
    return data;
  };

  // Logout handler
  const logout = async () => {
    await clearAuthSession();
    setUser(null);
    setMistriProfile(null);
    setToken(null);
  };

  // Delete own account handler
  const deleteAccount = async () => {
    try {
      const data = await apiRequest('/api/auth/account', {
        method: 'DELETE',
      });
      await logout();
      return data;
    } catch (err) {
      console.error('Delete account error:', err);
      throw err;
    }
  };

  // Update Mistri Profile
  const updateMistriProfile = async (updateData) => {
    const data = await apiRequest('/api/mistris/me', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });

    if (data.profile) {
      setMistriProfile(data.profile);
      if (user) {
        const updatedUser = {
          ...user,
          name: data.profile.name || user.name,
          phone: data.profile.phone || user.phone,
        };
        setUser(updatedUser);
        await setAuthSession(token, updatedUser, data.profile);
      }
    }
    return data;
  };

  // Update User Profile
  const updateUserProfile = async (updateData) => {
    const data = await apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });

    if (data.user) {
      setUser(data.user);
      if (data.mistriProfile) {
        setMistriProfile(data.mistriProfile);
      }
      await setAuthSession(token, data.user, data.mistriProfile || mistriProfile);
    }
    return data;
  };

  // Forgot password: Request OTP
  const requestPasswordOtp = async (identifier) => {
    return await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  };

  // Forgot password: Verify OTP
  const verifyPasswordOtp = async (identifier, otp) => {
    return await apiRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier, otp }),
    });
  };

  // Forgot password: Reset Password
  const resetPassword = async (identifier, otp, newPassword) => {
    return await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, otp, newPassword }),
    });
  };

  const refreshUserData = async () => {
    if (!token) return;
    try {
      const data = await apiRequest('/api/auth/me');
      if (data.user) {
        setUser(data.user);
        setMistriProfile(data.mistriProfile);
        await setAuthSession(token, data.user, data.mistriProfile);
      }
    } catch (e) {
      console.warn('Failed to refresh user data:', e.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        mistriProfile,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isMistri: user?.role === 'mistri' || user?.role === 'agent',
        isAgent: user?.role === 'agent',
        login,
        register,
        logout,
        deleteAccount,
        updateMistriProfile,
        updateUserProfile,
        requestPasswordOtp,
        verifyPasswordOtp,
        resetPassword,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
