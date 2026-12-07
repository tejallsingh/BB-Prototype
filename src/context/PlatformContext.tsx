import React, { createContext, useContext, useState } from 'react';
import {
  ATTENDANCE_CHART_SERIES,
  INITIAL_ALERTS,
  INITIAL_ISSUES,
  INITIAL_LEDGER,
  INITIAL_PAYMENTS,
  INITIAL_PHOTO_AUDITS,
  INITIAL_SITES,
  INITIAL_WORKERS,
  INITIAL_WORK_HISTORY,
} from '../data/initialData';
import {
  AgnesAlert,
  AgnesDisputeBrief,
  AttendanceChartPoint,
  CashPaymentRecord,
  ConstructionSite,
  EventLedgerEntry,
  RiskSeverity,
  SiteIssue,
  SitePhotoAudit,
  UserRole,
  VerificationStatus,
  WorkHistoryEntry,
  WorkerProfile,
} from '../types/platform';

interface PlatformContextValue {
  activeRole: UserRole | null;
  setActiveRole: (role: UserRole | null) => void;
  activeWorkerId: string;
  setActiveWorkerId: (id: string) => void;
  sites: ConstructionSite[];
  workers: WorkerProfile[];
  workHistory: WorkHistoryEntry[];
  payments: CashPaymentRecord[];
  issues: SiteIssue[];
  alerts: AgnesAlert[];
  photoAudits: SitePhotoAudit[];
  attendanceSeries: AttendanceChartPoint[];
  ledger: EventLedgerEntry[];
  disputeBrief: AgnesDisputeBrief | null;
  agnesLoading: boolean;
  agnesError: string | null;
  clearAgnesError: () => void;

  // Actions
  workerCheckIn: (workerId: string, withEvidence: boolean) => void;
  confirmPaymentOtp: (paymentId: string, otp: string) => { ok: boolean; message: string };
  disputePayment: (paymentId: string, reason: string) => void;
  reportIssue: (
    workerId: string,
    category: SiteIssue['category'],
    description: string,
    severity: RiskSeverity
  ) => void;
  registerWorker: (input: {
    name: string;
    trade: string;
    siteId: string;
    dailyWage: number;
    phone: string;
  }) => void;
  toggleWorkerAttendance: (workerId: string) => void;
  recordCashPayment: (workerId: string, amount: number, dailyWage: number) => string;
  registerSite: (input: {
    name: string;
    location: string;
    workType: string;
    contractorName: string;
    registeredWorkers: number;
    dailyPayrollBudget: number;
  }) => void;
  resolveAlert: (alertId: string) => void;
  updateIssueStatus: (issueId: string, status: SiteIssue['status']) => void;
  verifySitePhotoWithAgnes: (input: {
    siteId: string;
    uploadedBy: string;
    notes: string;
    imageBase64?: string;
    mimeType?: string;
    imageDataUrl?: string;
  }) => Promise<SitePhotoAudit | null>;
  generateDisputeSummaryWithAgnes: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function nowTimeLabel() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [activeWorkerId, setActiveWorkerId] = useState<string>('w-ramesh');
  const [sites, setSites] = useState<ConstructionSite[]>(INITIAL_SITES);
  const [workers, setWorkers] = useState<WorkerProfile[]>(INITIAL_WORKERS);
  const [workHistory, setWorkHistory] = useState<WorkHistoryEntry[]>(INITIAL_WORK_HISTORY);
  const [payments, setPayments] = useState<CashPaymentRecord[]>(INITIAL_PAYMENTS);
  const [issues, setIssues] = useState<SiteIssue[]>(INITIAL_ISSUES);
  const [alerts, setAlerts] = useState<AgnesAlert[]>(INITIAL_ALERTS);
  const [photoAudits, setPhotoAudits] = useState<SitePhotoAudit[]>(INITIAL_PHOTO_AUDITS);
  const [attendanceSeries, setAttendanceSeries] =
    useState<AttendanceChartPoint[]>(ATTENDANCE_CHART_SERIES);
  const [ledger, setLedger] = useState<EventLedgerEntry[]>(INITIAL_LEDGER);
  const [disputeBrief, setDisputeBrief] = useState<AgnesDisputeBrief | null>(null);
  const [agnesLoading, setAgnesLoading] = useState(false);
  const [agnesError, setAgnesError] = useState<string | null>(null);

