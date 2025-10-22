import React, { createContext, useState, useContext, useEffect } from 'react';

type Language = 'en' | 'ar';
type Direction = 'ltr' | 'rtl';

interface I18nContextType {
  lang: Language;
  dir: Direction;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    dsr: 'DSRs',
    customers: 'Customers',
    suppliers: 'Suppliers',
    invoices: 'Invoices',
    bills: 'Bills',
    hr: 'HR',
    attendance: 'Attendance',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Logout',
    today_sales: "Today's Sales",
    mtd_sales: "MTD Sales",
    net_profit: "Net Profit",
    vat_on_commission: "VAT on Commission",
    unpaid_invoices: "Unpaid Invoices",
    outstanding_bills: "Outstanding Bills",
    pending_refunds: "Pending Refunds",
    visa_cases: "Visa Cases",
    pending_leaves: "Pending Leaves",
    expiring_ids: "Expiring IDs",
    clock_in: 'Clock In',
    clock_out: 'Clock Out',
    you_are_clocked_in: 'You are clocked in.',
    you_are_clocked_out: 'You are clocked out.',
  },
  ar: {
    dashboard: 'لوحة التحكم',
    dsr: 'تقارير المبيعات اليومية',
    customers: 'العملاء',
    suppliers: 'الموردون',
    invoices: 'الفواتير',
    bills: 'فواتير الموردين',
    hr: 'الموارد البشرية',
    attendance: 'الحضور والانصراف',
    reports: 'التقارير',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    today_sales: "مبيعات اليوم",
    mtd_sales: "المبيعات الشهرية",
    net_profit: "صافي الربح",
    vat_on_commission: "ضريبة القيمة المضافة على العمولة",
    unpaid_invoices: "فواتير غير مدفوعة",
    outstanding_bills: "فواتير الموردين المستحقة",
    pending_refunds: "المبالغ المستردة المعلقة",
    visa_cases: "حالات التأشيرات",
    pending_leaves: "الإجازات المعلقة",
    expiring_ids: "الهويات المنتهية",
    clock_in: 'تسجيل الدخول',
    clock_out: 'تسجيل الخروج',
    you_are_clocked_in: 'لقد سجلت دخولك.',
    you_are_clocked_out: 'لقد سجلت خروجك.',
  },
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('en');
  const [dir, setDir] = useState<Direction>('ltr');

  useEffect(() => {
    const direction = lang === 'ar' ? 'rtl' : 'ltr';
    setDir(direction);
    document.documentElement.lang = lang;
    document.documentElement.dir = direction;
  }, [lang]);
  
  const setLang = (newLang: Language) => {
    setLangState(newLang);
  };

  const t = (key: string): string => {
    return translations[lang][key] || key;
  };

  return (
    <I18nContext.Provider value={{ lang, dir, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};