import React, { useState, useEffect } from 'react';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const HrPage: React.FC = () => {
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();

    const getDummyData = () => [
        { id: 'EMP001', fullName: 'Admin User', role: 'admin', branch: 'Head Office', phone: '+966-5X-XXX-XXXX', isActive: true },
        { id: 'EMP002', fullName: 'Sales Agent', role: 'agent', branch: 'Riyadh Branch', phone: '+966-5X-XXX-XXXX', isActive: true },
    ];

    useEffect(() => {
        const fetchEmployees = async () => {
            setLoading(true);
            setError(null);
            if (!isConfigured) {
                setEmployees(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }
            const response = await apiCall('getData', { sheetName: 'Employees' });
            if (response.ok) {
                setEmployees(response.data);
            } else {
                setEmployees(getDummyData());
                setError(`Could not fetch data. Displaying sample data. Error: ${response.error}`);
            }
            setLoading(false);
        };
        fetchEmployees();
    }, [apiCall, isConfigured]);

    const columns = [
        { accessor: 'id', Header: 'Employee ID' },
        { accessor: 'fullName', Header: 'Name' },
        { accessor: 'role', Header: 'Role' },
        { accessor: 'branch', Header: 'Branch' },
        { accessor: 'phone', Header: 'Phone' },
        { accessor: 'isActive', Header: 'Status', Cell: ({ value }: { value: boolean }) => {
            const statusText = value ? 'Active' : 'Inactive';
            const statusColor = value ? 'bg-green-500' : 'bg-red-500';
            return <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColor}`}>{statusText}</span>;
        }},
    ];


    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">HR Management</h1>
            <p className="text-gray-400 mb-6">Manage employees, leaves, payroll, and assets.</p>
            {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={employees} isLoading={loading}/>
        </div>
    );
};

export default HrPage;