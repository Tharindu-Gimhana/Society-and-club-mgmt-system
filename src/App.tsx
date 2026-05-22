/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  initialOrganization, 
  initialPositions, 
  initialMembers, 
  initialMeetings, 
  initialEvents, 
  initialTransactions, 
  initialRemindersQueue 
} from './data/mockData';
import { 
  Organization, 
  Position, 
  Member, 
  Meeting, 
  Transaction, 
  SocietyEvent, 
  ReminderQueueItem 
} from './types';

// Components
import AnalyticsDashboard from './components/AnalyticsDashboard';
import MemberDirectory from './components/MemberDirectory';
import MeetingScheduler from './components/MeetingScheduler';
import FinancialLedger from './components/FinancialLedger';
import OrganizationSettings from './components/OrganizationSettings';
import ReportingExporter from './components/ReportingExporter';

// Icons
import { 
  LayoutDashboard, Users, CalendarDays, DollarSign, Settings, 
  FilePieChart, Building2, Menu, X, Landmark, FileText, ChevronRight, Sparkles 
} from 'lucide-react';

export default function App() {
  // Core Tenant State
  const [organization, setOrganization] = useState<Organization>(initialOrganization);
  const [positions, setPositions] = useState<Position[]>(initialPositions);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [events, setEvents] = useState<SocietyEvent[]>(initialEvents);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  // Reminders queue state derived initially
  const [reminders, setReminders] = useState<ReminderQueueItem[]>(() => 
    initialRemindersQueue(initialMeetings, initialMembers)
  );

  // Selected Dashboard Tab/View
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'members' | 'meetings' | 'finance' | 'settings' | 'reports'>('dashboard');
  
  // Mobile sidebar trigger
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Handlers for state propagation
  const handleUpdateOrganization = (updatedOrg: Organization) => {
    setOrganization(updatedOrg);
  };

  const handleUpdatePositions = (updatedPositions: Position[]) => {
    setPositions(updatedPositions);
  };

  const handleAddMember = (newMem: Member) => {
    setMembers([...members, newMem]);
    
    // Auto sync reminder queues dynamically
    setReminders(initialRemindersQueue(meetings, [...members, newMem]));
  };

  const handleUpdateMember = (updatedMem: Member) => {
    const nextMembers = members.map(m => m.id === updatedMem.id ? updatedMem : m);
    setMembers(nextMembers);
    
    // Auto recalculate contributions from scratch
    recalculateContributionTotalForMember(updatedMem.id, nextMembers);
  };

  const recalculateContributionTotalForMember = (memberId: string, currentMembersList: Member[]) => {
    // Collect all payment transaction matches
    const subTotal = transactions
      .filter(t => t.memberId === memberId && t.flow === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);

    setMembers(currentMembersList.map(m => {
      if (m.id === memberId) {
        return {
          ...m,
          contributionTotal: subTotal
        };
      }
      return m;
    }));
  };

  const handleAddMeeting = (newMeet: Meeting) => {
    const nextMeetings = [...meetings, newMeet];
    setMeetings(nextMeetings);
    
    // Auto rebuild CRM list dynamically
    setReminders(initialRemindersQueue(nextMeetings, members));
  };

  const handleUpdateMeeting = (updatedMeet: Meeting) => {
    const nextMeetings = meetings.map(m => m.id === updatedMeet.id ? updatedMeet : m);
    setMeetings(nextMeetings);
    setReminders(initialRemindersQueue(nextMeetings, members));
  };

  const handleDeleteMeeting = (id: string) => {
    const nextMeetings = meetings.filter(m => m.id !== id);
    setMeetings(nextMeetings);
    setReminders(initialRemindersQueue(nextMeetings, members));
  };

  const handleAddTransaction = (newTx: Transaction) => {
    const nextTxList = [...transactions, newTx];
    setTransactions(nextTxList);

    // If matching memberId and income, update member contribution stats immediately!
    if (newTx.memberId && newTx.flow === 'Income') {
      setMembers(prev => prev.map(m => {
        if (m.id === newTx.memberId) {
          return {
            ...m,
            contributionTotal: m.contributionTotal + newTx.amount
          };
        }
        return m;
      }));
    }
  };

  const handleUpdateEventBudget = (eventId: string, spentAmount: number) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return {
          ...e,
          spentBudget: e.spentBudget + spentAmount
        };
      }
      return e;
    }));
  };

  // Automated CRM checklist evaluation - triggers notifications transition to "Sent"
  const handleTriggerRemindersScan = () => {
    setReminders(prev => prev.map(r => r.status === 'Queued' ? { ...r, status: 'Sent' } : r));
    setMeetings(prev => prev.map(m => m.reminderStatus === 'Scheduled (24h before)' ? { ...m, reminderStatus: 'Sent' } : m));
  };

  const netReserves = transactions
    .filter(t => t.flow === 'Income')
    .reduce((sum, t) => sum + t.amount, 0) -
    transactions
    .filter(t => t.flow === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="applet-viewport">
      {/* Universal Sticky Header */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between text-white shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-slate-300 hover:text-white p-1"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-700 flex items-center justify-center shadow-inner">
            <Landmark className="w-5 h-5 text-emerald-450 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold bg-slate-800 px-2 py-0.5 rounded">
              TENANT: {organization.id.toUpperCase()}
            </span>
            <h1 className="text-sm font-bold truncate max-w-44 sm:max-w-xs">{organization.name}</h1>
          </div>
        </div>

        {/* Global summary badge indices */}
        <div className="hidden sm:flex items-center gap-6 text-xs text-slate-300 font-medium">
          <div className="text-right">
            <p className="text-[9px] uppercase text-slate-500 font-mono">Treasury Standing</p>
            <p className="font-mono font-bold text-emerald-450 text-emerald-450 text-emerald-400">${netReserves.toFixed(2)}</p>
          </div>
          <div className="border-l border-slate-800 h-8" />
          <div className="text-right">
            <p className="text-[9px] uppercase text-slate-500 font-mono">Registry Enrolled</p>
            <p className="font-bold text-slate-100">{members.length} Active Officers</p>
          </div>
        </div>
      </header>

      {/* Main split work pane holds Sidebar Navigation & Component views */}
      <div className="flex grow flex-col md:flex-row relative">
        
        {/* Navigation Sidebar Drawer */}
        <nav className={`w-full md:w-64 bg-slate-950 text-slate-400 p-5 shrink-0 flex flex-col md:border-r border-slate-900 shadow-xl transition-all duration-300 ${
          sidebarOpen ? 'block' : 'hidden md:flex'
        }`} id="sidebar-navigator">
          <div className="space-y-1 pt-2 grow">
            <p className="text-[9px] uppercase font-bold text-slate-650 tracking-widest px-3 mb-3 text-slate-600">Executive Dashboard</p>
            
            <button
              onClick={() => { setCurrentTab('dashboard'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'dashboard'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-slate-400" />
              <span>Analytics Overview</span>
            </button>

            <button
              onClick={() => { setCurrentTab('members'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'members'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4 text-slate-400" />
              <span>Registry Members</span>
            </button>

            <button
              onClick={() => { setCurrentTab('meetings'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'meetings'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <CalendarDays className="w-4 h-4 text-slate-400" />
              <span>Assemblies & Scribe</span>
            </button>

            <button
              onClick={() => { setCurrentTab('finance'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'finance'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <DollarSign className="w-4 h-4 text-slate-400" />
              <span>Transact Registers</span>
            </button>

            <button
              onClick={() => { setCurrentTab('reports'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'reports'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <FilePieChart className="w-4 h-4 text-slate-400" />
              <span>Auditing Reports</span>
            </button>

            <p className="text-[9px] uppercase font-bold text-slate-650 tracking-widest px-3 pt-6 mb-3 text-slate-600 font-sans">Settings & Setup</p>

            <button
              onClick={() => { setCurrentTab('settings'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                currentTab === 'settings'
                  ? 'bg-slate-900 text-white shadow-inner font-bold border border-slate-800/40'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Configure Tenant</span>
            </button>
          </div>

          {/* Scribe quick constitution reader */}
          <div className="mt-auto hidden md:block pt-6 border-t border-slate-900">
            <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl space-y-2">
              <span className="text-[8px] font-bold text-emerald-450 text-emerald-400 tracking-widest block uppercase">Bylaws Verified</span>
              <p className="text-[11px] text-slate-300 font-bold leading-tight font-sans">Constitution & Rules Checklist</p>
              <p className="text-[10px] text-slate-500 leading-relaxed font-sans">{organization.rules[0]}</p>
            </div>
          </div>
        </nav>

        {/* Dashboard Work Screen Port */}
        <main className="grow p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto w-full" id="workspace-viewport">
          
          {/* Welcome Alert / Callout */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-850 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
            <div className="space-y-1 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight">Executive Chairman Hub Active</h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">System state is encrypted and isolated to <strong>{organization.name}</strong>. Create custom rules, oversee cash inflows, bind expenditures directly to sports events, and archive transcript minutes safely.</p>
              </div>
            </div>
            <div className="flex text-slate-400 gap-1.5 self-center text-[10px] font-mono leading-none bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-emerald-455 text-emerald-400">● SECURITY ISOLATED ZONE</span>
            </div>
          </div>

          {/* Tab Route Switching Matrix */}
          {currentTab === 'dashboard' && (
            <AnalyticsDashboard
              transactions={transactions}
              members={members}
              events={events}
            />
          )}

          {currentTab === 'members' && (
            <MemberDirectory
              members={members}
              positions={positions}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
            />
          )}

          {currentTab === 'meetings' && (
            <MeetingScheduler
              meetings={meetings}
              members={members}
              onAddMeeting={handleAddMeeting}
              onUpdateMeeting={handleUpdateMeeting}
              onDeleteMeeting={handleDeleteMeeting}
              reminders={reminders}
              onTriggerRemindersScan={handleTriggerRemindersScan}
            />
          )}

          {currentTab === 'finance' && (
            <FinancialLedger
              transactions={transactions}
              members={members}
              events={events}
              onAddTransaction={handleAddTransaction}
              onUpdateEventBudget={handleUpdateEventBudget}
            />
          )}

          {currentTab === 'reports' && (
            <ReportingExporter
              organization={organization}
              transactions={transactions}
              members={members}
              meetings={meetings}
              events={events}
            />
          )}

          {currentTab === 'settings' && (
            <OrganizationSettings
              organization={organization}
              onUpdateOrganization={handleUpdateOrganization}
              positions={positions}
              onUpdatePositions={setPositions}
            />
          )}
        </main>
      </div>

      {/* Corporate footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-sans mt-auto select-none">
        <p>© 2026 Society & Club Governance Platform. All state isolated to tenant: {organization.id}</p>
        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> System Online (Vite/React)
          </span>
        </div>
      </footer>
    </div>
  );
}
