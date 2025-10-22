import React, { useState, useEffect } from 'react';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const InvoicesPage: React.FC = () => {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();

    const getDummyData = () => [
        { id: 'INV001', date: '01-07-2024', customerName: 'Fahad Corp', total: '1200', balance: '0', dueDate: '15-07-2024', status: 'Paid' },
        { id: 'INV002', date: '25-06-2024', customerName: 'Ahmed Family', total: '5000', balance: '5000', dueDate: '10-07-2024', status: 'Due' },
    ];

    useEffect(() => {
        const fetchInvoices = async () => {
            setLoading(true);
            setError(null);
            if (!isConfigured) {
                setInvoices(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }
            const response = await apiCall('getData', { sheetName: 'Invoices' });
            if (response.ok) {
                setInvoices(response.data);
            } else {
                setInvoices(getDummyData());
                setError(`Could not fetch data. Displaying sample data. Error: ${response.error}`);
            }
            setLoading(false);
        };
        fetchInvoices();
    }, [apiCall, isConfigured]);

    const columns = [
        { accessor: 'invoiceNo', Header: 'Invoice #' },
        { accessor: 'date', Header: 'Date' },
        { accessor: 'customerName', Header: 'Customer' }, // Note: This would need a join in a real DB
        { accessor: 'total', Header: 'Total Amount (SAR)', isNumeric: true },
        { accessor: 'balance', Header: 'Balance (SAR)', isNumeric: true },
        { accessor: 'dueDate', Header: 'Due Date' },
        { accessor: 'status', Header: 'Status', Cell: ({ value }: { value: string }) => {
            const statusColor = {
                Paid: 'bg-green-500',
                Due: 'bg-red-500',
                Partial: 'bg-yellow-500',
            }[value] || 'bg-gray-500';
            return <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColor}`}>{value}</span>;
        }},
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">Customer Invoices</h1>
            {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={invoices} isLoading={loading} />
        </div>
    );
};

export default InvoicesPage;