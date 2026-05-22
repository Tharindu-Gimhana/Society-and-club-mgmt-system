/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Organization, Position, Member, Meeting, Transaction, SocietyEvent, ReminderQueueItem } from '../types';

export const initialOrganization: Organization = {
  id: 'org-1',
  name: 'Northwood Cricket & Social Club',
  category: 'Sports & Social Club',
  registrationNumber: 'SC-2024-91823',
  contactEmail: 'contact@northwoodcricket.org',
  contactPhone: '+1 (555) 902-1209',
  foundedDate: '2018-04-12',
  constitutionText: '## Northwood Cricket & Social Club Constitution\n\n### Article I: Name and Purpose\nThe name of the association is the Northwood Cricket & Social Club. The purpose of this organization is to promote the playing of cricket, coordinate cultural events for members, and maintain a friendly social venue for local community development.\n\n### Article II: Membership\n1. All residents over the age of 18 are eligible to apply for membership.\n2. General members are required to pay monthly dues as agreed upon in the annual general assembly.\n3. Failure to pay dues for three consecutive months will lead to temporary suspension of membership.\n\n### Article III: Governance Structure\n1. The governance of the Club is vested in the Executive Board consisting of the Chairman, Secretary, Treasurer, and designated Committee Members.\n2. Elections are held bi-annually on the first Saturday of October.\n\n### Article IV: Financial Accountability\n1. All club funds must be deposited in the official banking institution registered in the club name.\n2. Any expenditure exceeding $150 requires joint sign-off by the Chairman and the Treasurer.',
  rules: [
    'Meetings are held on the second Wednesday of every calendar month.',
    'Dues must be settled by the 5th of each month to avoid an administrative late fee.',
    'Club equipment and grounds must be reserved at least 48 hours is advance.',
    'No discrimination or abuse of any nature is tolerated on the grounds or in virtual rooms.'
  ]
};

export const initialPositions: Position[] = [
  {
    id: 'pos-chairman',
    name: 'Chairman',
    level: 1,
    permissions: {
      manageOrganization: true,
      editConstitution: true,
      manageMembers: true,
      scheduleMeetings: true,
      viewFinancials: true,
      manageTransactions: true
    }
  },
  {
    id: 'pos-secretary',
    name: 'Secretary',
    level: 2,
    permissions: {
      manageOrganization: false,
      editConstitution: false,
      manageMembers: true,
      scheduleMeetings: true,
      viewFinancials: true,
      manageTransactions: false
    }
  },
  {
    id: 'pos-treasurer',
    name: 'Treasurer',
    level: 2,
    permissions: {
      manageOrganization: false,
      editConstitution: false,
      manageMembers: false,
      scheduleMeetings: false,
      viewFinancials: true,
      manageTransactions: true
    }
  },
  {
    id: 'pos-member',
    name: 'Member',
    level: 5,
    permissions: {
      manageOrganization: false,
      editConstitution: false,
      manageMembers: false,
      scheduleMeetings: false,
      viewFinancials: true,
      manageTransactions: false
    }
  }
];

