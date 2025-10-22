import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { LayoutDashboard, FileText, Users, Building, Receipt, HandCoins, UserCheck, BarChart, Settings, Clock } from 'lucide-react';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const navLinks = [
  { to: '/dashboard', labelKey: 'dashboard', icon: LayoutDashboard, roles: ['admin', 'agent', 'supervisor', 'accountant'] },
  { to: '/dsr', labelKey: 'dsr', icon: FileText, roles: ['admin', 'agent', 'supervisor', 'accountant'] },
  { to: '/customers', labelKey: 'customers', icon: Users, roles: ['admin', 'agent', 'supervisor', 'accountant'] },
  { to: '/suppliers', labelKey: 'suppliers', icon: Building, roles: ['admin', 'supervisor', 'accountant'] },
  { to: '/invoices', labelKey: 'invoices', icon: Receipt, roles: ['admin', 'accountant'] },
  { to: '/bills', labelKey: 'bills', icon: HandCoins, roles: ['admin', 'accountant'] },
  { to: '/hr', labelKey: 'hr', icon: UserCheck, roles: ['admin', 'supervisor'] },
  { to: '/attendance', labelKey: 'attendance', icon: Clock, roles: ['admin', 'agent', 'supervisor'] },
  { to: '/reports', labelKey: 'reports', icon: BarChart, roles: ['admin', 'supervisor', 'accountant'] },
  { to: '/settings', labelKey: 'settings', icon: Settings, roles: ['admin'] },
];

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { t, dir } = useI18n();
  const { user } = useAuth();
  
  const userRole = user?.role as UserRole;

  const accessibleLinks = navLinks.filter(link => link.roles.includes(userRole));

  return (
    <>
      <div className={`fixed inset-0 z-20 bg-black opacity-50 transition-opacity lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`} onClick={() => setSidebarOpen(false)}></div>
      <div className={`fixed inset-y-0 z-30 flex flex-col w-64 glassmorphic transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : (dir === 'rtl' ? 'translate-x-full' : '-translate-x-full')}`}>
        <div className="flex items-center justify-center p-4 border-b border-white/20">
          <div className='flex flex-col items-center'>
            <span className="text-white text-xl font-bold">Arwa Group</span>
            <span className="text-xs text-gray-400 text-center">Integrated Business Solution<br/>(Developed by Arwa Tech)</span>
          </div>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-2 overflow-y-auto">
          {accessibleLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 text-gray-300 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-white/10'
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <link.icon className={`h-5 w-5 ${dir === 'rtl' ? 'ml-3' : 'mr-3'}`} />
              <span>{t(link.labelKey)}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;