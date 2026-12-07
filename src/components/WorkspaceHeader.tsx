import { ArrowLeft } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { UserRole } from '../types/platform';

export function WorkspaceHeader() {
  const { activeRole, setActiveRole } = usePlatform();

  const roles: Array<{ id: UserRole; label: string }> = [
    { id: 'worker', label: 'Worker' },
    { id: 'contractor', label: 'Contractor' },
    { id: 'builder', label: 'Builder' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-10 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => setActiveRole(null)}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#1565C0] transition-colors cursor-pointer"
        >
          Bhritak Bandhu
        </button>

        {/* Zone 2: Segmented Role Switcher */}
        <nav
          aria-label="Workspace role switch"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
        >
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveRole(r.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === r.id
                  ? 'bg-[#1565C0] text-white'
                  : 'text-[#6D6D6D] hover:text-slate-900'
              }`}
            >
              {r.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <button
          type="button"
          onClick={() => setActiveRole(null)}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Switch Role</span>
          <span className="sm:hidden">Roles</span>
        </button>
      </div>
    </header>
  );
}
