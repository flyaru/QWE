import React, { useState, useEffect } from 'react';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const SuppliersPage: React.FC = () => {
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();

    const getDummyData = () => [
        { id: 'SUP001', name: 'Saudia Airlines', type: 'Airline', contact: 'Ali Ahmed', phone: '+966-11-123-4567', balance: '15,000' },
        { id: 'SUP002', name: 'TBO Holidays', type: 'Consolidator', contact: 'Sales Team', phone: '+971-4-987-6543', balance: '8,200' },
    ];

    useEffect(() => {
        const fetchSuppliers = async () => {
            setLoading(true);
            setError(null);
            if (!isConfigured) {
                setSuppliers(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }
            const response = await apiCall('getData', { sheetName: 'Suppliers' });
            if (response.ok) {
                setSuppliers(response.data);
            } else {
                setSuppliers(getDummyData());
                setError(`Could not fetch data. Displaying sample data. Error: ${response.error}`);
            }
            setLoading(false);
        };
        fetchSuppliers();
    }, [apiCall, isConfigured]);
    
    const columns = [
        { accessor: 'id', Header: 'Supplier ID' },
        { accessor: 'name', Header: 'Name' },
        { accessor: 'type', Header: 'Type' },
        { accessor: 'contact', Header: 'Contact Person' },
        { accessor: 'phone', Header: 'Phone' },
        { accessor: 'balance', Header: 'Outstanding Balance (SAR)', isNumeric: true },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">Suppliers</h1>
            {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={suppliers} isLoading={loading} />
        </div>
    );
};

export default SuppliersPage;