import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext'; // To get user info for authenticated calls

interface ApiContextType {
    apiCall: (action: string, payload?: any) => Promise<any>;
    webAppUrl: string;
    setWebAppUrl: (url: string) => void;
    testConnection: () => void;
    connectionStatus: 'idle' | 'testing' | 'ok' | 'error';
    isConfigured: boolean;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const ApiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [webAppUrl, setWebAppUrlState] = useState<string>(localStorage.getItem('arwa-webapp-url') || '');
    const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
    const isConfigured = !!webAppUrl;
    
    // This is a bit of a tricky dependency, but we need the user object to pass to the backend for authorization.
    // We can't use useAuth directly in the provider's value because it would cause re-renders.
    // So we'll grab it inside apiCall. For this, we need a way to get the user without being a hook consumer.
    // A simple solution is to just provide the apiCall function which will then internally use the user from local storage.
    
    const setWebAppUrl = (url: string) => {
        localStorage.setItem('arwa-webapp-url', url);
        setWebAppUrlState(url);
    };

    const apiCall = useCallback(async (action: string, payload: any = {}) => {
        if (!webAppUrl) {
            console.error("Web App URL is not set.");
            return { ok: false, error: "Backend URL not configured in Settings." };
        }
        
        let userInfo = null;
        try {
             const storedUser = localStorage.getItem('arwa-user');
             if(storedUser) userInfo = JSON.parse(storedUser);
        } catch(e) {
            console.error("Could not parse user from storage for API call");
        }


        try {
            const response = await fetch(webAppUrl, {
                method: 'POST',
                redirect: "follow",
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8', // Required for Apps Script
                },
                body: JSON.stringify({ action, payload, user: userInfo }),
            });
            
            // Apps Script can return various content types, so robust parsing is needed.
            const textResponse = await response.text();
            try {
                 return JSON.parse(textResponse);
            } catch (e) {
                 console.error("Failed to parse JSON response:", textResponse);
                 return { ok: false, error: "Non-JSON response from server." };
            }

        } catch (error: any) {
            console.error(`API call failed for action: ${action}`, error);
            return { ok: false, error: error.message || 'Network error' };
        }
    }, [webAppUrl]);


    const testConnection = async () => {
        if (!webAppUrl) {
            alert('Please enter a Web App URL first.');
            return;
        }
        setConnectionStatus('testing');
        try {
            // Apps Script web apps need a redirect parameter for GET, but we'll add a simple path.
            const testUrl = `${webAppUrl}?path=health`;
            const response = await fetch(testUrl);
            const data = await response.json();
            if (data.ok) {
                setConnectionStatus('ok');
            } else {
                setConnectionStatus('error');
            }
        } catch (error) {
            console.error("Connection test failed:", error);
            setConnectionStatus('error');
        }
    };

    return (
        <ApiContext.Provider value={{ apiCall, webAppUrl, setWebAppUrl, testConnection, connectionStatus, isConfigured }}>
            {children}
        </ApiContext.Provider>
    );
};

export const useApi = () => {
    const context = useContext(ApiContext);
    if (context === undefined) {
        throw new Error('useApi must be used within an ApiProvider');
    }
    return context;
};
