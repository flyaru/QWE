
export type UserRole = 'admin' | 'accountant' | 'agent' | 'supervisor';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  branch: string;
  name: string;
}

export interface KpiCardData {
  title: string;
  value: string;
  change?: string;
  changeType?: 'increase' | 'decrease';
  icon: React.ElementType;
}

export interface Dsr {
    id: string;
    date: string;
    branch: string;
    agentUsername: string;
    customerId: string;
    customerName?: string; // Denormalized for display
    serviceType: string;
    airline: string;
    supplier: string;
    pnr: string;
    ticketNo: string;
    route: string;
    sellingFare: number;
    netFare: number;
    commission: number;
    vatOnCommission: number;
    paymentMethod: string;
    status: 'draft' | 'submitted' | 'approved' | 'posted';
}

export interface Customer {
    id: string;
    name: string;
    phone: string;
    email: string;
    type: 'Corporate' | 'Family' | 'VIP' | 'Individual';
    tags: string;
    totalSpend: number;
    lastActivityAt: string;
}
