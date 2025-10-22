import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArwaLogo } from '../components/icons/ArwaLogo';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Invalid username or password.');
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-6 glassmorphic rounded-2xl shadow-lg">
        <div className="flex justify-center">
            <div className='flex flex-col items-center'>
                 <ArwaLogo className="h-16 mb-2" />
                 <h1 className="text-xl font-bold text-center text-white">Arwa Group</h1>
                 <p className="text-sm text-center text-gray-400">Integrated Business Solution</p>
            </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-bold text-gray-300 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2 border border-gray-600 bg-slate-800/50 text-white rounded mt-1 focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-300 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border border-gray-600 bg-slate-800/50 text-white rounded mt-1 focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 rounded-md text-white text-sm disabled:bg-red-800 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>
         <div className="text-xs text-center text-gray-500">
            <p>Admin Login: admin / Airbus@320</p>
         </div>
      </div>
    </div>
  );
};

export default LoginPage;