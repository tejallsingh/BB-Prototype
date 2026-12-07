/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BuilderDashboard } from './components/BuilderDashboard';
import { ContractorDashboard } from './components/ContractorDashboard';
import { RoleSelectionScreen } from './components/RoleSelectionScreen';
import { WorkerDashboard } from './components/WorkerDashboard';
import { WorkspaceHeader } from './components/WorkspaceHeader';
import { PlatformProvider, usePlatform } from './context/PlatformContext';

function PlatformRouter() {
  const { activeRole } = usePlatform();

  if (!activeRole) {
    return <RoleSelectionScreen />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      <WorkspaceHeader />
      <main className="flex-1">
        {activeRole === 'worker' && <WorkerDashboard />}
        {activeRole === 'contractor' && <ContractorDashboard />}
        {activeRole === 'builder' && <BuilderDashboard />}
      </main>
      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-xs text-[#6D6D6D]">
        Bhritak Bandhu · Construction Workforce Trust &amp; Accountability Platform
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <PlatformRouter />
    </PlatformProvider>
  );
}
