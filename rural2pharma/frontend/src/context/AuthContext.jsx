import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('r2p_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('r2p_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        localStorage.setItem('r2p_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('r2p_token');
        localStorage.removeItem('r2p_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, []);

  const login = async (email, password, role) => {
    const { data } = await api.post('/auth/login', { email, password, role });
    localStorage.setItem('r2p_token', data.token);
    localStorage.setItem('r2p_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const registerPatient = async (payload) => {
    const { data } = await api.post('/auth/register/patient', payload);
    localStorage.setItem('r2p_token', data.token);
    localStorage.setItem('r2p_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const registerDoctor = async (payload) => {
    const { data } = await api.post('/auth/register/doctor', payload);
    localStorage.setItem('r2p_token', data.token);
    localStorage.setItem('r2p_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('r2p_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    localStorage.removeItem('r2p_token');
    localStorage.removeItem('r2p_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        registerPatient,
        registerDoctor,
        updateUserState,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
