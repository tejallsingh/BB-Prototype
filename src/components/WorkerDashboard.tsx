import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Droplets,
  Hammer,
  History,
  IndianRupee,
  KeyRound,
  LogIn,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SiteIssue } from '../types/platform';

const COPY = {
  en: {
    greeting: 'Namaste',
    sitePrefix: 'Assigned Site',
    checkInTitle: 'Check In',
    checkInBtn: 'Tap to Check In Now',
    checkedInDone: 'Checked In Today',
    attachEvidence: 'Attach Today’s Work Photo',
    wageTitle: 'Today’s Wage & Pay',
    dailyRate: 'Daily Rate',
    cycleTotal: 'Cycle Earned',
    contractorPart: 'Contractor Share',
    builderPart: 'Builder Share',
    otpTitle: 'Confirm Cash Received',
    otpSub: 'Enter 4-digit SMS OTP to confirm cash payment',
    confirmCash: 'Confirm Cash',
    disputeCash: 'Dispute Amount',
    reportTitle: 'Report Issue',
    issueNotePlaceholder: 'Short note (optional)...',
    submitIssue: 'Send Issue Report',
    historyTitle: 'Work History',
    evidenceLabel: 'Evidence',
  },
  hi: {
    greeting: 'नमस्ते',
    sitePrefix: 'कार्य स्थल',
    checkInTitle: 'हाज़िरी लगाएं',
    checkInBtn: 'हाज़िरी दर्ज करें',
    checkedInDone: 'आज की हाज़िरी दर्ज',
    attachEvidence: 'काम की फोटो जोड़ें',
    wageTitle: 'आज की मज़दूरी',
    dailyRate: 'दैनिक मज़दूरी',
    cycleTotal: 'कुल कमाई',
    contractorPart: 'ठेकेदार हिस्सा',
    builderPart: 'बिल्डर हिस्सा',
    otpTitle: 'नकद भुगतान पुष्टि',
    otpSub: 'नकद पैसे मिलने पर 4-अंकों का OTP डालें',
    confirmCash: 'भुगतान पुष्टि करें',
    disputeCash: 'राशि पर आपत्ति',
    reportTitle: 'समस्या बताएं',
    issueNotePlaceholder: 'संक्षिप्त जानकारी लिखें...',
    submitIssue: 'शिकायत भेजें',
    historyTitle: 'काम का इतिहास',
    evidenceLabel: 'सबूत',
  },
};

