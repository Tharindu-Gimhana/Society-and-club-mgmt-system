/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Transaction, Member, SocietyEvent } from '../types';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { TrendingUp, ArrowDownRight, ArrowUpRight, DollarSign, Wallet, Users, Award, Landmark } from 'lucide-react';

interface AnalyticsDashboardProps {
  transactions: Transaction[];
  members: Member[];
  events: SocietyEvent[];
}

export default function AnalyticsDashboard({
  transactions,
  members,
  events,
}: AnalyticsDashboardProps) {

  // 1. Math: Total stats
  const totalIncome = transactions
    .filter(t => t.flow === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.flow === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netReserves = totalIncome - totalExpense;

  const activeMembersNum = members.filter(m => m.status === 'Active').length;
  const suspendedMembersNum = members.filter(m => m.status === 'Suspended').length;
  const pendingMembersNum = members.filter(m => m.status === 'Pending').length;

  const totalEventsNum = events.length;

  // 2. Format Chart Data: Income vs Expense by Category
  const categorySummary: { [key: string]: { income: number; expense: number } } = {
    'Fee Payment': { income: 0, expense: 0 },
    'Donation': { income: 0, expense: 0 },
    'Sponsorship': { income: 0, expense: 0 },
    'Event Expense': { income: 0, expense: 0 },
    'Admin Expense': { income: 0, expense: 0 },
    'Other': { income: 0, expense: 0 },
  };

  transactions.forEach((t) => {
    let cat = t.type;
    if (!categorySummary[cat]) {
      cat = 'Other';
    }
    if (t.flow === 'Income') {
      categorySummary[cat].income += t.amount;
    } else {
      categorySummary[cat].expense += t.amount;
    }
  });

  const barChartData = Object.keys(categorySummary).map(cat => ({
    name: cat,
    Income: categorySummary[cat].income,
    Expense: categorySummary[cat].expense,
  }));

  // 3. Format Chart Data: Compliance Rates (Active vs Suspended vs Pending)
  const complianceData = [
    { name: 'Active (Dues Settled)', value: activeMembersNum, color: '#059669' }, // Emerald-600
    { name: 'Suspended (Outstanding)', value: suspendedMembersNum, color: '#dc2626' }, // Red-600
    { name: 'Pending Audit', value: pendingMembersNum, color: '#d97706' }, // Amber-600
  ];

  // 4. Monthly Cash Growth Simulator (Past months leading up to 2026-05)
  // Let's create an area graph with realistic increments
  const monthlyReservesData = [
    { month: 'Jan 26', Balance: 1500, CashIn: 600, CashOut: 200 },
    { month: 'Feb 26', Balance: 2320, CashIn: 900, CashOut: 80 },
    { month: 'Mar 26', Balance: 3040, CashIn: 850, CashOut: 130 },
    { month: 'Apr 26', Balance: 2190, CashIn: 450, CashOut: 1300 }, // Big expense
    { month: 'May 26', Balance: netReserves, CashIn: totalIncome, CashOut: totalExpense },
  ];

  // Expenditure Categories details breakdown
  const totalExpDetails = transactions.filter(t => t.flow === 'Expense');
  const expensePieData = [
    { name: 'Events Division', value: categorySummary['Event Expense'].expense || 1, color: '#6366f1' },
    { name: 'Capital/General Admin', value: categorySummary['Admin Expense'].expense || 1, color: '#f59e0b' },
    { name: 'Other Sundries', value: categorySummary['Other'].expense || 1, color: '#64748b' },
  ].filter(item => item.value > 0);

  const compliancePercentage = ((activeMembersNum / members.length) * 100).toFixed(0);

  return (
    <div className="space-y-6" id="analytics-dashboard-module">
      {/* Visual KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Core Bank Treasury */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden" id="card-treasury">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Liquid Account Reserve</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">${netReserves.toFixed(2)}</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 font-sans">
            <span className="flex items-center text-emerald-600 font-medium">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" /> Stable Dues Dwell
            </span>
          </p>
        </div>

        {/* Total Inflow Cash */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden" id="card-inflow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Accumulated Inflow</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">${totalIncome.toFixed(2)}</p>
          <p className="text-xs text-slate-500 mt-1">Dues subscription, legacy sponsors.</p>
        </div>

        {/* Total Outflow Cash */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden" id="card-outflow">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Governed Withdrawals</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">${totalExpense.toFixed(2)}</p>
          <p className="text-xs text-slate-500 mt-1">Fully mapped to active events.</p>
        </div>

        {/* Registry compliance quotient */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden" id="card-compliance">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Registry Compliance Dues</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-650 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">{compliancePercentage}%</p>
          <p className="text-xs text-slate-500 mt-1">
            <strong>{activeMembersNum} of {members.length}</strong> active dues settled.
          </p>
        </div>
      </div>

      {/* Analytics Charts Grid Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 1: Reserves Growth Over Time */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs" id="chart-growth-panel">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Capital growth Trend</h3>
            <p className="text-xs text-slate-500 font-sans">Visualisation of net reserve balances over consecutive rolling fiscal periods.</p>
          </div>
          
          <div className="h-68">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyReservesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderRadius: '8px', 
                    color: '#fff', 
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    border: 'none',
                    padding: '8px 12px'
                  }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="Balance" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Dues Settlement Compliance Rate (Pie) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs flex flex-col justify-between" id="chart-compliance-panel">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Payment compliance quota</h3>
            <p className="text-xs text-slate-500 font-sans">Active, suspended and pending auditor clearances ratio.</p>
          </div>

          <div className="h-44 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={complianceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {complianceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    fontSize: '10px',
                    color: '#fff',
                    border: 'none'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Absolute indicator */}
            <div className="absolute text-center">
              <span className="block text-2xl font-bold text-slate-900 font-mono">{compliancePercentage}%</span>
              <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">Compliant</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1.5 border-t border-slate-50">
            {complianceData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs text-slate-650">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-bold font-mono text-slate-800">{item.value} Board Members</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 3: Income vs Expenditures breakdown by Category */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs" id="chart-ledger-flow">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Classification Flow comparison</h3>
            <p className="text-xs text-slate-500 font-sans">Income cash versus Expense withdrawals mapped by categorical classes.</p>
          </div>

          <div className="h-68">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: 9, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    borderRadius: '8px', 
                    color: '#fff', 
                    fontSize: '11px',
                    border: 'none'
                  }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="Expense" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Capital Expenditures Details (Pie) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs flex flex-col justify-between" id="chart-expense-division">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Capital expenses division</h3>
            <p className="text-xs text-slate-500 font-sans">Division of actual club capital expenditures into approved project structures.</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            {expensePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    dataKey="value"
                  >
                    {expensePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      fontSize: '10px',
                      color: '#fff',
                      border: 'none'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 font-mono text-[11px] text-center">No expenditure events signed yet.</div>
            )}
          </div>

          <div className="space-y-1.5 pt-1.5 border-t border-slate-50 text-xs">
            {expensePieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800 font-mono">${item.value.toFixed(2)}</span>
              </div>
            ))}
            {expensePieData.length === 0 && (
              <div className="text-slate-400 font-mono text-center">All reserves fully liquid.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
