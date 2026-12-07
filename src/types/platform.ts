export type UserRole = 'worker' | 'contractor' | 'builder';

export type VerificationStatus = 'MATCH' | 'CHECK' | 'DISCREPANCY';

export type RiskSeverity = 'HIGH' | 'MEDIUM' | 'LOW';

export type PaymentStatus = 'AWAITING_OTP' | 'CONFIRMED' | 'DISPUTED';

export interface ConstructionSite {
  id: string;
  name: string;
  location: string;
  workType: string;
  contractorName: string;
  registeredWorkers: number;
  checkedInToday: number;
  photoVerifiedCount: number;
  complianceScore: number;
  dailyPayrollBudget: number;
  status: 'Active' | 'Audit Flagged';
}

export interface WorkerProfile {
  id: string;
  name: string;
  trade: string;
  siteId: string;
  siteName: string;
  dailyWage: number;
  daysWorkedCycle: number;
  contractorShare: number;
  builderShare: number;
  checkedInToday: boolean;
  checkInTime?: string;
  workEvidenceSubmitted: boolean;
  attendanceStatus: VerificationStatus;
  phone: string;
  safetyGearVerified: boolean;
}

export interface WorkHistoryEntry {
  id: string;
  workerId: string;
  dateLabel: string;
  siteName: string;
  checkInTime: string;
  workEvidence: 'Submitted' | 'Missing';
  status: VerificationStatus;
  wageEarned: number;
}

export interface CashPaymentRecord {
  id: string;
  workerId: string;
  workerName: string;
  siteName: string;
  amount: number;
  dateLabel: string;
  expectedOtp: string;
  status: PaymentStatus;
  recordedBy: string;
}

export interface SiteIssue {
  id: string;
  workerId: string;
  workerName: string;
  siteId: string;
  siteName: string;
  category: 'Safety Hazard' | 'Wage Discrepancy' | 'Drinking Water / Amenities' | 'Equipment Shortage';
  description: string;
  reportedAt: string;
  severity: RiskSeverity;
  status: 'Open' | 'Under Human Review' | 'Resolved';
}

export interface AgnesAlert {
  id: string;
  category: 'Attendance Verification' | 'Risk Detection' | 'Dispute Escalation';
  severity: RiskSeverity;
  siteId: string;
  siteName: string;
  title: string;
  detail: string;
  detectedAt: string;
  registeredCount?: number;
  photoDetectedCount?: number;
  status: 'Flagged for Review' | 'Acknowledged' | 'Resolved';
}

export interface SitePhotoAudit {
  id: string;
  siteId: string;
  siteName: string;
  uploadedAt: string;
  uploadedBy: string;
  registeredExpected: number;
  checkedInRoster: number;
  agnesDetectedCount: number;
  status: VerificationStatus;
  ppeComplianceNote: string;
  findingSummary: string;
  humanReviewAction: string;
  imageDataUrl?: string;
  sceneVariant?: 'masonry' | 'scaffolding' | 'foundation';
}

export interface AttendanceChartPoint {
  day: string;
  siteId: string;
  registered: number;
  checkedIn: number;
  photoVerified: number;
  discrepancies: number;
}

export interface EventLedgerEntry {
  id: string;
  timestamp: string;
  actorRole: 'Worker' | 'Contractor' | 'Builder' | 'Agnes AI';
  actorName: string;
  action: string;
  reference: string;
}

export interface AgnesDisputeBrief {
  executiveBrief: string;
  topDisputeThemes: string[];
  riskPatterns: string[];
  recommendedHumanActions: string[];
  generatedAt: string;
}
