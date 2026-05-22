/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Organization, Position } from '../types';
import { Shield, FileText, Plus, Trash2, Edit3, CheckCircle2, AlertCircle } from 'lucide-react';

interface OrganizationSettingsProps {
  organization: Organization;
  onUpdateOrganization: (org: Organization) => void;
  positions: Position[];
  onUpdatePositions: (positions: Position[]) => void;
}

export default function OrganizationSettings({
  organization,
  onUpdateOrganization,
  positions,
  onUpdatePositions,
}: OrganizationSettingsProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'constitution' | 'positions'>('profile');
  
  // Profile state
  const [orgName, setOrgName] = useState(organization.name);
  const [orgCategory, setOrgCategory] = useState(organization.category);
  const [orgReg, setOrgReg] = useState(organization.registrationNumber);
  const [orgEmail, setOrgEmail] = useState(organization.contactEmail);
  const [orgPhone, setOrgPhone] = useState(organization.contactPhone);
  const [statusMsg, setStatusMsg] = useState('');

  // Constitution state
  const [constitutionText, setConstitutionText] = useState(organization.constitutionText);
  const [newRule, setNewRule] = useState('');
  const [rules, setRules] = useState<string[]>(organization.rules);

  // Positions state
  const [newPosName, setNewPosName] = useState('');
  const [newPosPermissions, setNewPosPermissions] = useState({
    manageOrganization: false,
    editConstitution: false,
    manageMembers: true,
    scheduleMeetings: true,
    viewFinancials: true,
    manageTransactions: false,
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateOrganization({
      ...organization,
      name: orgName,
      category: orgCategory,
      registrationNumber: orgReg,
      contactEmail: orgEmail,
      contactPhone: orgPhone,
    });
    showSuccess('Organization profile updated securely!');
  };

  const handleUpdateConstitution = () => {
    onUpdateOrganization({
      ...organization,
      constitutionText,
      rules,
    });
    showSuccess('Constitution & Club Rules successfully updated!');
  };

  const handleAddRule = () => {
    if (!newRule.trim()) return;
    const updatedRules = [...rules, newRule.trim()];
    setRules(updatedRules);
    setNewRule('');
    onUpdateOrganization({
      ...organization,
      rules: updatedRules,
    });
  };

  const handleRemoveRule = (index: number) => {
    const updatedRules = rules.filter((_, i) => i !== index);
    setRules(updatedRules);
    onUpdateOrganization({
      ...organization,
      rules: updatedRules,
    });
  };

  const handleCreatePosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPosName.trim()) return;
    const newPosId = `pos-${Date.now()}`;
    const newPosition: Position = {
      id: newPosId,
      name: newPosName.trim(),
      level: 3,
      permissions: { ...newPosPermissions },
      isCustom: true,
    };
    onUpdatePositions([...positions, newPosition]);
    setNewPosName('');
    setNewPosPermissions({
      manageOrganization: false,
      editConstitution: false,
      manageMembers: true,
      scheduleMeetings: true,
      viewFinancials: true,
      manageTransactions: false,
    });
    showSuccess(`Position '${newPosition.name}' created with custom permission gates.`);
  };

  const handleDeletePosition = (posId: string) => {
    onUpdatePositions(positions.filter((p) => p.id !== posId));
    showSuccess('Custom position removed.');
  };

  const togglePermission = (posId: string, permissionKey: keyof typeof newPosPermissions) => {
    const updated = positions.map((p) => {
      if (p.id === posId) {
        return {
          ...p,
          permissions: {
            ...p.permissions,
            [permissionKey]: !p.permissions[permissionKey],
          },
        };
      }
      return p;
    });
    onUpdatePositions(updated);
  };

  const showSuccess = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden" id="org-settings">
      <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Organization Setup & Registry</h2>
          <p className="text-sm text-slate-500">Configure tenant parameters, governance bylaws, and roles permissions.</p>
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'profile'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tenant Profile
          </button>
          <button
            onClick={() => setActiveTab('constitution')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'constitution'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Constitution
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'positions'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Roles & Permissions
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mx-5 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg flex items-center gap-2 animate-fade-in" id="settings-status-success">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="p-6">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6" id="tenant-profile-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Organization Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Category / Industry</label>
                <input
                  type="text"
                  value={orgCategory}
                  onChange={(e) => setOrgCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="e.g. Sports Club, Professional Association"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Government Registration ID</label>
                <input
                  type="text"
                  value={orgReg}
                  onChange={(e) => setOrgReg(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 font-mono"
                  placeholder="e.g. SC-XXXX-XXXX"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Founding Date</label>
                <input
                  type="date"
                  value={organization.foundedDate}
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-100 bg-slate-50 text-slate-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Primary Contact Email</label>
                <input
                  type="email"
                  value={orgEmail}
                  onChange={(e) => setOrgEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Contact Telephone</label>
                <input
                  type="text"
                  value={orgPhone}
                  onChange={(e) => setOrgPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                />
              </div>
            </div>

            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200 text-amber-900 text-xs flex gap-3">
              <Shield className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-semibold mb-0.5">Multi-Tenant Isolation Lock Active</p>
                <p className="text-amber-800">Your database state is uniquely keyed to this organization tenant. Chairmen within other instances or communities can never access your member profiles, meeting schedules, or financial ledgers.</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {/* Constitution Tab */}
        {activeTab === 'constitution' && (
          <div className="space-y-6" id="constitution-editor-tab">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-3">
              <FileText className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Society Constitution, Rules & Regulations (BYLAWS)</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Modify club regulations. All updates are logged in governance archives for general member validation. You can copy-paste markdown formatted rules directly below.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">Draft Bylaws Text (Markdown Supported)</label>
              <textarea
                value={constitutionText}
                onChange={(e) => setConstitutionText(e.target.value)}
                rows={10}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 text-slate-700 text-sm font-mono focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 leading-relaxed"
                placeholder="Write organization constitution articles here..."
              />
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Summary Rules Checklist</h3>
                <p className="text-xs text-slate-500">Short guidelines prominently printed in monthly billing records and digital notification sheets.</p>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {rules.map((rule, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs hover:border-slate-200 text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-slate-200 text-slate-700 font-bold rounded-full flex items-center justify-center font-mono">
                        {idx + 1}
                      </span>
                      <span>{rule}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(idx)}
                      className="text-slate-400 hover:text-red-600 transition-colors p-1"
                      title="Remove Rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="Enter a new short operational guideline..."
                  className="grow px-4 py-2.5 rounded-lg border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddRule(); }}
                />
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleUpdateConstitution}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Save & Broadcast Constitution Changes
              </button>
            </div>
          </div>
        )}

        {/* Roles Tab */}
        {activeTab === 'positions' && (
          <div className="space-y-8" id="roles-editor-tab">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Existing Positions List */}
              <div className="lg:w-2/3 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Current Administrative Positions & Capability Grid</h3>
                  <p className="text-xs text-slate-500">Enable or disable capability gates for office holders. Level 1 indicates high management clearance.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {positions.map((pos) => (
                    <div key={pos.id} className="p-4 bg-slate-50/50 border border-slate-200 rounded-xl space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="inline-block text-[10px] font-bold uppercase py-0.5 px-2 rounded bg-slate-200 text-slate-800 font-mono mb-1">
                            Level {pos.level} {pos.isCustom ? 'Custom' : 'System Default'}
                          </span>
                          <h4 className="text-sm font-bold text-slate-950 font-sans">{pos.name}</h4>
                        </div>
                        {pos.isCustom && (
                          <button
                            onClick={() => handleDeletePosition(pos.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 border-t border-slate-100 pt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Configure Tenant Profile</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.manageOrganization}
                            onChange={() => togglePermission(pos.id, 'manageOrganization')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Edit Constitution & Rules</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.editConstitution}
                            onChange={() => togglePermission(pos.id, 'editConstitution')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Manage Member Directory</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.manageMembers}
                            onChange={() => togglePermission(pos.id, 'manageMembers')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Schedule Meetings</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.scheduleMeetings}
                            onChange={() => togglePermission(pos.id, 'scheduleMeetings')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">View Financials Reports</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.viewFinancials}
                            onChange={() => togglePermission(pos.id, 'viewFinancials')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Sign Transactions/Withdrawals</span>
                          <input
                            type="checkbox"
                            checked={pos.permissions.manageTransactions}
                            onChange={() => togglePermission(pos.id, 'manageTransactions')}
                            className="w-3.5 h-3.5 text-slate-900 accent-slate-900 rounded border-slate-300"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Create New Position form */}
              <div className="lg:w-1/3 bg-slate-50 border border-slate-200 p-5 rounded-xl self-start h-full">
                <form onSubmit={handleCreatePosition} className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest mb-1">Create Custom Office Role</h4>
                    <p className="text-xs text-slate-500">Design an organizational status and assign granular permission access keys immediately.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Role Title</label>
                    <input
                      type="text"
                      value={newPosName}
                      onChange={(e) => setNewPosName(e.target.value)}
                      placeholder="e.g. Vice President, Auditor"
                      className="w-full px-3 py-2 rounded-lg border border-slate-250 text-slate-800 text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      required
                    />
                  </div>

                  <div className="space-y-2 border-t border-slate-200/60 pt-3">
                    <span className="block text-[11px] font-bold text-slate-700 uppercase">Preset Permissions:</span>
                    
                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.manageOrganization}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, manageOrganization: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Manage Tenant Settings</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.editConstitution}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, editConstitution: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Update Constitution Articles</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.manageMembers}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, manageMembers: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Enroll & Dismiss Members</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.scheduleMeetings}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, scheduleMeetings: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Post Meeting Schedules</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.viewFinancials}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, viewFinancials: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Audit Ledger Balances</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-650 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPosPermissions.manageTransactions}
                        onChange={(e) => setNewPosPermissions({...newPosPermissions, manageTransactions: e.target.checked})}
                        className="w-3.5 h-3.5 rounded text-slate-900 accent-slate-900"
                      />
                      <span>Authorise Withdrawals</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Save New Position
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
