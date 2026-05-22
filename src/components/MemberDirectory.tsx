/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Member, Position } from '../types';
import { Search, UserPlus, Mail, Phone, Calendar, User, MoreVertical, Edit2, ShieldAlert, Check, XCircle, DollarSign, Filter } from 'lucide-react';

interface MemberDirectoryProps {
  members: Member[];
  positions: Position[];
  onAddMember: (member: Member) => void;
  onUpdateMember: (member: Member) => void;
}

export default function MemberDirectory({
  members,
  positions,
  onAddMember,
  onUpdateMember,
}: MemberDirectoryProps) {
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // New/Edit Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  // Form input states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPositionId, setFormPositionId] = useState(positions[3]?.id || 'pos-member');
  const [formStatus, setFormStatus] = useState<'Active' | 'Suspended' | 'Pending'>('Active');
  const [formUrl, setFormUrl] = useState('');

  // Search filter math
  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.phone.includes(searchTerm);
    const matchesPosition = selectedPosition === 'all' || m.positionId === selectedPosition;
    const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus;
    return matchesSearch && matchesPosition && matchesStatus;
  });

  const getPositionName = (posId: string) => {
    return positions.find((p) => p.id === posId)?.name || 'Guest / Observer';
  };

  const handleOpenAddForm = () => {
    setEditingMember(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormPositionId(positions[3]?.id || 'pos-member');
    setFormStatus('Active');
    setFormUrl(`https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?q=80&w=150&auto=format&fit=crop`);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (member: Member) => {
    setEditingMember(member);
    setFormName(member.name);
    setFormEmail(member.email);
    setFormPhone(member.phone);
    setFormPositionId(member.positionId);
    setFormStatus(member.status);
    setFormUrl(member.avatarUrl || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      onUpdateMember({
        ...editingMember,
        name: formName,
        email: formEmail,
        phone: formPhone,
        positionId: formPositionId,
        status: formStatus,
        avatarUrl: formUrl || undefined,
      });
    } else {
      const newMember: Member = {
        id: `mem-${Date.now()}`,
        name: formName,
        email: formEmail,
        phone: formPhone,
        positionId: formPositionId,
        joinDate: new Date().toISOString().split('T')[0],
        status: formStatus,
        avatarUrl: formUrl || undefined,
        contributionTotal: 0,
      };
      onAddMember(newMember);
    }
    setIsFormOpen(false);
  };

  const handleToggleStatus = (member: Member) => {
    const nextStatus = member.status === 'Active' ? 'Suspended' : 'Active';
    onUpdateMember({
      ...member,
      status: nextStatus,
    });
  };

  return (
    <div className="space-y-6" id="member-director-module">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Governance & Member Directory</h2>
            <p className="text-sm text-slate-500">Search members, update board positions, allocate permission levels, and secure directory access.</p>
          </div>
          <button
            onClick={handleOpenAddForm}
            className="self-start md:self-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="enroll-member-btn"
          >
            <UserPlus className="w-4 h-4" /> Enroll New Member
          </button>
        </div>

        {/* Filters Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200/90 rounded-xl mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-800 bg-white focus:outline-hidden focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="grow px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-850 bg-white"
            >
              <option value="all">All Board Positions</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="grow px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-850 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Pending">Pending Audit</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="member-director-table">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Officer Position</th>
                <th className="py-3 px-4">Enrolled Contact Details</th>
                <th className="py-3 px-4">Dues Contributed</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        {member.avatarUrl ? (
                          <img
                            src={member.avatarUrl}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 grayscale-30"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                            <User className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{member.name}</p>
                          <p className="text-[10px] text-slate-450 font-mono">ID: {member.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                        member.positionId.includes('chairman')
                          ? 'bg-slate-900 text-white'
                          : member.positionId.includes('treasurer')
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : member.positionId.includes('secretary')
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {getPositionName(member.positionId)}
                      </span>
                    </td>
                    <td className="py-4 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{member.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px]">{member.phone}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-slate-900 font-semibold font-mono">
                        <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                        <span>{member.contributionTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Member since {member.joinDate}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        member.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-250/50'
                          : member.status === 'Suspended'
                          ? 'bg-red-50 text-red-700 border border-red-250/50'
                          : 'bg-amber-50 text-amber-700 border border-amber-250/50'
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleStatus(member)}
                          className={`p-1.5 rounded-md border transition-colors ${
                            member.status === 'Active'
                              ? 'border-red-200 hover:bg-red-50 text-red-600'
                              : 'border-emerald-250 hover:bg-emerald-55 text-emerald-600'
                          }`}
                          title={member.status === 'Active' ? 'Suspend Club Privileges' : 'Reactivate Dues Status'}
                        >
                          {member.status === 'Active' ? <XCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleOpenEditForm(member)}
                          className="p-1.5 border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 text-slate-600 transition-colors"
                          title="Edit Officer Profile"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 font-mono">
                    No registry members match current criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enroll/Edit Drawer Panel */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4 animate-fade-in" id="officer-edit-backdrop">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-slide-up">
            <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  {editingMember ? 'Edit Officer Credentials' : 'Enroll New Society Member'}
                </h3>
                <p className="text-xs text-slate-500">All data is written to this specific organization's tenant vault.</p>
              </div>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                onClick={() => setIsFormOpen(false)}
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Samuel J. Higgins"
                  className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="s.higgins@gmail.com"
                    className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Telephone Contact</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+1 (555) 901-2032"
                    className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Assigned Executive Role</label>
                  <select
                    value={formPositionId}
                    onChange={(e) => setFormPositionId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 bg-white"
                  >
                    {positions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Account Vault Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Active' | 'Suspended' | 'Pending')}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 bg-white"
                  >
                    <option value="Active">Active / Paid</option>
                    <option value="Suspended">Suspended / Backlog</option>
                    <option value="Pending">Pending Audit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Officer Avatar Picture (URL)</label>
                <input
                  type="text"
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 truncate focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg cursor-pointer"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-905 hover:bg-slate-800 bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {editingMember ? 'Commit Credentials' : 'Enroll & Verify Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
