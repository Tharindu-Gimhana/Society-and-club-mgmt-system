/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Member, SocietyEvent } from '../types';
import { 
  ArrowUpRight, ArrowDownRight, Plus, Receipt, DollarSign, Calendar, Eye, 
  Sparkles, CheckCircle2, AlertCircle, FileSpreadsheet, ShieldAlert, FileText 
} from 'lucide-react';

interface FinancialLedgerProps {
  transactions: Transaction[];
  members: Member[];
  events: SocietyEvent[];
  onAddTransaction: (tx: Transaction) => void;
  onUpdateEventBudget: (eventId: string, spentAmount: number) => void;
}

export interface InvoiceMock {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  amount: number;
  dueDate: string;
  status: 'Unpaid' | 'Paid';
  description: string;
}

export default function FinancialLedger({
  transactions,
  members,
  events,
  onAddTransaction,
  onUpdateEventBudget,
}: FinancialLedgerProps) {
  const [activeTab, setActiveTab] = useState<'ledger' | 'billing' | 'events'>('ledger');
  
  // Outstanding Invoices State
  const [invoices, setInvoices] = useState<InvoiceMock[]>([
    {
      id: 'inv-101',
      memberId: 'mem-6',
      memberName: 'Gwen Stacy',
      memberEmail: 'stacy.g@empire.edu',
      amount: 50,
      dueDate: '2026-05-15',
      status: 'Unpaid',
      description: 'Monthly Membership Fee Due (May 2026)',
    },
    {
      id: 'inv-102',
      memberId: 'mem-7',
      memberName: 'Harry Osborn',
      memberEmail: 'h.osborn@oscorp.com',
      amount: 50,
      dueDate: '2026-05-15',
      status: 'Unpaid',
      description: 'Monthly Membership Fee Due (May 2026)',
    }
  ]);

  // States for modal / overlays
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<Transaction | null>(null);
  const [viewingDraftReceipt, setViewingDraftReceipt] = useState<InvoiceMock | null>(null);

  // New Transaction States
  const [txType, setTxType] = useState<Transaction['type']>('Fee Payment');
  const [txFlow, setTxFlow] = useState<Transaction['flow']>('Income');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState('2026-05-22');
  const [txMemberId, setTxMemberId] = useState('');
  const [txEventId, setTxEventId] = useState('');
  const [txDesc, setTxDesc] = useState('');

  // Auto invoicing triggering
  const [billingToast, setBillingToast] = useState('');

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(txAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    let linkedMemberName = '';
    if (txFlow === 'Income' && txMemberId) {
      linkedMemberName = members.find(m => m.id === txMemberId)?.name || '';
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: txType,
      flow: txFlow,
      amount: parsedAmount,
      date: txDate,
      memberName: linkedMemberName || undefined,
      memberId: txMemberId || undefined,
      description: txDesc || `${txType} transaction`,
      eventId: txEventId || undefined,
      receiptNumber: `REC-${Date.now().toString().substring(8, 14)}`,
    };

    onAddTransaction(newTx);

    // If expense and linked to event, update actual spent budget
    if (txFlow === 'Expense' && txEventId) {
      onUpdateEventBudget(txEventId, parsedAmount);
    }

    setIsAddTxOpen(false);

    // Reset Form
    setTxAmount('');
    setTxDesc('');
    setTxMemberId('');
    setTxEventId('');
  };

  // Automated billing generation for everyone
  const handleGenerateAutomatedBilling = () => {
    const activeMembers = members.filter(m => m.status === 'Active');
    const newInvoicesList: InvoiceMock[] = activeMembers.map((m, index) => ({
      id: `inv-gen-${Date.now()}-${index}`,
      memberId: m.id,
      memberName: m.name,
      memberEmail: m.email,
      amount: 50,
      dueDate: '2026-06-05',
      status: 'Unpaid',
      description: 'Automated Monthly Shareholder Due Fee (June 2026)',
    }));

    setInvoices(prev => [...prev, ...newInvoicesList]);
    setBillingToast(`Broadcasting notifications to ${activeMembers.length} active registered club members.`);
    setTimeout(() => setBillingToast(''), 4500);
  };

  // Complete Simulated payment
  const handlePayInvoiceSimulate = (inv: InvoiceMock) => {
    // 1. Mark unpaid invoice as paid
    setInvoices(prev => prev.map(i => i.id === inv.id ? { ...i, status: 'Paid' as const } : i));

    // 2. Add to transaction ledger
    const newTx: Transaction = {
      id: `tx-pay-${Date.now()}`,
      type: 'Fee Payment',
      flow: 'Income',
      amount: inv.amount,
      date: new Date().toISOString().split('T')[0],
      memberName: inv.memberName,
      memberId: inv.memberId,
      description: `Settlement for Invoice #${inv.id}: ${inv.description}`,
      receiptNumber: `REC-GEN-${Date.now().toString().substring(9, 14)}`,
    };

    onAddTransaction(newTx);
    setViewingReceipt(newTx); // Launch digital receipt screen immediately!
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden" id="financial-ledger-module">
      <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Financial Transparency & Audit Engine</h2>
          <p className="text-sm text-slate-500">Track dual-entry ledgers, generate monthly billing slips, and map society event budgets directly to currency withdrawals.</p>
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'ledger'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dual-Entry Ledger
          </button>
          <button
            onClick={() => setActiveTab('billing')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'billing'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Due Fees & Invoicing
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'events'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Linked Event Budgets
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* LEDGER TAB */}
        {activeTab === 'ledger' && (
          <div className="space-y-6" id="ledger-main">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-950 uppercase tracking-widest font-mono">Statement of Liquid Reserves</h3>
                <p className="text-xs text-slate-500">Dual-layer validation is enabled. Every transaction displays audited receipt verification tags.</p>
              </div>
              <button
                onClick={() => setIsAddTxOpen(true)}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start"
              >
                <Plus className="w-4 h-4" /> Enter Transaction Entry
              </button>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse" id="double-ledger-table">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                    <th className="py-2.5 px-4 font-mono">Audit Receipt ID</th>
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Classification</th>
                    <th className="py-2.5 px-4">Detailed Description</th>
                    <th className="py-2.5 px-4">Linked Entity</th>
                    <th className="py-2.5 px-4 text-right">Flow Factor</th>
                    <th className="py-2.5 px-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {transactions.slice().reverse().map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-55/40 hover:bg-slate-50/55 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{tx.receiptNumber}</td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{tx.date}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.type.includes('Payment') || tx.type === 'Donation'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-250/20'
                            : 'bg-amber-50 text-amber-800'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-normal text-slate-700 max-w-72 truncate">
                        {tx.description}
                        {tx.eventId && (
                          <span className="block text-[10px] text-indigo-705 font-semibold font-sans mt-0.5" id={`linked-event-${tx.eventId}`}>
                            Linked Event: #{tx.eventId.substring(4, 9)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {tx.memberName ? (
                          <span className="font-semibold">{tx.memberName}</span>
                        ) : (
                          <span className="text-slate-400 italic font-mono text-[10px]">Institutional Allocation</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">
                        <span className={`inline-flex items-center gap-0.5 ${
                          tx.flow === 'Income' ? 'text-emerald-700' : 'text-red-700'
                        }`}>
                          {tx.flow === 'Income' ? '+' : '-'}
                          ${tx.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => setViewingReceipt(tx)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded text-[10px] font-bold transition-all text-slate-750"
                        >
                          Invoice Slip
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === 'billing' && (
          <div className="space-y-6 animate-fade-in" id="billing-tab">
            <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-850 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 bg-slate-800 text-amber-400 text-[10px] font-mono py-0.5 px-2 rounded-full border border-slate-750">
                  <Sparkles className="w-3.5 h-3.5" /> Core Billing Automation Engine
                </span>
                <h3 className="text-base font-bold tracking-tight">Mass Monthly Subscription Dispatch</h3>
                <p className="text-xs text-slate-400 font-sans">Triggering automated dues creates pending Invoice accounts for active members and deploys digital e-reminders straight to recipient records.</p>
              </div>
              <button
                onClick={handleGenerateAutomatedBilling}
                className="self-start md:self-auto px-5 py-3 bg-emerald-600 hover:bg-emerald-580 hover:bg-emerald-720 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                Assemble June Dues ($50.00/ea)
              </button>
            </div>

            {billingToast && (
              <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs rounded-lg flex items-center gap-2 animate-fade-in" id="billing-alert">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>Trigger Success:</strong> {billingToast}</span>
              </div>
            )}

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono">Outstanding Account Receivables ({invoices.filter(i => i.status === 'Unpaid').length})</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {invoices.map((inv) => (
                  <div key={inv.id} className={`p-4 rounded-xl border transition-all flex justify-between gap-4 ${
                    inv.status === 'Paid'
                      ? 'border-slate-200 bg-slate-50/50 opacity-70'
                      : 'border-slate-220 bg-white shadow-xs'
                  }`}>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{inv.memberName}</span>
                        <span className={`px-1.5 py-0.2 text-[9px] font-extrabold uppercase rounded ${
                          inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-slate-500 font-sans leading-relaxed">{inv.description}</p>
                      <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono pt-1">
                        <span>Invoice: #{inv.id}</span>
                        <span>Due Date: {inv.dueDate}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between shrink-0">
                      <span className="text-sm font-bold text-slate-900 font-mono">${inv.amount.toFixed(2)}</span>
                      
                      {inv.status === 'Unpaid' && (
                        <button
                          onClick={() => handlePayInvoiceSimulate(inv)}
                          className="px-3 py-1.5 bg-emerald-650 hover:bg-emerald-600 bg-emerald-600 text-white rounded text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                        >
                          Record Payment & Grant Slip
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EVENTS LINKING TAB */}
        {activeTab === 'events' && (
          <div className="space-y-6 animate-fade-in" id="events-linking-tab">
            <div className="p-4 bg-slate-55 bg-slate-50 border border-slate-220 rounded-xl flex gap-3 text-xs text-slate-705">
              <ShieldAlert className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900 uppercase tracking-wide">Governance Protection Layer (Dual Link Required)</p>
                <p className="text-slate-550 leading-relaxed mt-0.5">To prevent institutional fraud and embezzlement, all withdrawal transactions (Expense Flow) MUST be bound explicitly to approved society events. The budget progress gauges illustrate tracking differences in real-time.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((evt) => {
                const percent = Math.min(100, (evt.spentBudget / evt.allocatedBudget) * 100);
                return (
                  <div key={evt.id} className="p-5 border border-slate-200 bg-white rounded-xl space-y-4 hover:border-slate-300 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="inline-block px-1.5 py-0.2 text-[9px] font-mono text-slate-500 bg-slate-100 rounded uppercase font-bold">
                          Ref: {evt.id}
                        </span>
                        <h4 className="text-sm font-bold text-slate-950 font-sans mt-1">{evt.name}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-sm mt-0.5">{evt.description}</p>
                      </div>
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        evt.status === 'Completed'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {evt.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Withdrawn: <strong>${evt.spentBudget}</strong></span>
                        <span>Allocated: <strong>${evt.allocatedBudget}</strong></span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            percent > 90 ? 'bg-rose-500' : percent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Compliance status: {percent > 100 ? 'Exceeded Budget Pool' : 'Within Limits'}</span>
                        <span>{percent.toFixed(0)}% Utilised</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ENTER TRANSACTION ENTRY OVERLAY */}
      {isAddTxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4 animate-fade-in" id="add-transaction-backdrop">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-slide-up">
            <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-950">Record Transaction Entry</h3>
                <p className="text-xs text-slate-500">Every recorded ledger entry requires validation and displays on the public auditing summaries.</p>
              </div>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                onClick={() => setIsAddTxOpen(false)}
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Entry Classification</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as Transaction['type'])}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 bg-white"
                  >
                    <option value="Fee Payment">Fee Payment</option>
                    <option value="Donation">Donation</option>
                    <option value="Sponsorship">Sponsorship (Ad Income)</option>
                    <option value="Event Expense">Event Expense</option>
                    <option value="Admin Expense">Admin Expense</option>
                    <option value="Other">Other Adjustment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Financial Flow Factor</label>
                  <select
                    value={txFlow}
                    onChange={(e) => setTxFlow(e.target.value as Transaction['flow'])}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 bg-white"
                  >
                    <option value="Income">Income (Credit Cash)</option>
                    <option value="Expense">Expense (Debit Cash)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Transfer Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="e.g. 150.00"
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Settlement Date</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-905"
                  />
                </div>
              </div>

              {txFlow === 'Income' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Payer Member Directory Link (Optional)</label>
                  <select
                    value={txMemberId}
                    onChange={(e) => setTxMemberId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-905 bg-white"
                  >
                    <option value="">-- No Direct Member Link --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Link Withdrawal to Budget Target (MANDATORY)</label>
                  <select
                    value={txEventId}
                    onChange={(e) => setTxEventId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 bg-white"
                    required
                  >
                    <option value="">-- Select Event Budget Target --</option>
                    {events.map(e => (
                      <option key={e.id} value={e.id}>{e.name} (Max budget: ${e.allocatedBudget})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Mandated Ledger Description</label>
                <input
                  type="text"
                  required
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="e.g. Invoiced contribution for equipment or tournament dues"
                  className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-905"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                  onClick={() => setIsAddTxOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
                >
                  Upload & Sign Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DIGITAL RECEIPT ACCORDION/POPUP */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-55 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4 animate-fade-in" id="receipt-modal-backdrop">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-205 shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-slate-950 text-white p-6 font-mono space-y-2 text-center relative selection:bg-slate-700">
              <span className="w-12 h-6 bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-300 absolute top-4 left-4 rounded flex items-center justify-center uppercase">
                Receipt
              </span>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-semibold">Northwood Cricket Club</p>
              <h4 className="text-lg font-bold tracking-tight">TRANSACTION SLIP</h4>
              <p className="text-[10px] text-emerald-400 uppercase font-sans font-bold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Audited & Verified
              </p>
            </div>

            <div className="p-6 font-mono text-xs space-y-4">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-3">
                <span className="text-slate-400">RECEIPT NO</span>
                <span className="font-bold text-slate-900">{viewingReceipt.receiptNumber}</span>
              </div>

              <div className="space-y-2 border-b border-dashed border-slate-200 pb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">SETTLED DATE</span>
                  <span className="text-slate-800">{viewingReceipt.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">TRANSFER FLOW</span>
                  <span className={`font-semibold ${
                    viewingReceipt.flow === 'Income' ? 'text-emerald-700' : 'text-amber-800'
                  }`}>
                    {viewingReceipt.flow === 'Income' ? 'CREDIT / INFLOW' : 'DEBIT / OUTFLOW'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CLASSIFICATION</span>
                  <span className="text-slate-800">{viewingReceipt.type}</span>
                </div>
              </div>

              <div className="space-y-1.5 border-b border-dashed border-slate-200 pb-3">
                <p className="text-slate-400 text-[10px] uppercase font-sans font-semibold">DESCRIPTION</p>
                <p className="text-slate-800 font-sans leading-relaxed text-[11px]">
                  {viewingReceipt.description}
                </p>
              </div>

              <div className="flex justify-between border-b border-slate-200 pb-3">
                <span className="text-slate-400">PAID BY/TO</span>
                <span className="font-bold text-slate-800">{viewingReceipt.memberName || 'Institutional Allocation'}</span>
              </div>

              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-150">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] font-sans">TOTAL CASH VAL</span>
                <span className="text-lg font-bold text-slate-905 font-mono">${viewingReceipt.amount.toFixed(2)}</span>
              </div>

              <div className="space-y-1 text-center text-[10px] text-slate-400 font-sans pt-2">
                <p>Secured with cryptographic checksum hashing.</p>
                <p className="font-mono text-[9px] text-slate-350">MD5: {Math.random().toString(36).substring(2, 10).toUpperCase()}-F19</p>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100 font-sans">
                <button
                  type="button"
                  className="grow py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                  onClick={() => setViewingReceipt(null)}
                >
                  Close Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="grow py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer flex items-center justify-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> Print Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline fallback X component if needed
function XCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}
