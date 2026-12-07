import {
  ArrowRight,
  Building2,
  HardHat,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { UserRole } from '../types/platform';

export function RoleSelectionScreen() {
  const { setActiveRole, sites, workers, alerts } = usePlatform();

  const totalRegistered = sites.reduce((acc, s) => acc + s.registeredWorkers, 0);
  const totalCheckedIn = sites.reduce((acc, s) => acc + s.checkedInToday, 0);
  const openAlerts = alerts.filter((a) => a.status !== 'Resolved').length;

  const roles: Array<{
    id: UserRole;
    emoji: string;
    title: string;
    subtitle: string;
    highlights: string[];
    cta: string;
    accentColor: string;
    iconBg: string;
    Icon: typeof HardHat;
  }> = [
    {
      id: 'worker',
      emoji: '👷',
      title: 'Worker',
      subtitle: 'Simple, mobile-first daily shift & wage transparency',
      highlights: [
        'One-tap shift Check In & work evidence',
        'Clear ₹ daily wage & OTP cash confirmation',
        'Fast issue reporting & work history log',
      ],
      cta: 'Open Worker App',
      accentColor: 'hover:border-[#F57C00] focus-visible:ring-[#F57C00]',
      iconBg: 'bg-[#F57C00]/10 text-[#F57C00]',
      Icon: HardHat,
    },
    {
      id: 'contractor',
      emoji: '🦺',
      title: 'Contractor',
      subtitle: 'Operational muster, photo verification & wage payout',
      highlights: [
        'Register workers & manage site attendance',
        'Upload site photos for Agnes AI headcount check',
        'Record cash payments & monitor AI alerts',
      ],
      cta: 'Open Contractor Desk',
      accentColor: 'hover:border-[#1565C0] focus-visible:ring-[#1565C0]',
      iconBg: 'bg-[#1565C0]/10 text-[#1565C0]',
      Icon: UserCheck,
    },
    {
      id: 'builder',
      emoji: '🏢',
      title: 'Builder',
      subtitle: 'Executive oversight, compliance & Agnes AI risk intelligence',
      highlights: [
        'Multi-site overview & compliance scorecards',
        'Interactive attendance vs photo-audit analytics',
        'Agnes AI dispute summaries & append-only ledger',
      ],
      cta: 'Open Builder Console',
      accentColor: 'hover:border-slate-900 focus-visible:ring-[#1565C0]',
      iconBg: 'bg-slate-900/10 text-slate-900',
      Icon: Building2,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 lg:px-10 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Bhritak Bandhu Prototype Webapp
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6D6D6D]">
            <button
              type="button"
              onClick={() => setActiveRole('worker')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Worker View
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('contractor')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contractor View
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('builder')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Builder Console
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 lg:px-10 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto">
          {/* Hero Header */}
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1565C0] mb-3">
              <span>Construction Workforce Trust Platform</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-[#F57C00]">Powered by Agnes AI</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
              Select your workspace role to enter Bhritak Bandhu
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#6D6D6D] leading-relaxed max-w-2xl">
              One shared accountability ledger connecting site workers, contractors, and builders—with
              Agnes AI surfacing attendance discrepancies and wage disputes for human review.
            </p>
          </div>

          {/* Role Selection Cards */}
          <section
            aria-label="Role Selection"
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            {roles.map((role) => {
              const Icon = role.Icon;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActiveRole(role.id)}
                  className={`group text-left bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${role.accentColor}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center ${role.iconBg}`}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <span className="text-3xl" aria-hidden="true">
                        {role.emoji}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {role.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#6D6D6D] leading-relaxed">
                      {role.subtitle}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                      {role.highlights.map((item) => (
                        <li key={item} className="text-sm text-slate-700 flex items-start gap-2.5">
                          <ShieldCheck className="w-4 h-4 text-[#1565C0] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#1565C0] group-hover:text-slate-900 transition-colors">
                    <span>{role.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </section>

          {/* Live Shared Ledger Strip */}
          <section
            aria-label="Live Site Summary"
            className="mt-10 bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div>
              <div className="text-xs font-medium text-[#6D6D6D]">Active Construction Sites</div>
              <div className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {sites.length} Sites
              </div>
              <div className="mt-0.5 text-xs text-[#6D6D6D]">NCR &amp; Highway Corridors</div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#6D6D6D]">Registered Workforce</div>
              <div className="mt-1 text-2xl font-bold text-[#1565C0] font-mono tabular-nums">
                {totalRegistered} Workers
              </div>
              <div className="mt-0.5 text-xs text-[#6D6D6D]">
                {workers.length} detailed sample profiles
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#6D6D6D]">Checked In Today</div>
              <div className="mt-1 text-2xl font-bold text-[#F57C00] font-mono tabular-nums">
                {totalCheckedIn} / {totalRegistered}
              </div>
              <div className="mt-0.5 text-xs text-[#6D6D6D]">
                {Math.round((totalCheckedIn / Math.max(1, totalRegistered)) * 100)}% shift attendance
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#6D6D6D]">Agnes AI Human Review Queue</div>
              <div className="mt-1 text-2xl font-bold text-[#D32F2F] font-mono tabular-nums">
                {openAlerts} Flags
              </div>
              <div className="mt-0.5 text-xs text-[#6D6D6D]">
                AI flags anomalies · humans decide
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
