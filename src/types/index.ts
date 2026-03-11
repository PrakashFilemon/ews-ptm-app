import { LucideIcon } from 'lucide-react';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN_INSTITUSI' | 'PETUGAS_KESEHATAN' | 'PENELITI';

export interface User {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
  institution?: string;
}

export interface HealthMetric {
  id: string;
  region: string;
  lat: number;
  lng: number;
  copdRisk: number; // 0-100
  strokeRisk: number; // 0-100
  cases: number;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  timestamp: string;
  ipAddress: string;
}

export interface BehavioralData {
  id: string;
  userId: string;
  region: string;
  dietScore: number;
  physicalActivity: number;
  smokingHabit: 'NONE' | 'LIGHT' | 'HEAVY';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionNote?: string;
  validatedBy?: string;
  validatedAt?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL';
  timestamp: string;
  isRead: boolean;
}

export interface NavItem {
  title: string;
  icon: LucideIcon;
  id: string;
  roles: UserRole[];
}
