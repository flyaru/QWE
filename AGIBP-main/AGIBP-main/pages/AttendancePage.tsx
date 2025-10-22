import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, Coffee } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../context/ApiContext';
import { useI18n } from '../context/I18nContext';
import DataTable from '../components/common/DataTable';

const AttendancePage: React.FC = () => {
    const { user } = useAuth();
    const { apiCall, isConfigured } = useApi();
    const { t } = useI18n();
    const [status, setStatus] = useState<'in' | 'out' | 'loading'>('loading');
    const [todayRecord, setTodayRecord] = useState<any>(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    
    const [teamAttendance, setTeamAttendance] = useState([]);
    const [isLoadingTeam, setIsLoadingTeam] = useState(false);

    const fetchTodayStatus = async () => {
        setStatus('loading');
        setError('');
        if (!isConfigured) {
            setError("Backend not configured. Clock-in/out is disabled.");
            setStatus('out');
            return;
        }

        const response = await apiCall('getData', { sheetName: 'Attendance' });
        if(response.ok) {
            const today = new Date().toLocaleDateString('en-GB', {day:'2-digit', month: '2-digit', year: 'numeric'}).replace(/\//g, '-');
            const myRecord = response.data.find((rec: any) => rec.employeeId === user?.id && rec.date === today);
            
            if (myRecord) {
                setTodayRecord(myRecord);
                setStatus(myRecord.outTime ? 'out' : 'in');
            } else {
                setStatus('out'); 
                setTodayRecord(null);
            }
        } else {
            setError(response.error || "Could not fetch today's attendance status.");
            setStatus('out');
        }
    };
    
    useEffect(() => {
        fetchTodayStatus();
    }, [isConfigured]);

    const handleClock = async (action: 'in' | 'out') => {
        if (!isConfigured) {
            setError("Cannot perform action: Backend is not configured.");
            return;
        }
        setStatus('loading');
        setMessage('');
        setError('');

        const payload = { action };
        const response = await apiCall('postAttendanceClock', payload);

        if (response.ok) {
            setMessage(`Successfully clocked ${action}!`);
            await fetchTodayStatus();
        } else {
            setError(response.error || `Failed to clock ${action}.`);
            await fetchTodayStatus();
        }
    };
    
    useEffect(() => {
        const fetchTeamData = async () => {
            if (['admin', 'supervisor'].includes(user?.role || '') && isConfigured) {
                setIsLoadingTeam(true);
                const response = await apiCall('getData', { sheetName: 'Attendance' });
                if (response.ok) {
                    setTeamAttendance(response.data);
                }
                setIsLoadingTeam(false);
            }
        };
        fetchTeamData();
    }, [user, isConfigured, apiCall]);

    const teamColumns = [
        { accessor: 'date', Header: 'Date' },
        { accessor: 'employeeId', Header: 'Employee ID' },
        { accessor: 'inTime', Header: 'Clock In' },
        { accessor: 'outTime', Header: 'Clock Out' },
        { accessor: 'hours', Header: 'Hours', isNumeric: true },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">{t('attendance')}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="glassmorphic p-8 rounded-lg text-center flex flex-col items-center justify-center h-full">
                    <h2 className="text-xl font-bold text-white mb-2">Today's Attendance</h2>
                    <p className="text-gray-400 mb-6 h-10">
                        {status === 'loading' && 'Checking status...'}
                        {status === 'in' && `Clocked in at ${todayRecord?.inTime}. Have a productive day!`}
                        {status === 'out' && !todayRecord?.outTime && "You haven't clocked in yet today."}
                        {status === 'out' && todayRecord?.outTime && `Clocked out at ${todayRecord?.outTime}. Total hours: ${todayRecord?.hours || 0}`}
                    </p>
                    {message && <div className="text-green-400 mb-4">{message}</div>}
                    {error && <div className="text-red-400 mb-4">{error}</div>}
                    <div className="flex space-x-4">
                        <button 
                            onClick={() => handleClock('in')} 
                            disabled={status !== 'out' || !user || !isConfigured}
                            className="flex items-center space-x-2 px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-transform transform hover:scale-105"
                        >
                            <Clock className="h-6 w-6"/>
                            <span className="text-lg font-bold">{t('clock_in')}</span>
                        </button>
                        <button 
                            onClick={() => handleClock('out')} 
                            disabled={status !== 'in' || !user || !isConfigured}
                            className="flex items-center space-x-2 px-8 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-transform transform hover:scale-105"
                        >
                            <Coffee className="h-6 w-6"/>
                            <span className="text-lg font-bold">{t('clock_out')}</span>
                        </button>
                    </div>
                </div>
                <div className="glassmorphic p-8 rounded-lg text-center">
                    { status === 'in' ? (
                        <>
                         <CheckCircle className="h-24 w-24 text-green-400 mx-auto animate-pulse"/>
                         <p className="text-2xl font-bold text-white mt-4">{t('you_are_clocked_in')}</p>
                        </>
                    ) : (
                         <>
                         <Coffee className="h-24 w-24 text-yellow-400 mx-auto"/>
                         <p className="text-2xl font-bold text-white mt-4">{t('you_are_clocked_out')}</p>
                        </>
                    )}
                </div>
            </div>
             {['admin', 'supervisor'].includes(user?.role || '') && (
                <div className="mt-8">
                    <h2 className="text-xl font-semibold text-gray-200 mb-4">Team Attendance Log</h2>
                     <DataTable columns={teamColumns} data={teamAttendance} isLoading={isLoadingTeam} />
                </div>
             )}
        </div>
    );
};

export default AttendancePage;