export const initialMembers: Member[] = [
  {
    id: 'mem-1',
    name: 'Dr. Arthur Pendelton',
    email: 'a.pendelton@gmail.com',
    phone: '+1 (555) 433-2211',
    positionId: 'pos-chairman',
    joinDate: '2018-05-01',
    status: 'Active',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 860
  },
  {
    id: 'mem-2',
    name: 'Clara Oswald',
    email: 'clara.oswald@gmail.com',
    phone: '+1 (555) 877-3344',
    positionId: 'pos-secretary',
    joinDate: '2019-02-14',
    status: 'Active',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 720
  },
  {
    id: 'mem-3',
    name: 'David Tennent',
    email: 'd.tennent@tardis.net',
    phone: '+1 (555) 900-1010',
    positionId: 'pos-treasurer',
    joinDate: '2020-03-10',
    status: 'Active',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 650
  },
  {
    id: 'mem-4',
    name: 'Eleanor Vance',
    email: 'vance.e@woodland.org',
    phone: '+1 (555) 234-5678',
    positionId: 'pos-member',
    joinDate: '2021-08-30',
    status: 'Active',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 480
  },
  {
    id: 'mem-5',
    name: 'Freddie Mercury',
    email: 'freddie@queen.co.uk',
    phone: '+1 (555) 345-6789',
    positionId: 'pos-member',
    joinDate: '2022-01-15',
    status: 'Active',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 450
  },
  {
    id: 'mem-6',
    name: 'Gwen Stacy',
    email: 'stacy.g@empire.edu',
    phone: '+1 (555) 456-7890',
    positionId: 'pos-member',
    joinDate: '2023-06-20',
    status: 'Suspended',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 210
  },
  {
    id: 'mem-7',
    name: 'Harry Osborn',
    email: 'h.osborn@oscorp.com',
    phone: '+1 (555) 567-8901',
    positionId: 'pos-member',
    joinDate: '2023-11-05',
    status: 'Pending',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=250&auto=format&fit=crop',
    contributionTotal: 0
  }
];

export const initialMeetings: Meeting[] = [
  {
    id: 'meet-1',
    title: 'Executive Council Bi-Weekly Planning',
    datetime: '2026-05-10T18:00',
    venue: 'Clubhouse Boardroom & Zoom',
    agenda: '1. Review club tournament budgets\n2. Discuss membership dues backlog\n3. Set construction dates for the new training cage.',
    status: 'Completed',
    minutesDraft: 'Minutes of meeting 2026-05-10:\nArthur Pendelton chaired. Treasurer David Tennent reported a healthy ledger of $2,340 following recent collections. Clara Oswald proposed the summer cup plan. Approved budget of $600 for grounds preparation.',
    reminderStatus: 'Sent',
    attendees: ['mem-1', 'mem-2', 'mem-3']
  },
  {
    id: 'meet-2',
    title: 'Northwood Club Annual General Meeting',
    datetime: '2026-06-15T14:30',
    venue: 'Main Sports Hall',
    agenda: '1. Bi-annual Office elections\n2. Reading and approval of Constitution updates\n3. Presentation of audited balance statements\n4. Public QA with Committee.',
    status: 'Scheduled',
    reminderStatus: 'Scheduled (24h before)',
    attendees: ['mem-1', 'mem-2', 'mem-3', 'mem-4', 'mem-5', 'mem-6']
  },
  {
    id: 'meet-3',
    title: 'Summer Tournament Pre-briefing',
    datetime: '2026-05-24T19:00',
    venue: 'Cricket Grounds Pavillion',
    agenda: '1. Team team sheet submissions\n2. Provision of player jerseys\n3. Event scheduling and roster assignment\n4. Medical desk organization.',
    status: 'Scheduled',
    reminderStatus: 'Scheduled (24h before)',
    attendees: ['mem-1', 'mem-2', 'mem-4', 'mem-5']
  }
];

