
import React from 'react';

const ReportsPage: React.FC = () => {
    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">Reports</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Sales Reports</h3>
                    <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400 space-y-1">
                        <li>DSR Summary</li>
                        <li>Profitability by Airline</li>
                        <li>Profitability by Agent</li>
                    </ul>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Financial Reports</h3>
                    <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400 space-y-1">
                        <li>VAT on Commission Report</li>
                        <li>Customer Statement</li>
                        <li>Supplier Statement</li>
                        <li>Aging Report (AR/AP)</li>
                    </ul>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">HR Reports</h3>
                    <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400 space-y-1">
                        <li>Leave Balance Report</li>
                        <li>Payroll Summary</li>
                        <li>Employee Directory</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage;
