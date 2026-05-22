/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Meeting, Member, ReminderQueueItem } from '../types';
import { Calendar, Clock, MapPin, Plus, Trash2, Users, BellRing, Mail, Send, CheckCircle, Flame, FileEdit, CheckCheck } from 'lucide-react';

interface MeetingSchedulerProps {
  meetings: Meeting[];
  members: Member[];
  onAddMeeting: (meeting: Meeting) => void;
  onUpdateMeeting: (meeting: Meeting) => void;
  onDeleteMeeting: (id: string) => void;
  reminders: ReminderQueueItem[];
  onTriggerRemindersScan: () => void;
}

export default function MeetingScheduler({
  meetings,
  members,
  onAddMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  reminders,
  onTriggerRemindersScan,
}: MeetingSchedulerProps) {
  const [activeTab, setActiveTab] = useState<'schedule' | 'reminders'>('schedule');

  // Input States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

  const [title, setTitle] = useState('');
  const [datetime, setDatetime] = useState('');
  const [venue, setVenue] = useState('');
  const [agenda, setAgenda] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);
  const [minutesDraft, setMinutesDraft] = useState('');

  // Cron Simulation State
  const [cronRunning, setCronRunning] = useState(false);
  const [cronLogs, setCronLogs] = useState<string[]>([]);

  const handleOpenNewForm = () => {
    setEditingMeeting(null);
    setTitle('');
    setDatetime('2026-05-30T10:00');
    setVenue('');
    setAgenda('');
    setAttendees([]);
    setMinutesDraft('');
    setIsFormOpen(true);
  };

  const handleOpenEditMinutes = (m: Meeting) => {
    setEditingMeeting(m);
    setTitle(m.title);
    setDatetime(m.datetime);
    setVenue(m.venue);
    setAgenda(m.agenda);
    setAttendees(m.attendees);
    setMinutesDraft(m.minutesDraft || '');
    setIsFormOpen(true);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMeeting) {
      onUpdateMeeting({
        ...editingMeeting,
        title,
        datetime,
        venue,
        agenda,
        attendees,
        minutesDraft: minutesDraft || undefined,
      });
    } else {
      const newM: Meeting = {
        id: `meet-${Date.now()}`,
        title,
        datetime,
        venue,
        agenda,
        status: 'Scheduled',
        reminderStatus: 'Scheduled (24h before)',
        attendees,
      };
      onAddMeeting(newM);
    }
    setIsFormOpen(false);
  };

  const handleSimulateScheduler = () => {
    setCronRunning(true);
    setCronLogs((prev) => [...prev, `[${new Date().toISOString().substring(11, 19)}] Cron daemon started scan...`]);
    
    setTimeout(() => {
      onTriggerRemindersScan();
      setCronRunning(false);
      setCronLogs((prev) => [
        ...prev,
        `[${new Date().toISOString().substring(11, 19)}] Cron triggered successfully. Found pending reminders due within 24 hours.`,
        `[${new Date().toISOString().substring(11, 19)}] Dispatched email/SMS packets. Statuses updated to 'Sent'.`
      ]);
    }, 1200);
  };

  const handleToggleAttendee = (id: string) => {
    if (attendees.includes(id)) {
      setAttendees(attendees.filter(a => a !== id));
    } else {
      setAttendees([...attendees, id]);
    }
  };

  // Quick formatted date string
  const formatDatetime = (dtStr: string) => {
    const dt = new Date(dtStr);
    return dt.toLocaleDateString('en-GB', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden" id="meetings-gov-module">
      <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Governance Calendar & Automated Alerts</h2>
          <p className="text-sm text-slate-500">Coordinate weekly/monthly board meetings, publish agendas, draft minutes, and view the CRM dispatch logs.</p>
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'schedule'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Schedules & Minutes
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'reminders'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Automated Alerts Queue
          </button>
        </div>
      </div>

      <div className="p-6">
        {activeTab === 'schedule' && (
          <div className="space-y-6" id="schedules-view-tab">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-950 font-sans">Upcoming & Historic Gatherings</h3>
                <p className="text-xs text-slate-500">Board meetings and social agenda rosters with linked attendee rolls.</p>
              </div>
              <button
                onClick={handleOpenNewForm}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Schedule General Meeting
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {meetings.map((m) => (
                <div key={m.id} className="p-5 rounded-xl border border-slate-200 bg-slate-55/35 bg-slate-50/50 space-y-4 hover:border-slate-350 transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase mb-2 ${
                        m.status === 'Completed'
                          ? 'bg-slate-200 text-slate-700'
                          : m.status === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-indigo-150 text-indigo-805 bg-indigo-50 text-indigo-750 font-semibold'
                      }`}>
                        {m.status}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">{m.title}</h4>
                    </div>
                    <button
                      onClick={() => onDeleteMeeting(m.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors shrink-0 p-1"
                      title="Discard Meeting"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 font-sans border-t border-slate-150 border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-medium">{formatDatetime(m.datetime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{m.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{m.attendees.length} Board Officers Invited</span>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 bg-white p-3 rounded-lg border border-slate-100">
                    <p className="font-bold text-slate-800">Operational Agenda:</p>
                    <p className="text-slate-600 whitespace-pre-line text-[11px] leading-relaxed">{m.agenda}</p>
                  </div>

                  {m.minutesDraft ? (
                    <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg text-xs space-y-1">
                      <p className="font-extrabold text-slate-800 flex items-center gap-1">
                        <CheckCheck className="w-3.5 h-3.5 text-slate-600" /> Transcribed Minutes:
                      </p>
                      <p className="text-slate-550 font-mono text-[10px] leading-relaxed italic whitespace-pre-line">
                        {m.minutesDraft}
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-lg text-xs text-amber-900 flex items-center justify-between gap-2">
                      <span className="text-[11px]">Minutes transcription is outstanding for this item.</span>
                      <button
                        onClick={() => handleOpenEditMinutes(m)}
                        className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-bold transition-all"
                      >
                        Draft Now
                      </button>
                    </div>
                  )}

                  {m.status === 'Completed' && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleOpenEditMinutes(m)}
                        className="text-xs text-slate-550 hover:text-slate-905 flex items-center gap-1 py-1 font-semibold hover:underline"
                      >
                        <FileEdit className="w-3.5 h-3.5" /> Edit Recorded Minutes
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reminders' && (
          <div className="space-y-6 animate-fade-in" id="reminders-view-tab">
            <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-850 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 bg-slate-800 text-amber-400 text-[10px] font-mono py-0.5 px-2 rounded-full border border-slate-750">
                  <Flame className="w-3 h-3 text-amber-500 animate-pulse animate-bounce" /> 24-Hour Automated Cron Scheduler
                </span>
                <h3 className="text-base font-bold tracking-tight">Active SMS & Email Governance Broadcasts</h3>
                <p className="text-xs text-slate-400">The platform evaluates this queue every 60 seconds with self-referential alerts logic to trigger notifications precisely 24 hours before event commencement.</p>
              </div>
              <button
                onClick={handleSimulateScheduler}
                disabled={cronRunning}
                className="self-start md:self-auto px-5 py-2.5 bg-emerald-580 hover:bg-emerald-600 bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {cronRunning ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" /> Evaluating Queue...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Force Execution Scan
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Reminders list */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Scheduled Communications Queue ({reminders.length})</h4>
                
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-110 overflow-y-auto divide-y divide-slate-100">
                  {reminders.map((r) => (
                    <div key={r.id} className="p-4 bg-white hover:bg-slate-50/50 flex flex-col sm:flex-row justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{r.recipientName}</span>
                          <span className="text-[10px] font-mono text-slate-400">({r.recipientEmail})</span>
                        </div>
                        <p className="text-slate-500">
                          Reminder for: <span className="font-semibold text-slate-700">{r.meetingTitle}</span>
                        </p>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Due: {r.scheduledTime}
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-bold uppercase text-[9px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                            {r.type}
                          </span>
                        </div>
                      </div>

                      <div className="sm:self-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          r.status === 'Sent'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : r.status === 'Failed'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700 border border-amber-200/50 animate-pulse'
                        }`}>
                          {r.status === 'Sent' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {r.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cron logs viewer */}
              <div className="bg-slate-950 text-slate-300 p-4 rounded-xl border border-slate-800 font-mono text-xs space-y-4 self-start h-full">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-400">Scheduler Logs (CRON)</span>
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
                </div>
                
                <div className="space-y-1.5 max-h-80 overflow-y-auto leading-relaxed text-[11px] text-zinc-400">
                  <p className="text-zinc-500">[2026-05-22 00:00:01] CRON daemon running in multi-tenant sandboxed zone</p>
                  <p className="text-zinc-500">[2026-05-22 00:05:00] Job #0124 (Daily General Statement Export) executed smoothly.</p>
                  {cronLogs.map((log, idx) => (
                    <p key={idx} className="text-slate-100">
                      {log}
                    </p>
                  ))}
                  {cronLogs.length === 0 && (
                    <p className="text-zinc-650 italic text-zinc-600">No manual executions captured. Click the 'Force Execution Scan' button above to simulate 24h checks.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scheduler Dialog Box */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4 animate-fade-in" id="scheduler-dialog-backdrop">
          <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-slide-up">
            <div className="border-b border-slate-200 bg-slate-50/70 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  {editingMeeting ? 'Minutes Transcription & Agenda Coordinator' : 'Schedule Executive Assembly'}
                </h3>
                <p className="text-xs text-slate-500">Coordinate and record governance actions safely.</p>
              </div>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                onClick={() => setIsFormOpen(false)}
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Meeting Name / Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Budget Oversight Audit"
                  className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-905"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={datetime}
                    onChange={(e) => setDatetime(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-254 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Venue / Video Link</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Clubhouse conference or Google Meet link"
                    className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-905 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Meeting Agenda Items (one per line)</label>
                <textarea
                  required
                  rows={3}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="1. Address previous month accounts&#10;2. Schedule sports cup budgets..."
                  className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              {editingMeeting && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Transubstantiated Meeting Minutes (Scribe Mode)</label>
                  <textarea
                    rows={4}
                    value={minutesDraft}
                    onChange={(e) => setMinutesDraft(e.target.value)}
                    placeholder="Provide a written layout of the outcomes, agreements, resolutions..."
                    className="w-full px-3.5 py-2 border border-slate-250 rounded-lg text-xs text-slate-900 focus:outline-hidden font-mono text-[11px]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Select Invited Board Attendees ({attendees.length})</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-50 border border-slate-150 rounded-lg">
                  {members.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleAttendee(m.id)}
                      className={`px-2.5 py-1.5 text-left rounded border transition-colors text-[11px] truncate flex items-center justify-between text-slate-700 ${
                        attendees.includes(m.id)
                          ? 'border-indigo-200 bg-indigo-50/70 font-semibold text-indigo-900'
                          : 'border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50'
                      }`}
                    >
                      <span>{m.name}</span>
                      {attendees.includes(m.id) && <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="px-4 py-2 border border-slate-205 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg cursor-pointer"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-901 hover:bg-slate-800 bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {editingMeeting ? 'Archive Minutes' : 'Commit Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Stub for close icon inside file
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
