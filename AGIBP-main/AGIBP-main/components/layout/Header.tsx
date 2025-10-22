import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { LogOut, Menu, Sun, Moon, Globe } from 'lucide-react';
import { ArwaLogo } from '../icons/ArwaLogo';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useI18n();
  const [isDark, setIsDark] = React.useState(document.documentElement.classList.contains('dark'));
  
  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };
  
  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="flex items-center justify-between px-6 py-2 glassmorphic sticky top-0 z-10">
      <div className="flex items-center">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-300 focus:outline-none lg:hidden">
          <Menu className="h-6 w-6" />
        </button>
        <div className="relative mx-4 lg:mx-0">
          <ArwaLogo className="h-10" />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="text-right hidden sm:block">
            <p className="font-semibold text-gray-200">{user?.name}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role} - {user?.branch}</p>
        </div>
        
        <button onClick={toggleLanguage} className="p-2 rounded-full hover:bg-white/20 transition-colors">
            <Globe className="h-5 w-5 text-gray-300"/>
        </button>

        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/20 transition-colors">
            {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-300" />}
        </button>

        <button onClick={logout} className="flex items-center space-x-2 p-2 rounded-md hover:bg-red-800/50 text-red-300 transition-colors">
          <LogOut className="h-5 w-5" />
          <span className="hidden sm:inline">{t('logout')}</span>
        </button>
      </div>
    </header>
  );
};

export default Header;