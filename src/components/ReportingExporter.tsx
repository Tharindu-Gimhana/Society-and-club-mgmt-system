/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Member, Meeting, SocietyEvent, Organization } from '../types';
import { FileSpreadsheet, FileText, Download, CheckCircle, HelpCircle, FileDown, ShieldCheck, Printer } from 'lucide-react';

interface ReportingExporterProps {
  organization: Organization;
  transactions: Transaction[];
  members: Member[];
  meetings: Meeting[];
  events: SocietyEvent[];
}

export default function ReportingExporter({
  organization,
  transactions,
  members,
  meetings,
  events,
}: ReportingExporterProps) {
  const [successMsg, setSuccessMsg] = useState('');
  const [exportMonth, setExportMonth] = useState('2026-05');

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // 1. Core CSV Exporter Logic for transactions
  const handleExportTransactionsCSV = () => {
    // Column headers
    const headers = ['Audit ID', 'Receipt Ref', 'Date', 'Type', 'Flow', 'Amount', 'Payer/Payee', 'Description', 'Linked Event'];
    
    const csvRows = [headers.join(',')];
    
    // Filter and format transaction entries
    transactions.forEach((tx) => {
      const row = [
        tx.id,
        tx.receiptNumber,
        tx.date,
        `"${tx.type}"`,
        tx.flow,
        tx.amount,
        `"${tx.memberName || 'Institutional Allocation'}"`,
        `"${tx.description.replace(/"/g, '""')}"`,
        tx.eventId || 'None'
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${organization.name.toLowerCase().replace(/ /g, '_')}_financial_summary_${exportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showSuccess('CSV download initiated! Completed audit table exported.');
  };

  // 2. Core CSV Exporter Logic for Members
  const handleExportMembersCSV = () => {
    const headers = ['Member ID', 'Name', 'Email', 'Phone', 'Role/Position', 'Enroll Date', 'Status', 'Dues Contributed'];
    const csvRows = [headers.join(',')];

    members.forEach((m) => {
      const row = [
        m.id,
        `"${m.name}"`,
        `"${m.email}"`,
        `"${m.phone}"`,
        `"${m.positionId}"`,
        m.joinDate,
        m.status,
        m.contributionTotal
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${organization.name.toLowerCase().replace(/ /g, '_')}_member_directory.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showSuccess('CSV download initiated! Completed Member Directory registry exported.');
  };

  // 3. Simulated PDF / Minutes Oversight packet exporter
  const handleExportMinutesPacket = () => {
    // Generate full detailed text layout, suitable for direct console/printer export
    let packetText = `========================================================================\n`;
    packetText += `     OFFICIAL GOVERNANCE & AUDIT REPORT PACKET - ${organization.name.toUpperCase()}\n`;
    packetText += `========================================================================\n\n`;
    packetText += `1. TENANT PROFILE DETAILS\n`;
    packetText += `   - Name: ${organization.name}\n`;
    packetText += `   - Category: ${organization.category}\n`;
    packetText += `   - Registered ID: ${organization.registrationNumber}\n`;
    packetText += `   - Primary Contact: ${organization.contactEmail} | ${organization.contactPhone}\n`;
    packetText += `   - Archive Date: ${new Date().toISOString().substring(0, 10)}\n\n`;
    
    packetText += `2. EXECUTIVE BOARD DIRECTORY\n`;
    members.forEach((m) => {
      packetText += `   - ${m.name.padEnd(25)} | Role: ${m.positionId.substring(4).toUpperCase().padEnd(12)} | Status: ${m.status.padEnd(8)} | Dues Paid: $${m.contributionTotal}\n`;
    });
    
    packetText += `\n3. GENERAL GATHERINGS & MINUTES RECORD\n`;
    meetings.forEach((meet) => {
      packetText += `   - Title: ${meet.title}\n`;
      packetText += `     Date/Time: ${meet.datetime} | Venue: ${meet.venue} | Status: ${meet.status}\n`;
      packetText += `     Minutes Transcript:\n     "${meet.minutesDraft || 'Minutes outstanding. Pending Auditor alignment.'}"\n\n`;
    });

    packetText += `4. FINANCIAL TRANSPARENCY LEDGER STATEMENT\n`;
    const totalIncome = transactions.filter(t => t.flow === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.flow === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    packetText += `   - Net Treasury Capital Reserves: $${(totalIncome - totalExpense).toFixed(2)}\n`;
    packetText += `   - Gross Income: $${totalIncome.toFixed(2)} | Gross Expenditure: $${totalExpense.toFixed(2)}\n\n`;
    
    packetText += `5. COMPLETED TRANSACTION RECORDS\n`;
    transactions.forEach((tx) => {
      packetText += `     [${tx.receiptNumber}] ${tx.date} | Class: ${tx.type.padEnd(12)} | Flow: ${tx.flow.padEnd(7)} | Amt: $${tx.amount.toFixed(2).padEnd(8)} | Desc: ${tx.description}\n`;
    });

    packetText += `\n========================================================================\n`;
    packetText += `                      END OF GOVERNANCE PACKET\n`;
    packetText += `========================================================================\n`;

    const blob = new Blob([packetText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${organization.name.toLowerCase().replace(/ /g, '_')}_governance_report_${exportMonth}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showSuccess('Minutes & Statement Summary Packet TXT successfully exported!');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden" id="reports-export-module">
      <div className="border-b border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Audit & Public Reporting Bureau</h2>
        <p className="text-sm text-slate-500">Generate fully compliant fiscal summaries and governance reports as local downloadable formats.</p>
      </div>

      {successMsg && (
        <div className="mx-5 mt-4 p-3 bg-indigo-50 border border-indigo-200 text-indigo-805 bg-indigo-50 text-indigo-750 text-sm rounded-lg flex items-center gap-2 animate-fade-in" id="export-success-banner">
          <ShieldCheck className="w-4 h-4 text-indigo-650 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* CSV Exporter Column */}
        <div className="space-y-4 border-b md:border-b-0 md:border-r border-slate-200 pb-6 md:pb-0 md:pr-8" id="csv-exporters-col">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-650">
              <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Financial Ledger CSV Exporter</h3>
              <p className="text-xs text-slate-550">Export granular list entries for external accounting tools.</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg text-xs space-y-4 font-sans">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Statement Target Month</label>
              <select
                value={exportMonth}
                onChange={(e) => setExportMonth(e.target.value)}
                className="w-full px-3 py-2 border border-slate-250 bg-white rounded text-slate-900 font-mono"
              >
                <option value="2026-05">May 2026 (Operational)</option>
                <option value="2026-04">April 2026 (Historical)</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleExportTransactionsCSV}
                className="w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Cash Ledger CSV
              </button>

              <button
                onClick={handleExportMembersCSV}
                className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 text-slate-800 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Registry Directory CSV
              </button>
            </div>
          </div>
        </div>

        {/* Minutes/Oversight Exporter Column */}
        <div className="space-y-4" id="minutes-exporters-col">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-650">
              <FileText className="w-4.5 h-4.5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Executive Scribe Minutes Exporter</h3>
              <p className="text-xs text-slate-550 font-sans">Assemble comprehensive summaries containing bylaws, boards, and recorded minutes.</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg text-xs space-y-4">
            <p className="text-slate-500 leading-relaxed text-[11px] font-sans">
              Exporting the governance packet generates a master corporate packet layout that satisfies public auditing frameworks and compliance boards. All active minutes uploads are automatically bundled.
            </p>

            <div className="space-y-2 pt-1 font-sans">
              <button
                onClick={handleExportMinutesPacket}
                className="w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <FileDown className="w-4 h-4" /> Download Governance Audit Packet (.txt)
              </button>

              <button
                onClick={() => {
                  window.print();
                }}
                className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 text-slate-800 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Full Audit Summary Sheet
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
