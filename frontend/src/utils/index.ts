import type { AuditHistoryItem, AuditComparison, Severity, IssueType } from '../types/audit'

// Re-export exporters
export { exportAsJSON, exportAsCSV, exportAsHTML, exportAsPDF } from './exporters'

// Utility functions will be added here

export const formatScore = (score: number): string => {
  return `${Math.round(score)}%`
}

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const formatShortDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export const formatRelativeTime = (date: Date): string => {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`

  return formatShortDate(date)
}

// Compare two audits and calculate differences
export const compareAudits = (
  audit1: AuditHistoryItem,
  audit2: AuditHistoryItem
): AuditComparison => {
  const severities: Severity[] = ['critical', 'high', 'medium', 'low', 'info']
  const issueTypes: IssueType[] = [
    'contrast',
    'aria',
    'keyboard',
    'semantic',
    'alt-text',
    'structure',
    'other',
  ]

  const scoreDiff = {
    overall: audit2.score.overall - audit1.score.overall,
    contrast: audit2.score.contrast - audit1.score.contrast,
    aria: audit2.score.aria - audit1.score.aria,
    keyboard: audit2.score.keyboard - audit1.score.keyboard,
    semantic: audit2.score.semantic - audit1.score.semantic,
    altText: audit2.score.altText - audit1.score.altText,
  }

  const issuesDiff = {
    total: audit2.totalIssues - audit1.totalIssues,
    bySeverity: severities.reduce(
      (acc, sev) => ({
        ...acc,
        [sev]: audit2.issuesBySeverity[sev] - audit1.issuesBySeverity[sev],
      }),
      {} as Record<Severity, number>
    ),
    byType: issueTypes.reduce(
      (acc, type) => ({
        ...acc,
        [type]: audit2.issuesByType[type] - audit1.issuesByType[type],
      }),
      {} as Record<IssueType, number>
    ),
  }

  // Find new and resolved issues based on ID
  const audit1IssueIds = new Set(audit1.issues.map(i => i.id))
  const audit2IssueIds = new Set(audit2.issues.map(i => i.id))

  const newIssues = audit2.issues.filter(i => !audit1IssueIds.has(i.id))
  const resolvedIssues = audit1.issues.filter(i => !audit2IssueIds.has(i.id))

  return {
    audit1,
    audit2,
    scoreDiff,
    issuesDiff,
    newIssues,
    resolvedIssues,
  }
}

// Export audit to JSON
export const exportToJSON = (audits: AuditHistoryItem | AuditHistoryItem[]): string => {
  const data = Array.isArray(audits) ? audits : [audits]
  return JSON.stringify(data, null, 2)
}

// Download file helper
export const downloadFile = (content: string, filename: string, type: string): void => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Generate PDF content (returns HTML for PDF generation)
export const generatePDFContent = (audit: AuditHistoryItem): string => {
  const severityColors: Record<Severity, string> = {
    critical: '#DC2626',
    high: '#EA580C',
    medium: '#CA8A04',
    low: '#2563EB',
    info: '#6B7280',
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Accessibility Audit Report - ${audit.url}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
        h1 { color: #0f172a; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
        h2 { color: #334155; margin-top: 30px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .score { font-size: 48px; font-weight: bold; color: ${audit.score.overall >= 80 ? '#16a34a' : audit.score.overall >= 50 ? '#ca8a04' : '#dc2626'}; }
        .meta { color: #64748b; font-size: 14px; }
        .summary { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
        .summary-item { text-align: center; }
        .summary-label { font-size: 12px; color: #64748b; }
        .summary-value { font-size: 24px; font-weight: bold; color: #1e293b; }
        .issue { border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin: 10px 0; }
        .issue-header { display: flex; justify-content: space-between; align-items: center; }
        .issue-title { font-weight: bold; color: #0f172a; }
        .severity { padding: 4px 8px; border-radius: 4px; font-size: 12px; color: white; }
        .issue-description { color: #475569; margin: 10px 0; }
        .recommendation { background: #ecfdf5; padding: 10px; border-radius: 4px; margin-top: 10px; }
        .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>Accessibility Audit Report</h1>
          <p class="meta">URL: ${audit.url}</p>
          <p class="meta">Generated: ${formatDate(audit.timestamp)}</p>
          <p class="meta">Standards: ${audit.standardsLevel}</p>
        </div>
        <div class="score">${audit.score.overall}%</div>
      </div>

      <div class="summary">
        <h2>Score Summary</h2>
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-label">Contrast</div>
            <div class="summary-value">${audit.score.contrast}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">ARIA</div>
            <div class="summary-value">${audit.score.aria}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Keyboard</div>
            <div class="summary-value">${audit.score.keyboard}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Semantic</div>
            <div class="summary-value">${audit.score.semantic}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Alt Text</div>
            <div class="summary-value">${audit.score.altText}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Total Issues</div>
            <div class="summary-value">${audit.totalIssues}</div>
          </div>
        </div>
      </div>

      <h2>Issues Found (${audit.issues.length})</h2>
      ${audit.issues
        .map(
          issue => `
        <div class="issue">
          <div class="issue-header">
            <span class="issue-title">${issue.title}</span>
            <span class="severity" style="background-color: ${severityColors[issue.severity]}">${issue.severity.toUpperCase()}</span>
          </div>
          <p class="issue-description">${issue.description}</p>
          <p><strong>WCAG:</strong> ${issue.wcagCriteria} (Level ${issue.wcagLevel})</p>
          <div class="recommendation">
            <strong>Recommendation:</strong> ${issue.recommendation}
          </div>
        </div>
      `
        )
        .join('')}

      <div class="footer">
        <p>Generated by AI Accessibility Checker</p>
      </div>
    </body>
    </html>
  `
}

// Open print dialog for PDF export
export const exportToPDF = (audit: AuditHistoryItem): void => {
  const content = generatePDFContent(audit)
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.onload = () => {
      printWindow.print()
    }
  }
}

// Get score color based on value
export const getScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-600'
  if (score >= 50) return 'text-yellow-600'
  return 'text-red-600'
}

export const getScoreBgColor = (score: number): string => {
  if (score >= 80) return 'bg-green-100'
  if (score >= 50) return 'bg-yellow-100'
  return 'bg-red-100'
}
