import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from '../types';
import { useApi } from './ApiContext';


interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { apiCall, isConfigured } = useApi();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('arwa-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('arwa-user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, pass: string): Promise<{ success: boolean; message?: string }> => {
    setLoading(true);

    // If backend is not set up, only allow the initial hardcoded admin login
    if (!isConfigured) {
        if (username === 'admin' && pass === 'Airbus@320') {
            const adminUser: User = {
                id: 'user-001',
                username: 'admin',
                role: 'admin',
                branch: 'Head Office',
                name: 'Admin User (Setup)'
            };
            localStorage.setItem('arwa-user', JSON.stringify(adminUser));
            setUser(adminUser);
            setLoading(false);
            return { success: true };
        } else {
            setLoading(false);
            return { success: false, message: "Backend not configured. Only initial admin login (admin/Airbus@320) is allowed." };
        }
    }

    // If backend is configured, use the API exclusively
    try {
        const response = await apiCall('login', { username, password: pass });
        if(response.ok && response.data) {
            localStorage.setItem('arwa-user', JSON.stringify(response.data));
            setUser(response.data);
            setLoading(false);
            return { success: true };
        } else {
            setLoading(false);
            return { success: false, message: response.error || 'Invalid credentials' };
        }
    } catch (error: any) {
        setLoading(false);
        return { success: false, message: error.message || 'An network error occurred.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('arwa-user');
  };

  if (loading && !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-xl font-semibold text-white">Loading Application...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};