  const appendLedger = (
    actorRole: EventLedgerEntry['actorRole'],
    actorName: string,
    action: string,
    reference: string
  ) => {
    setLedger((prev) => [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTimeLabel(),
        actorRole,
        actorName,
        action,
        reference,
      },
      ...prev,
    ]);
  };

  const workerCheckIn = (workerId: string, withEvidence: boolean) => {
    const time = nowTimeLabel();
    const target = workers.find((w) => w.id === workerId);
    if (!target) return;

    const nextStatus: VerificationStatus = withEvidence ? 'MATCH' : 'CHECK';

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? {
              ...w,
              checkedInToday: true,
              checkInTime: time,
              workEvidenceSubmitted: withEvidence,
              attendanceStatus: nextStatus,
              daysWorkedCycle: w.checkedInToday ? w.daysWorkedCycle : w.daysWorkedCycle + 1,
            }
          : w
      )
    );

    if (!target.checkedInToday) {
      setSites((prev) =>
        prev.map((s) =>
          s.id === target.siteId
            ? {
                ...s,
                checkedInToday: s.checkedInToday + 1,
                photoVerifiedCount: withEvidence ? s.photoVerifiedCount + 1 : s.photoVerifiedCount,
              }
            : s
        )
      );

      setAttendanceSeries((prev) =>
        prev.map((pt, idx) =>
          idx === prev.length - 1
            ? {
                ...pt,
                checkedIn: pt.checkedIn + 1,
                photoVerified: withEvidence ? pt.photoVerified + 1 : pt.photoVerified,
              }
            : pt
        )
      );
    }

    setWorkHistory((prev) => [
      {
        id: `wh-${Date.now()}`,
        workerId,
        dateLabel: 'Today, 07 Dec',
        siteName: target.siteName,
        checkInTime: time,
        workEvidence: withEvidence ? 'Submitted' : 'Missing',
        status: nextStatus,
        wageEarned: target.dailyWage,
      },
      ...prev.filter((item) => !(item.workerId === workerId && item.dateLabel === 'Today, 07 Dec')),
    ]);

    appendLedger(
      'Worker',
      target.name,
      `Checked in at ${time}${withEvidence ? ' with work evidence' : ' (evidence pending)'}`,
      target.siteName
    );
  };

  const confirmPaymentOtp = (paymentId: string, otp: string) => {
    const record = payments.find((p) => p.id === paymentId);
    if (!record) return { ok: false, message: 'Payment record not found.' };

    if (otp.trim() !== record.expectedOtp) {
      return {
        ok: false,
        message: `OTP mismatch. Enter the 4-digit SMS code (${record.expectedOtp} for demo).`,
      };
    }

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'CONFIRMED' } : p))
    );

    appendLedger(
      'Worker',
      record.workerName,
      `Acknowledged ₹${record.amount.toLocaleString('en-IN')} cash payment via OTP`,
      record.siteName
    );

    return { ok: true, message: 'Response recorded in append-only wage ledger.' };
  };

  const disputePayment = (paymentId: string, reason: string) => {
    const record = payments.find((p) => p.id === paymentId);
    if (!record) return;

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'DISPUTED' } : p))
    );

    const matchingSite = sites.find((s) => s.name === record.siteName) ?? sites[0];

    setIssues((prev) => [
      {
        id: `iss-${Date.now()}`,
        workerId: record.workerId,
        workerName: record.workerName,
        siteId: matchingSite.id,
        siteName: record.siteName,
        category: 'Wage Discrepancy',
        description: reason || `Disputed cash payment record of ₹${record.amount.toLocaleString('en-IN')}.`,
        reportedAt: `Today, ${nowTimeLabel()}`,
        severity: 'HIGH',
        status: 'Under Human Review',
      },
      ...prev,
    ]);

    setAlerts((prev) => [
      {
        id: `al-${Date.now()}`,
        category: 'Dispute Escalation',
        severity: 'HIGH',
        siteId: matchingSite.id,
        siteName: record.siteName,
        title: `Cash Payment Disputed by ${record.workerName} (₹${record.amount.toLocaleString('en-IN')})`,
        detail: `Worker declined OTP acknowledgement. Reason: ${reason || 'Amount mismatch reported'}. Routed for human review.`,
        detectedAt: `Today, ${nowTimeLabel()}`,
        status: 'Flagged for Review',
      },
      ...prev,
    ]);

    appendLedger(
      'Worker',
      record.workerName,
      `Disputed ₹${record.amount.toLocaleString('en-IN')} cash payment record`,
      record.siteName
    );
  };

  const reportIssue = (
    workerId: string,
    category: SiteIssue['category'],
    description: string,
    severity: RiskSeverity
  ) => {
    const worker = workers.find((w) => w.id === workerId);
    if (!worker) return;

    const newIssue: SiteIssue = {
      id: `iss-${Date.now()}`,
      workerId,
      workerName: worker.name,
      siteId: worker.siteId,
      siteName: worker.siteName,
      category,
      description,
      reportedAt: `Today, ${nowTimeLabel()}`,
      severity,
      status: 'Open',
    };

    setIssues((prev) => [newIssue, ...prev]);

    if (severity === 'HIGH') {
      setAlerts((prev) => [
        {
          id: `al-${Date.now()}`,
          category: 'Dispute Escalation',
          severity: 'HIGH',
          siteId: worker.siteId,
          siteName: worker.siteName,
          title: `${category} Reported by ${worker.name}`,
          detail: description,
          detectedAt: `Today, ${nowTimeLabel()}`,
          status: 'Flagged for Review',
        },
        ...prev,
      ]);
    }

    appendLedger('Worker', worker.name, `Reported ${category}: ${description.slice(0, 48)}`, worker.siteName);
  };

  const registerWorker = (input: {
    name: string;
    trade: string;
    siteId: string;
    dailyWage: number;
    phone: string;
  }) => {
    const site = sites.find((s) => s.id === input.siteId) ?? sites[0];
    const newWorker: WorkerProfile = {
      id: `w-${Date.now()}`,
      name: input.name,
      trade: input.trade,
      siteId: site.id,
      siteName: site.name,
      dailyWage: input.dailyWage,
      daysWorkedCycle: 0,
      contractorShare: 0,
      builderShare: 0,
      checkedInToday: false,
      workEvidenceSubmitted: false,
      attendanceStatus: 'CHECK',
      phone: input.phone,
      safetyGearVerified: true,
    };

    setWorkers((prev) => [newWorker, ...prev]);
    setSites((prev) =>
      prev.map((s) =>
        s.id === site.id
          ? {
              ...s,
              registeredWorkers: s.registeredWorkers + 1,
              dailyPayrollBudget: s.dailyPayrollBudget + input.dailyWage,
            }
          : s
      )
    );

    appendLedger('Contractor', site.contractorName, `Registered ${input.name} (${input.trade} · ₹${input.dailyWage}/day)`, site.name);
  };

  const toggleWorkerAttendance = (workerId: string) => {
    const target = workers.find((w) => w.id === workerId);
    if (!target) return;

    const nextChecked = !target.checkedInToday;
    const time = nextChecked ? nowTimeLabel() : undefined;

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? {
              ...w,
              checkedInToday: nextChecked,
              checkInTime: time,
              attendanceStatus: nextChecked ? (w.workEvidenceSubmitted ? 'MATCH' : 'CHECK') : 'CHECK',
            }
          : w
      )
    );

    setSites((prev) =>
      prev.map((s) =>
        s.id === target.siteId
          ? { ...s, checkedInToday: Math.max(0, s.checkedInToday + (nextChecked ? 1 : -1)) }
          : s
      )
    );

    appendLedger(
      'Contractor',
      'Site Supervisor',
      `${nextChecked ? 'Marked present' : 'Unmarked attendance'} for ${target.name}`,
      target.siteName
    );
  };

  const recordCashPayment = (workerId: string, amount: number, dailyWage: number) => {
    const worker = workers.find((w) => w.id === workerId);
    if (!worker) return '';

    const otp = String(Math.floor(1000 + Math.random() * 9000));

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? {
              ...w,
              dailyWage,
              contractorShare: w.contractorShare + amount,
            }
          : w
      )
    );

    setPayments((prev) => [
      {
        id: `pay-${Date.now()}`,
        workerId,
        workerName: worker.name,
        siteName: worker.siteName,
        amount,
        dateLabel: `Today · Recorded at ${nowTimeLabel()}`,
        expectedOtp: otp,
        status: 'AWAITING_OTP',
        recordedBy: 'Site Contractor',
      },
      ...prev,
    ]);

    appendLedger(
      'Contractor',
      'Site Contractor',
      `Recorded ₹${amount.toLocaleString('en-IN')} cash tranche for ${worker.name} (OTP sent)`,
      worker.siteName
    );

    return otp;
  };

  const registerSite = (input: {
    name: string;
    location: string;
    workType: string;
    contractorName: string;
    registeredWorkers: number;
    dailyPayrollBudget: number;
  }) => {
    const newSite: ConstructionSite = {
      id: `site-${Date.now()}`,
      name: input.name,
      location: input.location,
      workType: input.workType,
      contractorName: input.contractorName,
      registeredWorkers: input.registeredWorkers,
      checkedInToday: 0,
      photoVerifiedCount: 0,
      complianceScore: 100,
      dailyPayrollBudget: input.dailyPayrollBudget,
      status: 'Active',
    };

    setSites((prev) => [newSite, ...prev]);
    appendLedger('Builder', 'Project Director', `Registered new site: ${input.name} (${input.location})`, input.workType);
  };

  const resolveAlert = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'Resolved' } : a))
    );
    if (alert) {
      appendLedger('Builder', 'Human Reviewer', `Resolved alert: ${alert.title}`, alert.siteName);
    }
  };

  const updateIssueStatus = (issueId: string, status: SiteIssue['status']) => {
    const issue = issues.find((i) => i.id === issueId);
    setIssues((prev) =>
      prev.map((i) => (i.id === issueId ? { ...i, status } : i))
    );
    if (issue) {
      appendLedger('Contractor', 'Human Reviewer', `Updated issue "${issue.category}" to ${status}`, issue.siteName);
    }
  };

  const verifySitePhotoWithAgnes = async (input: {
    siteId: string;
    uploadedBy: string;
    notes: string;
    imageBase64?: string;
    mimeType?: string;
    imageDataUrl?: string;
  }): Promise<SitePhotoAudit | null> => {
    const site = sites.find((s) => s.id === input.siteId) ?? sites[0];
    const siteWorkers = workers.filter((w) => w.siteId === site.id && w.checkedInToday);
    const checkedInNames = siteWorkers.map((w) => w.name);

    setAgnesLoading(true);
    setAgnesError(null);

    try {
      const response = await fetch('/api/agnes/verify-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: site.name,
          registeredCount: site.registeredWorkers,
          checkedInNames:
            checkedInNames.length > 0
              ? checkedInNames
              : [`${site.checkedInToday} rostered site personnel`],
          imageBase64: input.imageBase64,
          mimeType: input.mimeType,
          notes: input.notes,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Agnes AI verification failed.');
      }

      const rawStatus = String(data.audit.status || 'CHECK').toUpperCase();
      const normalizedStatus: VerificationStatus =
        rawStatus === 'MATCH' || rawStatus === 'DISCREPANCY' ? rawStatus : 'CHECK';

      const newAudit: SitePhotoAudit = {
        id: `aud-${Date.now()}`,
        siteId: site.id,
        siteName: site.name,
        uploadedAt: `Today, ${nowTimeLabel()}`,
        uploadedBy: input.uploadedBy,
        registeredExpected: site.registeredWorkers,
        checkedInRoster: site.checkedInToday,
        agnesDetectedCount: Number(data.audit.detectedHeadcount ?? site.checkedInToday),
        status: normalizedStatus,
        ppeComplianceNote: data.audit.ppeComplianceNote,
        findingSummary: data.audit.findingSummary,
        humanReviewAction: data.audit.humanReviewAction,
        imageDataUrl: input.imageDataUrl,
        sceneVariant: 'masonry',
      };

      setPhotoAudits((prev) => [newAudit, ...prev]);

      setSites((prev) =>
        prev.map((s) =>
          s.id === site.id
            ? {
                ...s,
                photoVerifiedCount: newAudit.agnesDetectedCount,
                status: normalizedStatus === 'DISCREPANCY' ? 'Audit Flagged' : s.status,
              }
            : s
        )
      );

      if (normalizedStatus !== 'MATCH') {
        setAlerts((prev) => [
          {
            id: `al-${Date.now()}`,
            category: 'Attendance Verification',
            severity: normalizedStatus === 'DISCREPANCY' ? 'HIGH' : 'MEDIUM',
            siteId: site.id,
            siteName: site.name,
            title: `Agnes AI Photo Audit: ${newAudit.checkedInRoster} Checked In vs ${newAudit.agnesDetectedCount} Observed`,
            detail: `${newAudit.findingSummary} Recommended review: ${newAudit.humanReviewAction}`,
            detectedAt: `Today, ${nowTimeLabel()}`,
            registeredCount: newAudit.checkedInRoster,
            photoDetectedCount: newAudit.agnesDetectedCount,
            status: 'Flagged for Review',
          },
          ...prev,
        ]);
      }

      appendLedger(
        'Agnes AI',
        'Agnes Vision Audit',
        `Verified site photo (${newAudit.agnesDetectedCount} observed vs ${newAudit.checkedInRoster} checked in · ${normalizedStatus})`,
        site.name
      );

      return newAudit;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Agnes AI service.';
      setAgnesError(msg);
      return null;
    } finally {
      setAgnesLoading(false);
    }
  };

  const generateDisputeSummaryWithAgnes = async () => {
    setAgnesLoading(true);
    setAgnesError(null);
    try {
      const response = await fetch('/api/agnes/dispute-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disputes: issues.map((i) => ({
            workerName: i.workerName,
            siteName: i.siteName,
            type: i.category,
            detail: i.description,
            status: i.status,
          })),
          alerts: alerts.map((a) => ({
            title: a.title,
            siteName: a.siteName,
            severity: a.severity,
            detail: a.detail,
          })),
          sites: sites.map((s) => ({
            name: s.name,
            activeWorkers: s.checkedInToday,
            registeredWorkers: s.registeredWorkers,
            complianceScore: s.complianceScore,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Agnes AI summary generation failed.');
      }

      setDisputeBrief({
        ...data.summary,
        generatedAt: nowTimeLabel(),
      });

      appendLedger(
        'Agnes AI',
        'Agnes Dispute Brief',
        'Generated executive dispute & risk pattern summary across active sites',
        'All Active Sites'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate Agnes AI summary.';
      setAgnesError(msg);
    } finally {
      setAgnesLoading(false);
    }
  };

  return (
    <PlatformContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeWorkerId,
        setActiveWorkerId,
        sites,
        workers,
        workHistory,
        payments,
        issues,
        alerts,
        photoAudits,
        attendanceSeries,
        ledger,
        disputeBrief,
        agnesLoading,
        agnesError,
        clearAgnesError: () => setAgnesError(null),
        workerCheckIn,
        confirmPaymentOtp,
        disputePayment,
        reportIssue,
        registerWorker,
        toggleWorkerAttendance,
        recordCashPayment,
        registerSite,
        resolveAlert,
        updateIssueStatus,
        verifySitePhotoWithAgnes,
        generateDisputeSummaryWithAgnes,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
