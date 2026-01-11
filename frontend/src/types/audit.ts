export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type IssueType =
  | 'contrast'
  | 'aria'
  | 'keyboard'
  | 'semantic'
  | 'alt-text'
  | 'structure'
  | 'other'
export type WCAGLevel = 'A' | 'AA' | 'AAA'

export interface AuditScore {
  overall: number
  contrast: number
  aria: number
  keyboard: number
  semantic: number
  altText: number
}

export interface AuditIssue {
  id: string
  type: IssueType
  severity: Severity
  title: string
  description: string
  wcagLevel: WCAGLevel
  wcagCriteria: string
  element?: string
  selector?: string
  line?: number
  recommendation: string
  codeSnippet?: {
    before: string
    after: string
    language?: string
  }
  resources?: Array<{
    title: string
    url: string
  }>
}

export interface AuditResult {
  id: string
  url: string
  timestamp: Date
  score: AuditScore
  issues: AuditIssue[]
  standardsLevel: string
  auditDepth: string
  totalIssues: number
  issuesBySeverity: Record<Severity, number>
  issuesByType: Record<IssueType, number>
  analysisWarnings?: string[]
}

export type AuditStatus = 'active' | 'archived'

export interface AuditHistoryItem extends AuditResult {
  status: AuditStatus
  notes?: string
  tags?: string[]
}

export interface AuditComparison {
  audit1: AuditHistoryItem
  audit2: AuditHistoryItem
  scoreDiff: {
    overall: number
    contrast: number
    aria: number
    keyboard: number
    semantic: number
    altText: number
  }
  issuesDiff: {
    total: number
    bySeverity: Record<Severity, number>
    byType: Record<IssueType, number>
  }
  newIssues: AuditIssue[]
  resolvedIssues: AuditIssue[]
}