export function WorkerDashboard() {
  const {
    workers,
    activeWorkerId,
    setActiveWorkerId,
    workHistory,
    payments,
    issues,
    workerCheckIn,
    confirmPaymentOtp,
    disputePayment,
    reportIssue,
  } = usePlatform();

  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [withEvidence, setWithEvidence] = useState(true);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpFeedback, setOtpFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [selectedCategory, setSelectedCategory] =
    useState<SiteIssue['category']>('Safety Hazard');
  const [issueNote, setIssueNote] = useState('');
  const [issueSent, setIssueSent] = useState(false);

  const t = COPY[lang];
  const worker = workers.find((w) => w.id === activeWorkerId) ?? workers[0];
  const workerHistory = workHistory.filter((h) => h.workerId === worker.id);
  const workerPayments = payments.filter((p) => p.workerId === worker.id);
  const workerIssues = issues.filter((i) => i.workerId === worker.id);

  const cycleTotal = worker.dailyWage * worker.daysWorkedCycle;

  const issueCategories: Array<{
    id: SiteIssue['category'];
    labelEn: string;
    labelHi: string;
    Icon: typeof ShieldAlert;
    color: string;
  }> = [
    {
      id: 'Safety Hazard',
      labelEn: 'Safety',
      labelHi: 'सुरक्षा',
      Icon: ShieldAlert,
      color: 'text-[#D32F2F]',
    },
    {
      id: 'Wage Discrepancy',
      labelEn: 'Wage Pay',
      labelHi: 'मज़दूरी',
      Icon: IndianRupee,
      color: 'text-[#F57C00]',
    },
    {
      id: 'Drinking Water / Amenities',
      labelEn: 'Water',
      labelHi: 'पानी',
      Icon: Droplets,
      color: 'text-[#1565C0]',
    },
    {
      id: 'Equipment Shortage',
      labelEn: 'Tools',
      labelHi: 'औज़ार',
      Icon: Wrench,
      color: 'text-[#6D6D6D]',
    },
  ];

  const handleOtpConfirm = (paymentId: string) => {
    const code = otpInputs[paymentId] ?? '';
    const result = confirmPaymentOtp(paymentId, code);
    setOtpFeedback((prev) => ({
      ...prev,
      [paymentId]: { ok: result.ok, msg: result.message },
    }));
  };

  const handleIssueSubmit = () => {
    const desc =
      issueNote.trim() || `${selectedCategory} reported from site ${worker.siteName}.`;
    const severity =
      selectedCategory === 'Safety Hazard' || selectedCategory === 'Wage Discrepancy'
        ? 'HIGH'
        : 'MEDIUM';
    reportIssue(worker.id, selectedCategory, desc, severity);
    setIssueNote('');
    setIssueSent(true);
    setTimeout(() => setIssueSent(false), 3500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Worker Identity & Language Toggle */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-[#6D6D6D]">
            {t.sitePrefix} · <span className="font-semibold text-slate-800">{worker.siteName}</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            {t.greeting}, {worker.name}
          </h1>
          <p className="text-sm text-[#6D6D6D] mt-1">
            {worker.trade} · <span className="font-mono tabular-nums">{worker.phone}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Switch demo worker profile */}
          <label className="sr-only" htmlFor="worker-profile-select">
            Select Worker Profile
          </label>
          <select
            id="worker-profile-select"
            value={worker.id}
            onChange={(e) => setActiveWorkerId(e.target.value)}
            className="h-11 px-3 rounded-xl border border-slate-200 bg-[#FAFAFA] text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
          >
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.trade})
              </option>
            ))}
          </select>

          {/* Language Toggle */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[40px] px-3.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-[#6D6D6D]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`min-h-[40px] px-3.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                lang === 'hi' ? 'bg-white text-slate-900 shadow-xs' : 'text-[#6D6D6D]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* Primary Mobile-First Grid: Check In + Today's Wage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* 1. CHECK IN CARD */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1565C0]/10 text-[#1565C0] flex items-center justify-center shrink-0">
                  <LogIn className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {t.checkInTitle}
                  </h2>
                  <p className="text-xs text-[#6D6D6D]">08:00 AM Day Shift · {worker.siteName}</p>
                </div>
              </div>
              {worker.checkedInToday && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-mono tabular-nums">{worker.checkInTime}</span>
                </span>
              )}
            </div>

            {/* Work Evidence Switch */}
            <button
              type="button"
              onClick={() => setWithEvidence((prev) => !prev)}
              className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer mb-5 ${
                withEvidence
                  ? 'border-[#1565C0] bg-[#1565C0]/5 text-slate-900'
                  : 'border-slate-200 bg-[#FAFAFA] text-[#6D6D6D]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Camera className="w-6 h-6 text-[#1565C0] shrink-0" />
                <div>
                  <div className="text-sm font-semibold">{t.attachEvidence}</div>
                  <div className="text-xs text-[#6D6D6D]">
                    {withEvidence ? 'Photo proof ready for Agnes AI' : 'Check in without photo proof'}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold font-mono uppercase">
                {withEvidence ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => workerCheckIn(worker.id, withEvidence)}
            className={`w-full min-h-[68px] rounded-2xl font-display text-lg font-bold text-white flex items-center justify-center gap-3 transition-transform active:scale-[0.99] cursor-pointer ${
              worker.checkedInToday
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-[#F57C00] hover:bg-[#E65100]'
            }`}
          >
            {worker.checkedInToday ? (
              <>
                <CheckCircle2 className="w-7 h-7" />
                <span>
                  {t.checkedInDone} · {worker.checkInTime}
                </span>
              </>
            ) : (
              <>
                <Hammer className="w-7 h-7" />
                <span>{t.checkInBtn}</span>
              </>
            )}
          </button>
        </section>

        {/* 2. TODAY'S WAGE & TRANSPARENT SPLIT */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#F57C00]/10 text-[#F57C00] flex items-center justify-center shrink-0">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">{t.wageTitle}</h2>
                <p className="text-xs text-[#6D6D6D]">
                  Transparent calculation · {worker.daysWorkedCycle} days recorded
                </p>
              </div>
            </div>

            {/* Big Transparent Wage Display */}
            <div className="bg-[#1565C0] text-white rounded-2xl p-5 mb-4">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <div className="text-xs text-blue-100">{t.dailyRate}</div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-0.5">
                    ₹{worker.dailyWage.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-blue-100">
                    {t.cycleTotal} ({worker.daysWorkedCycle}d)
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#FBC02D] font-mono tabular-nums mt-0.5">
                    ₹{cycleTotal.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200">
                <div className="text-xs text-[#6D6D6D]">{t.contractorPart}</div>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  ₹{worker.contractorShare.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-slate-200">
                <div className="text-xs text-[#6D6D6D]">{t.builderPart}</div>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  ₹{worker.builderShare.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* CASH PAYMENT SMS / OTP VERIFICATION */}
      {workerPayments.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#FBC02D]/20 text-amber-800 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{t.otpTitle}</h2>
              <p className="text-xs text-[#6D6D6D]">{t.otpSub}</p>
            </div>
          </div>

          <div className="space-y-4">
            {workerPayments.map((pay) => (
              <div
                key={pay.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#FAFAFA] flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                    ₹{pay.amount.toLocaleString('en-IN')} · {pay.dateLabel}
                  </div>
                  <div className="text-xs text-[#6D6D6D] mt-0.5">
                    Recorded by {pay.recordedBy} · SMS Code for Demo:{' '}
                    <span className="font-mono font-bold text-slate-900">{pay.expectedOtp}</span>
                  </div>
                  {otpFeedback[pay.id] && (
                    <p
                      className={`text-xs font-medium mt-1.5 ${
                        otpFeedback[pay.id].ok ? 'text-emerald-700' : 'text-[#D32F2F]'
                      }`}
                    >
                      {otpFeedback[pay.id].msg}
                    </p>
                  )}
                </div>

                {pay.status === 'AWAITING_OTP' ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="OTP"
                      aria-label="4-digit payment confirmation OTP"
                      value={otpInputs[pay.id] ?? ''}
                      onChange={(e) =>
                        setOtpInputs((prev) => ({ ...prev, [pay.id]: e.target.value }))
                      }
                      className="w-24 h-12 px-3 rounded-xl border border-slate-300 bg-white text-center font-mono text-lg font-bold tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                    />
                    <button
                      type="button"
                      onClick={() => handleOtpConfirm(pay.id)}
                      className="min-h-[48px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-bold cursor-pointer transition-colors"
                    >
                      {t.confirmCash}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        disputePayment(
                          pay.id,
                          `Worker did not receive full ₹${pay.amount.toLocaleString('en-IN')} cash.`
                        )
                      }
                      className="min-h-[48px] px-4 rounded-xl border border-[#D32F2F] text-[#D32F2F] hover:bg-[#D32F2F]/5 text-sm font-bold cursor-pointer transition-colors"
                    >
                      {t.disputeCash}
                    </button>
                  </div>
                ) : pay.status === 'CONFIRMED' ? (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Worker Confirmed via OTP</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D32F2F]">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Disputed · Routed to Human Review</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. REPORT ISSUE + 4. WORK HISTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* REPORT ISSUE */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#D32F2F]/10 text-[#D32F2F] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">{t.reportTitle}</h2>
                <p className="text-xs text-[#6D6D6D]">Tap a big icon to alert contractor &amp; builder</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {issueCategories.map((cat) => {
                const Icon = cat.Icon;
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[76px] p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1565C0] bg-[#1565C0]/5 text-slate-900'
                        : 'border-slate-200 bg-[#FAFAFA] text-[#6D6D6D] hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`w-7 h-7 ${cat.color}`} />
                    <span className="text-sm font-bold">
                      {lang === 'hi' ? cat.labelHi : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={issueNote}
              onChange={(e) => setIssueNote(e.target.value)}
              placeholder={t.issueNotePlaceholder}
              aria-label="Issue description"
              className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-[#FAFAFA] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0] mb-4"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={handleIssueSubmit}
              className="w-full min-h-[56px] rounded-2xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-display text-base font-bold transition-colors cursor-pointer"
            >
              {t.submitIssue}
            </button>
            {issueSent && (
              <p className="mt-2.5 text-sm font-semibold text-emerald-700 text-center">
                Issue sent to Contractor &amp; Builder review queue.
              </p>
            )}
            {workerIssues.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-[#6D6D6D]">
                Latest report: <span className="font-semibold text-slate-800">{workerIssues[0].category}</span> ·{' '}
                {workerIssues[0].status}
              </div>
            )}
          </div>
        </section>

        {/* WORK HISTORY */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">{t.historyTitle}</h2>
              <p className="text-xs text-[#6D6D6D]">Recent shifts &amp; Agnes AI audit status</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {workerHistory.length === 0 ? (
              <p className="py-8 text-sm text-[#6D6D6D] text-center">
                No shifts logged yet. Tap Check In above to record today’s shift.
              </p>
            ) : (
              workerHistory.slice(0, 6).map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{item.dateLabel}</div>
                    <div className="text-xs text-[#6D6D6D] mt-0.5 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{item.checkInTime}</span>
                      <span>·</span>
                      <span>
                        {t.evidenceLabel}: {item.workEvidence}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      ₹{item.wageEarned}
                    </div>
                    <div
                      className={`text-xs font-bold mt-0.5 ${
                        item.status === 'MATCH'
                          ? 'text-emerald-700'
                          : item.status === 'CHECK'
                            ? 'text-[#F57C00]'
                            : 'text-[#D32F2F]'
                      }`}
                    >
                      {item.status}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
