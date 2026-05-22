/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Organization {
  id: string;
  name: string;
  category: string;
  registrationNumber: string;
  contactEmail: string;
  contactPhone: string;
  constitutionText: string;
  rules: string[];
  foundedDate: string;
}

export interface PositionPermissions {
  manageOrganization: boolean;
  editConstitution: boolean;
  manageMembers: boolean;
  scheduleMeetings: boolean;
  viewFinancials: boolean;
  manageTransactions: boolean;
}

export interface Position {
  id: string;
  name: string;
  level: number; // 1 = highest, 5 = lowest
  permissions: PositionPermissions;
  isCustom?: boolean;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  positionId: string;
  joinDate: string;
  status: 'Active' | 'Suspended' | 'Pending';
  avatarUrl?: string;
  contributionTotal: number;
}

export interface Meeting {
  id: string;
  title: string;
  datetime: string;
  venue: string;
  agenda: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  minutesDraft?: string;
  reminderStatus: 'Not Scheduled' | 'Scheduled (24h before)' | 'Sent' | 'Failed';
  attendees: string[]; // Member IDs
}

export interface ReminderQueueItem {
  id: string;
  meetingId: string;
  meetingTitle: string;
  recipientEmail: string;
  recipientName: string;
  scheduledTime: string;
  type: 'Email' | 'SMS';
  status: 'Queued' | 'Sent' | 'Failed';
}

export interface Transaction {
  id: string;
  type: 'Fee Payment' | 'Donation' | 'Sponsorship' | 'Event Expense' | 'Admin Expense' | 'Other';
  flow: 'Income' | 'Expense';
  amount: number;
  date: string;
  memberName?: string; // If collected from member
  memberId?: string;
  description: string;
  eventId?: string; // Linked event
  receiptNumber: string;
}

export interface SocietyEvent {
  id: string;
  name: string;
  date: string;
  allocatedBudget: number;
  spentBudget: number;
  description: string;
  status: 'Planning' | 'Active' | 'Completed';
}
