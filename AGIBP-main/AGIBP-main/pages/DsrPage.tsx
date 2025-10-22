import React, { useState, useEffect } from 'react';
import { Dsr } from '../types';
import DataTable from '../components/common/DataTable';
import { useApi } from '../context/ApiContext';

const DsrPage: React.FC = () => {
    const [dsrs, setDsrs] = useState<Dsr[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { apiCall, isConfigured } = useApi();
    
    const getDummyData = (): Dsr[] => [
        { id: 'DSR001', date: '01-07-2024', branch: 'Riyadh Branch', agentUsername: 'agent', customerId: 'CUST01', customerName: 'Fahad Corp', serviceType: 'Ticket', airline: 'SV', supplier: 'GDS', pnr: 'ABCXYZ', ticketNo: '0651234567890', route: 'RUH-JED', sellingFare: 1200, netFare: 1100, commission: 100, vatOnCommission: 15, paymentMethod: 'Card', status: 'approved' },
        { id: 'DSR002', date: '01-07-2024', branch: 'Riyadh Branch', agentUsername: 'agent', customerId: 'CUST02', customerName: 'Ahmed Family', serviceType: 'Package', airline: '', supplier: 'TBO', pnr: 'PKG54321', ticketNo: '', route: 'Dubai 5 nights', sellingFare: 5000, netFare: 4500, commission: 500, vatOnCommission: 75, paymentMethod: 'Bank Transfer', status: 'submitted' },
    ];

    useEffect(() => {
        const fetchDsrs = async () => {
            setLoading(true);
            setError(null);

            if (!isConfigured) {
                setDsrs(getDummyData());
                setError("Backend URL not configured. Displaying sample data.");
                setLoading(false);
                return;
            }

            try {
                const response = await apiCall('getData', { sheetName: 'DSRs' });
                if (response.ok) {
                    setDsrs(response.data);
                } else {
                    setDsrs(getDummyData());
                    setError(`Could not fetch data from backend. Displaying sample data. Error: ${response.error}`);
                }
            } catch (err: any) {
                setDsrs(getDummyData());
                setError("Could not connect to backend. Displaying sample data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDsrs();
    }, [apiCall, isConfigured]);
    
    const columns = [
        { accessor: 'id', Header: 'DSR ID' },
        { accessor: 'date', Header: 'Date' },
        { accessor: 'customerName', Header: 'Customer' },
        { accessor: 'serviceType', Header: 'Service' },
        { accessor: 'pnr', Header: 'PNR/Ref' },
        { accessor: 'sellingFare', Header: 'Selling Fare (SAR)', isNumeric: true },
        { accessor: 'status', Header: 'Status', Cell: ({ value }: { value: string }) => {
            const statusColor = {
                draft: 'bg-gray-500',
                submitted: 'bg-yellow-500',
                approved: 'bg-green-500',
                posted: 'bg-blue-500',
            }[value] || 'bg-gray-500';
            return <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${statusColor}`}>{value.toUpperCase()}</span>;
        }},
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-4">Daily Sales Reports</h1>
             {error && <div className="bg-yellow-800/50 border border-yellow-600 text-yellow-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}
            <DataTable columns={columns} data={dsrs} isLoading={loading} />
        </div>
    );
};

export default DsrPage;