export const initialEvents: SocietyEvent[] = [
  {
    id: 'evt-1',
    name: 'Annual Summer Cricket Cup',
    date: '2026-07-12',
    allocatedBudget: 1500,
    spentBudget: 850,
    description: 'The premium regional friendly cup with 8 local neighborhood clubs representing over 200 players.',
    status: 'Planning'
  },
  {
    id: 'evt-2',
    name: 'Pavilion Roof Renovations',
    date: '2026-04-18',
    allocatedBudget: 1200,
    spentBudget: 1200,
    description: 'Replacing shingles, weatherproofing eaves, and repainting fascias for the old clubhouse building.',
    status: 'Completed'
  },
  {
    id: 'evt-3',
    name: 'Youth Training Program Summer Camps',
    date: '2026-08-01',
    allocatedBudget: 800,
    spentBudget: 150,
    description: 'Four intensive weekend clinics teaching children fundamentals of batsman footing, standard safety, and team play.',
    status: 'Planning'
  }
];

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-05-01',
    memberName: 'Dr. Arthur Pendelton',
    memberId: 'mem-1',
    description: 'Monthly Membership Subscription (May 2026)',
    receiptNumber: 'REC-2026-0928'
  },
  {
    id: 'tx-2',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-05-02',
    memberName: 'Clara Oswald',
    memberId: 'mem-2',
    description: 'Monthly Membership Subscription (May 2026)',
    receiptNumber: 'REC-2026-0929'
  },
  {
    id: 'tx-3',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-05-03',
    memberName: 'David Tennent',
    memberId: 'mem-3',
    description: 'Monthly Membership Subscription (May 2026)',
    receiptNumber: 'REC-2026-0930'
  },
  {
    id: 'tx-4',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-05-04',
    memberName: 'Eleanor Vance',
    memberId: 'mem-4',
    description: 'Monthly Membership Subscription (May 2026)',
    receiptNumber: 'REC-2026-0931'
  },
  {
    id: 'tx-5',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-05-04',
    memberName: 'Freddie Mercury',
    memberId: 'mem-5',
    description: 'Monthly Membership Subscription (May 2026)',
    receiptNumber: 'REC-2026-0932'
  },
  {
    id: 'tx-6',
    type: 'Donation',
    flow: 'Income',
    amount: 500,
    date: '2026-05-05',
    memberName: 'Dr. Arthur Pendelton',
    memberId: 'mem-1',
    description: 'Legacy Fund Contribution for bats and gear',
    receiptNumber: 'REC-2026-0933'
  },
  {
    id: 'tx-7',
    type: 'Event Expense',
    flow: 'Expense',
    amount: 850,
    date: '2026-05-08',
    description: 'Advance deposit on custom cricket balls & uniforms catering',
    eventId: 'evt-1',
    receiptNumber: 'REC-2026-1011'
  },
  {
    id: 'tx-8',
    type: 'Admin Expense',
    flow: 'Expense',
    amount: 1200,
    date: '2026-04-18',
    description: 'Slab shingles and painting materials supply invoice #442',
    eventId: 'evt-2',
    receiptNumber: 'REC-2026-1012'
  },
  {
    id: 'tx-9',
    type: 'Admin Expense',
    flow: 'Expense',
    amount: 80,
    date: '2026-05-12',
    description: 'Gas canister refill for lawnmower',
    receiptNumber: 'REC-2026-1013'
  },
  {
    id: 'tx-10',
    type: 'Fee Payment',
    flow: 'Income',
    amount: 50,
    date: '2026-04-01',
    memberName: 'Gwen Stacy',
    memberId: 'mem-6',
    description: 'Monthly Membership Subscription (April 2026)',
    receiptNumber: 'REC-2026-0810'
  },
  {
    id: 'tx-11',
    type: 'Sponsorship',
    flow: 'Income',
    amount: 1000,
    date: '2026-05-14',
    description: 'Local Brewery sponsorship deal - Branding placement',
    receiptNumber: 'REC-2026-0934'
  }
];

export const initialRemindersQueue = (meetings: Meeting[], members: Member[]): ReminderQueueItem[] => {
  const result: ReminderQueueItem[] = [];
  meetings.forEach((m) => {
    // Schedule reminders 24hr before meeting
    const meetingTime = new Date(m.datetime);
    const reminderTime = new Date(meetingTime.getTime() - 24 * 60 * 60 * 1000);
    
    m.attendees.forEach((memberId, idx) => {
      const member = members.find(mem => mem.id === memberId);
      if (member) {
        result.push({
          id: `rem-${m.id}-${memberId}`,
          meetingId: m.id,
          meetingTitle: m.title,
          recipientEmail: member.email,
          recipientName: member.name,
          scheduledTime: reminderTime.toISOString().replace('T', ' ').substring(0, 16),
          type: idx % 2 === 0 ? 'Email' : 'SMS',
          status: m.status === 'Completed' ? 'Sent' : 'Queued'
        });
      }
    });
  });
  return result;
};
