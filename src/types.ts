export type Gender = 'Nam' | 'Nữ';
export type EmployeeStatus = 'Đang làm' | 'Nghỉ việc' | 'Tạm nghỉ';
export type LeaveType = 'NP' | 'NO' | 'NR' | 'NK' | 'CT' | 'KH';
export type LeaveSession = 'Cả ngày' | 'Sáng' | 'Chiểu';

export interface Employee {
  id: string; // Document ID is custom or Firebase ID
  employeeId: string; // The ID user enters (unique)
  fullName: string;
  gender: Gender;
  birthDate: string;
  departmentId: string;
  teamId: string;
  positionId: string;
  joinDate: string;
  resignationDate?: string;
  status: EmployeeStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveRecord {
  id: string;
  employeeId: string;
  date: string;
  session: LeaveSession;
  type: LeaveType;
  reason?: string;
  approvedBy?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface AppSettings {
  adminPin: string;
}

export const LEAVE_TYPES: Record<LeaveType, { label: string; color: string; bgColor: string }> = {
  NP: { label: 'Nghỉ phép', color: 'text-green-600', bgColor: 'bg-green-100' },
  NO: { label: 'Nghỉ ốm', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  NR: { label: 'Việc riêng', color: 'text-blue-500', bgColor: 'bg-blue-100' },
  NK: { label: 'Không phép', color: 'text-red-600', bgColor: 'bg-red-100' },
  CT: { label: 'Công tác', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  KH: { label: 'Khác', color: 'text-slate-400', bgColor: 'bg-slate-100' },
};
