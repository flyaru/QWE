import React, { useState, useEffect } from 'react';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const BillsPage: React.FC = () => {
    const [bills, setBills] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();

    const getDummyData = () => [
        { id: 'BILL001', date: '28-06-2024', supplierName: 'Saudia Airlines', total: '1100', balance: '1100', dueDate: '28-07-2024', status: 'Open' },
        { id: 'BILL002', date: '20-06-2024', supplierName: 'TBO Holidays', total: '4500', balance: '0', dueDate: '20-07-2024', status: 'Paid' },
    ];

    useEffect(() => {
        const fetchBills = async () => {
            setLoading(true);
            setError(null);
            if (!isConfigured) {
                setBills(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }
            const response = await apiCall('getData', { sheetName: 'Bills' });
            if (response.ok) {
                setBills(response.data);
            } else {
                setBills(getDummyData());
                setError(`Could not fetch data. Displaying sample data. Error: ${response.error}`);
            }
            setLoading(false);
        };
        fetchBills();
    }, [apiCall, isConfigured]);
    
    const columns = [
        { accessor: 'billNo', Header: 'Bill #' },
        { accessor: 'date', Header: 'Date' },
        { accessor: 'supplierName', Header: 'Supplier' }, // Note: Needs join
        { accessor: 'total', Header: 'Total Amount (SAR)', isNumeric: true },
        { accessor: 'balance', Header: 'Balance (SAR)', isNumeric: true },
        { accessor: 'dueDate', Header: 'Due Date' },
        { accessor: 'status', Header: 'Status', Cell: ({ value }: { value: string }) => {
            const statusColor = {
                Paid: 'bg-green-500',
                Open: 'bg-yellow-500',
                Overdue: 'bg-red-500',
            }[value] || 'bg-gray-500';
            return <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColor}`}>{value}</span>;
        }},
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">Supplier Bills</h1>
            {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={bills} isLoading={loading} />
        </div>
    );
};

export default BillsPage;