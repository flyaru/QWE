import React, { useState, useEffect } from 'react';
import { Customer } from '../types';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const CustomersPage: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();

    const getDummyData = (): Customer[] => [
        { id: 'CUST01', name: 'Fahad Corp', phone: '+966-50-123-4567', email: 'fahad@corp.com', type: 'Corporate', tags: 'VIP', totalSpend: 55000, lastActivityAt: '25-06-2024' },
        { id: 'CUST02', name: 'Ahmed Family', phone: '+966-55-987-6543', email: 'ahmed@family.com', type: 'Family', tags: 'Repeat', totalSpend: 12000, lastActivityAt: '01-07-2024' },
    ];

    useEffect(() => {
        const fetchCustomers = async () => {
            setLoading(true);
            setError(null);
            if (!isConfigured) {
                setCustomers(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }
            const response = await apiCall('getData', { sheetName: 'Customers' });
            if (response.ok) {
                setCustomers(response.data);
            } else {
                setCustomers(getDummyData());
                setError(`Could not fetch data. Displaying sample data. Error: ${response.error}`);
            }
            setLoading(false);
        };
        fetchCustomers();
    }, [apiCall, isConfigured]);

    const columns = [
        { accessor: 'id', Header: 'Customer ID' },
        { accessor: 'name', Header: 'Name' },
        { accessor: 'phone', Header: 'Phone' },
        { accessor: 'email', Header: 'Email' },
        { accessor: 'type', Header: 'Type' },
        { accessor: 'totalSpend', Header: 'Total Spend (SAR)', isNumeric: true },
        { accessor: 'lastActivityAt', Header: 'Last Activity' },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">Customers</h1>
            {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={customers} isLoading={loading} />
        </div>
    );
};

export default CustomersPage;