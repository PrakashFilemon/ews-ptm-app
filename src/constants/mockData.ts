import { User, HealthMetric, AuditLog, BehavioralData, Notification } from '../types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Dr. Ahmad', email: 'ahmad@kemenkes.go.id', role: 'SUPER_ADMIN' },
  { id: '2', name: 'Siti Aminah', email: 'siti.aminah@rsud.jakarta.go.id', role: 'ADMIN_INSTITUSI', institution: 'RSUD Jakarta' },
  { id: '3', name: 'Budi Santoso', email: 'budi.santoso@puskesmas.tebet.id', role: 'PETUGAS_KESEHATAN', institution: 'Puskesmas Tebet' },
  { id: '4', name: 'Prof. Laras', email: 'laras@universitas.ac.id', role: 'PENELITI' },
];

export const MOCK_HEALTH_DATA: HealthMetric[] = [
  { id: '1', region: 'Jakarta Selatan', lat: -6.2847, lng: 106.8007, copdRisk: 65, strokeRisk: 40, cases: 120, timestamp: new Date().toISOString() },
  { id: '2', region: 'Jakarta Timur', lat: -6.2250, lng: 106.9004, copdRisk: 45, strokeRisk: 75, cases: 200, timestamp: new Date().toISOString() },
  { id: '3', region: 'Jakarta Pusat', lat: -6.1805, lng: 106.8285, copdRisk: 30, strokeRisk: 55, cases: 150, timestamp: new Date().toISOString() },
  { id: '4', region: 'Jakarta Barat', lat: -6.1674, lng: 106.7637, copdRisk: 80, strokeRisk: 35, cases: 90, timestamp: new Date().toISOString() },
  { id: '5', region: 'Jakarta Utara', lat: -6.1214, lng: 106.7741, copdRisk: 55, strokeRisk: 60, cases: 110, timestamp: new Date().toISOString() },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: '1', userId: '2', userName: 'Siti Aminah', action: 'VALIDATE_DATA', resource: 'BehavioralData/778', timestamp: '2026-03-11T05:30:00Z', ipAddress: '192.168.1.12' },
  { id: '2', userId: '3', userName: 'Budi Santoso', action: 'CREATE_RECORD', resource: 'BehavioralData/778', timestamp: '2026-03-11T05:15:00Z', ipAddress: '192.168.1.45' },
  { id: '3', userId: '1', userName: 'Dr. Ahmad', action: 'UPDATE_THRESHOLD', resource: 'SystemConfig/Global', timestamp: '2026-03-11T04:45:00Z', ipAddress: '192.168.1.1' },
  { id: '4', userId: '2', userName: 'Siti Aminah', action: 'REJECT_DATA', resource: 'BehavioralData/775', timestamp: '2026-03-11T04:30:00Z', ipAddress: '192.168.1.12' },
  { id: '5', userId: '4', userName: 'Prof. Laras', action: 'LOGIN', resource: 'AuthSession', timestamp: '2026-03-11T04:00:00Z', ipAddress: '192.168.1.15' },
];

export const MOCK_BEHAVIORAL_DATA: BehavioralData[] = [
  { id: '1', userId: '3', region: 'Jakarta Selatan', dietScore: 75, physicalActivity: 3, smokingHabit: 'LIGHT', status: 'APPROVED', timestamp: '2024-03-10T10:00:00Z' },
  { id: '2', userId: '3', region: 'Jakarta Selatan', dietScore: 40, physicalActivity: 1, smokingHabit: 'HEAVY', status: 'REJECTED', rejectionNote: 'Data pola makan tidak konsisten dengan aktivitas fisik.', timestamp: '2024-03-09T14:30:00Z' },
  { id: '3', userId: '3', region: 'Jakarta Selatan', dietScore: 60, physicalActivity: 2, smokingHabit: 'NONE', status: 'PENDING', timestamp: '2024-03-11T08:00:00Z' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Lonjakan Risiko Stroke', message: 'Terdeteksi kenaikan risiko stroke sebesar 15% di wilayah Jakarta Selatan.', type: 'CRITICAL', timestamp: '2024-03-11T05:00:00Z', isRead: false },
  { id: '2', title: 'Data Disetujui', message: 'Data perilaku yang Anda kirim pada 10 Maret telah disetujui oleh Admin.', type: 'INFO', timestamp: '2024-03-11T02:00:00Z', isRead: true },
  { id: '3', title: 'Peringatan Polusi', message: 'Kualitas udara di Jakarta Selatan menurun, waspadai peningkatan kasus COPD.', type: 'WARNING', timestamp: '2024-03-10T18:00:00Z', isRead: false },
];
