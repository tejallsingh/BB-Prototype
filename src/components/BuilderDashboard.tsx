import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { AttendanceAnalyticsChart } from './AttendanceAnalyticsChart';
import { WorkforceDistributionPieChart } from './WorkforceDistributionPieChart';

export function BuilderDashboard() {
  const {
    sites,
    workers,
    issues,
    alerts,
    attendanceSeries,
    ledger,
    disputeBrief,
    agnesLoading,
    agnesError,
    clearAgnesError,
    registerSite,
    resolveAlert,
    updateIssueStatus,
    generateDisputeSummaryWithAgnes,
  } = usePlatform();

  const [showSiteForm, setShowSiteForm] = useState(false);
  const [siteName, setSiteName] = useState('');
  const [siteLocation, setSiteLocation] = useState('');
  const [siteWorkType, setSiteWorkType] = useState('Masonry & Structural');
  const [siteContractor, setSiteContractor] = useState('Shakti Infra Contractors');
  const [siteTargetWorkers, setSiteTargetWorkers] = useState('30');

  const totalRegistered = sites.reduce((sum, s) => sum + s.registeredWorkers, 0);
  const totalCheckedIn = sites.reduce((sum, s) => sum + s.checkedInToday, 0);
  const totalPhotoVerified = sites.reduce((sum, s) => sum + s.photoVerifiedCount, 0);
  const avgCompliance = Math.round(
    sites.reduce((sum, s) => sum + s.complianceScore, 0) / Math.max(1, sites.length)
  );
  const openIssues = issues.filter((i) => i.status !== 'Resolved');
  const activeRiskAlerts = alerts.filter((a) => a.status !== 'Resolved');

  const handleCreateSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !siteLocation.trim()) return;
    const count = Number(siteTargetWorkers) || 25;
    registerSite({
      name: siteName.trim(),
      location: siteLocation.trim(),
      workType: siteWorkType.trim(),
      contractorName: siteContractor.trim(),
      registeredWorkers: count,
      dailyPayrollBudget: count * 820,
    });
    setSiteName('');
    setSiteLocation('');
    setShowSiteForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1565C0]">
            Enterprise Builder Console · Multi-Site Governance
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            Portfolio Compliance, Workforce &amp; Agnes Risk Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={agnesLoading}
            onClick={generateDisputeSummaryWithAgnes}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1565C0] hover:bg-[#0D47A1] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {agnesLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            <span>Generate Agnes Dispute Brief</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSiteForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F57C00] hover:bg-[#E65100] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showSiteForm ? 'Cancel' : 'Register Site'}</span>
          </button>
        </div>
      </div>

      {/* Register Site Form */}
      {showSiteForm && (
        <form
          onSubmit={handleCreateSite}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Register New Construction Site
            </h2>
            <span className="text-xs text-[#6D6D6D]">Published to Contractors &amp; Workers</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Site Name</label>
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="e.g. Yamuna Freight Hub"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Location</label>
              <input
                type="text"
                required
                value={siteLocation}
                onChange={(e) => setSiteLocation(e.target.value)}
                placeholder="e.g. Sector 18"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">Work Type</label>
              <input
                type="text"
                value={siteWorkType}
                onChange={(e) => setSiteWorkType(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                Lead Contractor
              </label>
              <input
                type="text"
                value={siteContractor}
                onChange={(e) => setSiteContractor(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6D6D6D] mb-1">
                Planned Workforce
              </label>
              <input
                type="number"
                min={5}
                value={siteTargetWorkers}
                onChange={(e) => setSiteTargetWorkers(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold cursor-pointer"
            >
              Submit &amp; Publish Site
            </button>
          </div>
        </form>
      )}

      {/* Executive 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Total Workforce Count</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalCheckedIn} / {totalRegistered}
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">
            {totalPhotoVerified} photo-verified today
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Portfolio Compliance</div>
          <div className="mt-1.5 text-2xl font-bold text-[#1565C0] font-mono tabular-nums">
            {avgCompliance}%
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">PPE, muster &amp; wage alignment</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Active Worker Issues</div>
          <div className="mt-1.5 text-2xl font-bold text-[#F57C00] font-mono tabular-nums">
            {openIssues.length} Open
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Safety &amp; wage grievances</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-[#6D6D6D]">Agnes Risk Alerts</div>
          <div className="mt-1.5 text-2xl font-bold text-[#D32F2F] font-mono tabular-nums">
            {activeRiskAlerts.length} Flagged
          </div>
          <div className="mt-1 text-xs text-[#6D6D6D]">Anomalies awaiting review</div>
        </div>
      </section>

      {/* Agnes AI Error Notice */}
      {agnesError && (
        <div className="p-4 rounded-xl border border-[#D32F2F]/30 bg-[#D32F2F]/5 text-sm text-[#D32F2F] flex items-center justify-between gap-4">
          <span>{agnesError}</span>
          <button
            type="button"
            onClick={clearAgnesError}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Agnes AI Dispute Summary Panel (if generated or default prompt) */}
      {disputeBrief && (
        <section className="bg-white border border-[#1565C0]/30 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Agnes AI Executive Dispute &amp; Risk Summary
              </h2>
              <p className="text-xs text-[#6D6D6D]">
                Generated at {disputeBrief.generatedAt} · Surfaces inconsistencies for human resolution
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-800 leading-relaxed">{disputeBrief.executiveBrief}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div>
              <h3 className="text-xs font-bold text-[#F57C00] mb-2">Dispute Themes</h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {disputeBrief.topDisputeThemes.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold text-[#D32F2F] mb-2">Detected Risk Patterns</h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {disputeBrief.riskPatterns.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold text-[#1565C0] mb-2">Recommended Human Actions</h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {disputeBrief.recommendedHumanActions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Analytics Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-7">
          <AttendanceAnalyticsChart data={attendanceSeries} sites={sites} />
        </div>
        <div className="xl:col-span-5 flex flex-col">
          <WorkforceDistributionPieChart workers={workers} sites={sites} />
        </div>
      </div>

      {/* Site Overview Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-[#1565C0]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Site Overview &amp; Compliance Status
            </h2>
          </div>
          <span className="text-xs text-[#6D6D6D] font-mono tabular-nums">
            {sites.length} Active Projects
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-[#6D6D6D] bg-[#FAFAFA]">
                <th className="py-3 px-6">Site &amp; Location</th>
                <th className="py-3 px-4">Contractor</th>
                <th className="py-3 px-4 text-right">Checked In / Reg</th>
                <th className="py-3 px-4 text-right">Photo Verified</th>
                <th className="py-3 px-4 text-right">Compliance</th>
                <th className="py-3 px-6 text-right">Daily Payroll</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sites.map((site) => (
                <tr key={site.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="font-semibold text-slate-900">{site.name}</div>
                    <div className="text-xs text-[#6D6D6D]">
                      {site.location} · {site.workType}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{site.contractorName}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {site.checkedInToday} / {site.registeredWorkers}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {site.photoVerifiedCount}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs font-bold ${
                        site.complianceScore >= 90
                          ? 'text-emerald-700'
                          : site.complianceScore >= 85
                            ? 'text-[#F57C00]'
                            : 'text-[#D32F2F]'
                      }`}
                    >
                      {site.complianceScore >= 90 ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{site.complianceScore}%</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                    ₹{site.dailyPayrollBudget.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Active Issues + Agnes Risk Alerts + Append-Only Event Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Active Issues */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#F57C00]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Active Issues &amp; Disputes
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {issues.map((issue) => (
              <div key={issue.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-semibold text-[#6D6D6D]">{issue.siteName}</span>
                  <span
                    className={`font-bold ${
                      issue.status === 'Resolved'
                        ? 'text-emerald-700'
                        : issue.severity === 'HIGH'
                          ? 'text-[#D32F2F]'
                          : 'text-[#F57C00]'
                    }`}
                  >
                    {issue.status}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {issue.category} · {issue.workerName}
                </div>
                <p className="text-xs text-[#6D6D6D] mt-1 leading-relaxed">{issue.description}</p>
                {issue.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => updateIssueStatus(issue.id, 'Resolved')}
                    className="mt-2.5 text-xs font-semibold text-[#1565C0] hover:underline cursor-pointer"
                  >
                    Mark Resolved by Builder
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Agnes Risk Alerts */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#D32F2F]" />
            <h2 className="font-display text-lg font-bold text-slate-900">Agnes Risk Alerts</h2>
          </div>

          <div className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <div key={alert.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="text-[#6D6D6D]">{alert.category}</span>
                  <span
                    className={`font-bold ${
                      alert.severity === 'HIGH' ? 'text-[#D32F2F]' : 'text-[#F57C00]'
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">{alert.title}</div>
                <p className="text-xs text-[#6D6D6D] mt-1 leading-relaxed">{alert.detail}</p>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#6D6D6D]">{alert.siteName}</span>
                  {alert.status === 'Resolved' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Reviewed</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resolveAlert(alert.id)}
                      className="font-semibold text-[#1565C0] hover:underline cursor-pointer"
                    >
                      Approve Human Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Append-Only Event Ledger */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#1565C0]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Append-Only Event Ledger
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {ledger.slice(0, 7).map((ev) => (
              <div key={ev.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6D6D6D]">
                  <span className="font-semibold text-slate-800">
                    {ev.actorRole} · {ev.actorName}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">{ev.timestamp}</span>
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{ev.action}</p>
                <div className="text-[11px] text-[#6D6D6D] mt-0.5">{ev.reference}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
