import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, FileText, Briefcase, Banknote, UserRound, Plane, CalendarClock, Ban, Wallet, FileWarning } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { KpiCardData } from '../types';

const KpiCard: React.FC<{ data: KpiCardData }> = ({ data }) => {
    const { t } = useI18n();
    return (
        <div className="glassmorphic rounded-lg shadow p-5 flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400">{t(data.title)}</p>
                <p className="text-2xl font-bold text-gray-200">{data.value}</p>
                 {data.change && (
                    <p className={`text-xs mt-1 ${data.changeType === 'increase' ? 'text-green-400' : 'text-red-400'}`}>
                        {data.change}
                    </p>
                )}
            </div>
            <div className="bg-red-900/50 p-3 rounded-full">
                <data.icon className="h-6 w-6 text-red-400" />
            </div>
        </div>
    )
};


const DashboardPage: React.FC = () => {
    const { t } = useI18n();

  const kpiData: KpiCardData[] = [
    { title: 'today_sales', value: 'SAR 12,450', change: '+5% vs yesterday', changeType: 'increase', icon: DollarSign },
    { title: 'mtd_sales', value: 'SAR 150,800', change: '+12% vs last month', changeType: 'increase', icon: CalendarClock },
    { title: 'net_profit', value: 'SAR 22,300', icon: Banknote },
    { title: 'vat_on_commission', value: 'SAR 3,345', icon: FileText },
    { title: 'unpaid_invoices', value: 'SAR 45,120', change: '12 invoices', changeType: 'decrease', icon: Wallet },
    { title: 'outstanding_bills', value: 'SAR 31,500', icon: Ban },
    { title: 'pending_refunds', value: 'SAR 2,500', icon: Briefcase },
    { title: 'visa_cases', value: '8', icon: UserRound },
    { title: 'pending_leaves', value: '3', icon: CalendarClock },
    { title: 'expiring_ids', value: '5', change: 'in next 30 days', changeType: 'decrease', icon: FileWarning },
  ];

  const airlineSalesData = [
    { name: 'Saudia', sales: 4000 }, { name: 'Flynas', sales: 3000 }, { name: 'Emirates', sales: 2000 },
    { name: 'Qatar', sales: 2780 }, { name: 'Etihad', sales: 1890 }, { name: 'Flyadeal', sales: 2390 },
  ];
  
  const serviceTypeData = [
    { name: 'Tickets', value: 400 }, { name: 'Hotels', value: 300 },
    { name: 'Packages', value: 300 }, { name: 'Visa', value: 200 },
  ];

  const COLORS = ['#C00000', '#003366', '#FFBB28', '#FF8042'];

  return (
    <div>
        <h1 className="text-2xl font-semibold text-gray-200 mb-6">{t('dashboard')}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {kpiData.map(kpi => <KpiCard key={kpi.title} data={kpi} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <div className="glassmorphic p-6 rounded-lg shadow">
                 <h2 className="text-lg font-semibold text-gray-300 mb-4">Sales by Airline</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={airlineSalesData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.2)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)"/>
                        <YAxis stroke="rgba(255,255,255,0.7)"/>
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(30,41,59,0.8)', border: '1px solid rgba(255,255,255,0.2)' }} />
                        <Legend wrapperStyle={{color: '#fff'}}/>
                        <Bar dataKey="sales" fill="#C00000" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="glassmorphic p-6 rounded-lg shadow">
                <h2 className="text-lg font-semibold text-gray-300 mb-4">Sales by Service Type</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie data={serviceTypeData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label>
                            {serviceTypeData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                         <Tooltip contentStyle={{ backgroundColor: 'rgba(30,41,59,0.8)', border: '1px solid rgba(255,255,255,0.2)' }} />
                        <Legend wrapperStyle={{color: '#fff'}}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    </div>
  );
};

export default DashboardPage;