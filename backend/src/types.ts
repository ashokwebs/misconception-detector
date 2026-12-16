export type Severity = 'high' | 'medium' | 'low';

export interface DiagnosisResult {
  correct: boolean;
  severity: Severity;
  misconception_name: string;
  explanation: string;
  correct_understanding: string;
  confidence: number;
  /** A new situation that only comes out right if the misconception is gone. */
  check_question?: string;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'student' | 'teacher';
}

export interface Submission {
  id: string;
  sessionId: string;
  topic: string;
  question: string;
  answer: string;
  diagnosis: DiagnosisResult;
  timestamp: string;
  /** Set when this answers the check question of an earlier submission. */
  followUpOf?: string;
  /** Example data shipped with the app, not a real student. */
  sample?: boolean;
}

export interface AnalyzeRequest {
  sessionId: string;
  topic: string;
  question: string;
  answer: string;
}

export interface SessionStats {
  total: number;
  coreMisconceptions: number;
  mostlyCorrect: number;
  misconceptionMap: MisconceptionEntry[];
  recentSubmissions: Submission[];
}

export interface MisconceptionEntry {
  name: string;
  count: number;
  severity: Severity;
  percentage: number;
  /** Students who took the check question, and how many got past the misconception. */
  checked: number;
  shifted: number;
}
