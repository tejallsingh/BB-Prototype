import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  Loader2,
  Search,
  ShieldAlert,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SitePhotoScene } from './SitePhotoScene';

export function ContractorDashboard() {
  const {
    sites,
    workers,
    alerts,
    photoAudits,
    payments,
    agnesLoading,
    agnesError,
    clearAgnesError,
    registerWorker,
    toggleWorkerAttendance,
    recordCashPayment,
    verifySitePhotoWithAgnes,
    resolveAlert,
  } = usePlatform();

  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Register Worker State
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTrade, setNewTrade] = useState('Mason');
  const [newSiteId, setNewSiteId] = useState(sites[0]?.id ?? 'site-riverside');
  const [newWage, setNewWage] = useState('800');
  const [newPhone, setNewPhone] = useState('+91 98');

  // Wage Assignment State
  const [wageWorkerId, setWageWorkerId] = useState(workers[0]?.id ?? '');
  const [cashAmount, setCashAmount] = useState('5000');
  const [dailyRateInput, setDailyRateInput] = useState('800');
  const [generatedOtpBanner, setGeneratedOtpBanner] = useState<string | null>(null);

  // Site Photo Upload & Agnes AI Verification State
  const [auditSiteId, setAuditSiteId] = useState(sites[0]?.id ?? 'site-riverside');
  const [auditNotes, setAuditNotes] = useState(
    'Morning 08:15 AM muster photograph at Sector 12 masonry bay.'
  );
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | undefined>(undefined);
  const [uploadedBase64, setUploadedBase64] = useState<string | undefined>(undefined);
  const [uploadedMime, setUploadedMime] = useState<string | undefined>(undefined);

  const filteredWorkers = workers.filter((w) => {
    const matchesSite = siteFilter === 'all' || w.siteId === siteFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q || w.name.toLowerCase().includes(q) || w.trade.toLowerCase().includes(q);
    return matchesSite && matchesQuery;
  });

  const presentCount = workers.filter((w) => w.checkedInToday).length;
  const awaitingOtpCount = payments.filter((p) => p.status === 'AWAITING_OTP').length;
  const openAlerts = alerts.filter((a) => a.status !== 'Resolved');

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    registerWorker({
      name: newName.trim(),
      trade: newTrade,
      siteId: newSiteId,
      dailyWage: Number(newWage) || 800,
      phone: newPhone.trim() || '+91 98110 00000',
    });
    setNewName('');
    setNewPhone('+91 98');
    setShowRegisterForm(false);
  };

  const handleWageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wageWorkerId) return;
    const otp = recordCashPayment(
      wageWorkerId,
      Number(cashAmount) || 0,
      Number(dailyRateInput) || 800
    );
    const workerObj = workers.find((w) => w.id === wageWorkerId);
    if (otp && workerObj) {
      setGeneratedOtpBanner(
        `Recorded ₹${Number(cashAmount).toLocaleString('en-IN')} cash tranche for ${workerObj.name}. SMS OTP (${otp}) sent to Worker App for acknowledgement.`
      );
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!dataUrl) return;
      setUploadedPreviewUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        setUploadedBase64(dataUrl.slice(commaIdx + 1));
        setUploadedMime(file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAgnesPhotoAudit = async () => {
    await verifySitePhotoWithAgnes({
      siteId: auditSiteId,
      uploadedBy: 'Site Contractor Lead',
      notes: auditNotes,
      imageBase64: uploadedBase64,
      mimeType: uploadedMime,
      imageDataUrl: uploadedPreviewUrl,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1565C0]">
            Contractor Operations Desk · Shakti Infra &amp; Partner Sites
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            Workforce Muster, Site Photos &amp; Wage Assignment
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowRegisterForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showRegisterForm ? 'Close Form' : 'Register Worker'}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Rostered Workers</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {workers.length}
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Across {sites.length} active sites</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Present Today</div>
          <div className="mt-1.5 text-2xl font-bold text-[#1565C0] font-mono tabular-nums">
            {presentCount} / {workers.length}
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Live muster check-ins</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Awaiting Worker OTP</div>
          <div className="mt-1.5 text-2xl font-bold text-[#F57C00] font-mono tabular-nums">
            {awaitingOtpCount} Records
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Pending cash confirmation</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Agnes AI Alerts</div>
          <div className="mt-1.5 text-2xl font-bold text-[#D32F2F] font-mono tabular-nums">
            {openAlerts.length} Open
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Flagged for human review</div>
        </div>
      </section>

      {/* Register Worker Drawer */}
      {showRegisterForm && (
        <form
          onSubmit={handleRegisterSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Register New Site Worker
            </h2>
            <span className="text-xs text-[#6D6D6D]">Adds immediately to shared muster</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Rajesh Patel"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Trade / Skill</label>
              <select
                value={newTrade}
                onChange={(e) => setNewTrade(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              >
                <option value="Labourer">Labourer</option>
                <option value="Mason">Mason</option>
                <option value="Electrician">Electrician</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Painter">Painter</option>
                <option value="Bar Bender">Bar Bender</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Assigned Site</label>
              <select
                value={newSiteId}
                onChange={(e) => setNewSiteId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                Daily Wage (₹)
              </label>
              <input
                type="number"
                min={300}
                max={3000}
                value={newWage}
                onChange={(e) => setNewWage(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Mobile Number</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowRegisterForm(false)}
              className="px-4 py-2 text-xs font-semibold text-[#6D6D6D] hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#F57C00] hover:bg-[#E65100] text-white text-xs font-semibold cursor-pointer"
            >
              Save &amp; Add to Muster
            </button>
          </div>
        </form>
      )}

      {/* Quick Operations Row: Upload Site Photo for Agnes AI + Wage Assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* UPLOAD SITE PHOTO & AGNES AI VERIFICATION */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <Camera className="w-5 h-5 text-[#1565C0]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Upload Site Photo · Agnes AI Verification
                </h2>
              </div>
              <span className="text-xs font-medium text-[#1565C0]">Vision Audit</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Target Site</label>
                <select
                  value={auditSiteId}
                  onChange={(e) => setAuditSiteId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.checkedInToday} checked in)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                  Site Photo (Optional File)
                </label>
                <label className="h-10 px-3 rounded-lg border border-dashed border-slate-300 bg-[#FAFAFA] hover:border-[#1565C0] flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#1565C0] shrink-0" />
                  <span className="truncate">
                    {uploadedPreviewUrl ? 'Photo Attached (Change)' : 'Choose Site Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                Shift Muster Notes
              </label>
              <input
                type="text"
                value={auditNotes}
                onChange={(e) => setAuditNotes(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            {uploadedPreviewUrl && (
              <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100">
                <img
                  src={uploadedPreviewUrl}
                  alt="Uploaded construction site muster preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {agnesError && (
              <div className="mb-4 p-3 rounded-lg border border-[#D32F2F]/30 bg-[#D32F2F]/5 text-xs text-[#D32F2F] flex items-center justify-between gap-3">
                <span>{agnesError}</span>
                <button
                  type="button"
                  onClick={clearAgnesError}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={agnesLoading}
            onClick={handleRunAgnesPhotoAudit}
            className="w-full h-11 rounded-lg bg-[#1565C0] hover:bg-[#0D47A1] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {agnesLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Agnes AI Analyzing Site Roster &amp; Photo...</span>
              </>
            ) : (
              <>
                <ClipboardCheck className="w-4 h-4" />
                <span>Verify Attendance Against Site Photo</span>
              </>
            )}
          </button>
        </section>

        {/* WAGE ASSIGNMENT & CASH RECORDING */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <form onSubmit={handleWageSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <IndianRupee className="w-5 h-5 text-[#F57C00]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Wage Assignment &amp; Cash Payment Record
                </h2>
              </div>
              <span className="text-xs text-[#6D6D6D]">Triggers Worker SMS OTP</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Select Worker</label>
              <select
                value={wageWorkerId}
                onChange={(e) => {
                  const id = e.target.value;
                  setWageWorkerId(id);
                  const w = workers.find((x) => x.id === id);
                  if (w) setDailyRateInput(String(w.dailyWage));
                }}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} · {w.trade} ({w.siteName})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                  Daily Rate (₹)
                </label>
                <input
                  type="number"
                  value={dailyRateInput}
                  onChange={(e) => setDailyRateInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                  Cash Tranche (₹)
                </label>
                <input
                  type="number"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
              </div>
            </div>

            {generatedOtpBanner && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                {generatedOtpBanner}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-[#F57C00] hover:bg-[#E65100] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Assign Wage &amp; Send Worker OTP
            </button>
          </form>
        </section>
      </div>

      {/* ATTENDANCE TRACKING TABLE */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#1565C0]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Daily Attendance Tracking &amp; Roster
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6D6D6D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search worker or trade..."
                className="h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              aria-label="Filter workers by site"
              className="h-9 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
            >
              <option value="all">All Sites</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-[#6D6D6D] bg-[#FAFAFA]">
                <th className="py-3 px-6">Worker</th>
                <th className="py-3 px-4">Site</th>
                <th className="py-3 px-4 text-right">Daily Wage</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Agnes Audit</th>
                <th className="py-3 px-6 text-right">Attendance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredWorkers.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="font-semibold text-slate-900">{w.name}</div>
                    <div className="text-xs text-[#6D6D6D]">
                      {w.trade} · <span className="font-mono">{w.phone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{w.siteName}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    ₹{w.dailyWage}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700">
                    {w.checkedInToday ? `Present · ${w.checkInTime}` : 'Not Checked In'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        w.attendanceStatus === 'MATCH'
                          ? 'text-emerald-700'
                          : w.attendanceStatus === 'CHECK'
                            ? 'text-[#F57C00]'
                            : 'text-[#D32F2F]'
                      }`}
                    >
                      {w.attendanceStatus === 'MATCH' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{w.attendanceStatus}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => toggleWorkerAttendance(w.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        w.checkedInToday
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-[#1565C0] text-white hover:bg-[#0D47A1]'
                      }`}
                    >
                      {w.checkedInToday ? 'Mark Absent' : 'Mark Present'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* RECENT PHOTO AUDITS & AGNES AI ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Recent Site Photo Audits */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Recent Site Photo Audits
          </h2>

          <div className="space-y-5">
            {photoAudits.slice(0, 3).map((audit) => (
              <div key={audit.id} className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0">
                {audit.imageDataUrl ? (
                  <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 mb-3">
                    <img
                      src={audit.imageDataUrl}
                      alt={`Site muster at ${audit.siteName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mb-3">
                    <SitePhotoScene
                      variant={audit.sceneVariant}
                      detectedCount={audit.agnesDetectedCount}
                      siteName={audit.siteName}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="text-[#6D6D6D]">
                    {audit.uploadedAt} · {audit.uploadedBy}
                  </span>
                  <span
                    className={`font-bold ${
                      audit.status === 'MATCH'
                        ? 'text-emerald-700'
                        : audit.status === 'CHECK'
                          ? 'text-[#F57C00]'
                          : 'text-[#D32F2F]'
                    }`}
                  >
                    {audit.status}
                  </span>
                </div>

                <div className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                  {audit.agnesDetectedCount} Observed vs {audit.checkedInRoster} Checked In
                </div>
                <p className="text-xs text-[#6D6D6D] mt-1 leading-relaxed">
                  {audit.findingSummary}
                </p>
                <p className="text-xs text-[#1565C0] font-medium mt-1.5">
                  Human review: {audit.humanReviewAction}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Agnes AI Alerts */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#D32F2F]" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Agnes AI Alerts &amp; Discrepancies
              </h2>
            </div>
            <span className="text-xs text-[#6D6D6D]">Humans decide all disputes</span>
          </div>

          <div className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <div key={alert.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-semibold text-[#6D6D6D]">
                    {alert.category} · {alert.siteName}
                  </span>
                  <span
                    className={`font-bold ${
                      alert.severity === 'HIGH'
                        ? 'text-[#D32F2F]'
                        : alert.severity === 'MEDIUM'
                          ? 'text-[#F57C00]'
                          : 'text-[#6D6D6D]'
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                <p className="text-xs text-[#6D6D6D] mt-1 leading-relaxed">{alert.detail}</p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#6D6D6D]">{alert.detectedAt}</span>
                  {alert.status === 'Resolved' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Human Verified</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resolveAlert(alert.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#1565C0] text-xs font-semibold text-slate-800 hover:text-[#1565C0] transition-colors cursor-pointer"
                    >
                      Mark Reviewed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
