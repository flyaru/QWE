import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useI18n } from '../../context/I18nContext';
import { useApi } from '../../context/ApiContext';
import { AlertTriangle } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { dir } = useI18n();
  const { isConfigured } = useApi();

  return (
    <div className={`flex h-screen ${dir === 'rtl' ? 'rtl' : 'ltr'}`}>
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {!isConfigured && (
            <div className="bg-yellow-500 text-black p-3 text-center text-sm font-semibold flex items-center justify-center space-x-2 z-10">
                <AlertTriangle className="h-5 w-5" />
                <span>
                    Backend URL is not configured. The app will use sample data. Please go to{' '}
                    <Link to="/settings" className="font-bold underline hover:text-yellow-900">
                        Settings
                    </Link>{' '}
                    to set it up.
                </span>
            </div>
        )}

        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <div className="container mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
