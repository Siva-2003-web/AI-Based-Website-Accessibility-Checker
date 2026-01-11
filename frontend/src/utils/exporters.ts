import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import Papa from 'papaparse'
import type { AuditResult, AuditIssue } from '../types/audit'

/**
 * Export audit result as JSON
 */
export function exportAsJSON(auditResult: AuditResult): void {
  const dataStr = JSON.stringify(auditResult, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  downloadBlob(dataBlob, `audit-report-${auditResult.id}.json`)
}

/**
 * Export issues as CSV for spreadsheet/tracking tools
 */
export function exportAsCSV(auditResult: AuditResult): void {
  const csvData = [
    [
      'ID',
      'Type',
      'Severity',
      'Title',
      'WCAG Level',
      'WCAG Criteria',
      'Selector',
      'Line',
      'Description',
      'Recommendation',
    ],
    ...auditResult.issues.map((issue: AuditIssue) => [
      issue.id,
      issue.type,
      issue.severity,
      issue.title,
      issue.wcagLevel,
      issue.wcagCriteria,
      issue.selector,
      issue.line,
      issue.description,
      issue.recommendation,
    ]),
  ]

  const csv = Papa.unparse(csvData)
  const dataBlob = new Blob([csv], { type: 'text/csv' })
  downloadBlob(dataBlob, `audit-issues-${auditResult.id}.csv`)
}

/**
 * Generate and export as HTML report
 */
export function exportAsHTML(auditResult: AuditResult): void {
  const htmlContent = generateHTMLReport(auditResult)
  const dataBlob = new Blob([htmlContent], { type: 'text/html' })
  downloadBlob(dataBlob, `audit-report-${auditResult.id}.html`)
}

/**
 * Export as PDF using html2canvas and jsPDF
 * Requires a DOM element containing the report
 */
export async function exportAsPDF(auditResult: AuditResult, elementId?: string): Promise<void> {
  try {
    let canvas: HTMLCanvasElement

    if (elementId) {
      // Convert existing DOM element to PDF
      const element = document.getElementById(elementId)
      if (!element) {
        throw new Error(`Element with id "${elementId}" not found`)
      }
      canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      })
    } else {
      // Generate report from HTML and convert to PDF
      const htmlContent = generateHTMLReport(auditResult)
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = htmlContent
      tempDiv.style.position = 'absolute'
      tempDiv.style.left = '-9999px'
      tempDiv.style.width = '800px'
      document.body.appendChild(tempDiv)

      canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      })

      document.body.removeChild(tempDiv)
    }

    // Create PDF
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const imgWidth = 190 // A4 width with margins
    const pageHeight = pdf.internal.pageSize.getHeight()
    let heightLeft = (canvas.height * imgWidth) / canvas.width

    let position = 0

    // Add first page
    pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, (canvas.height * imgWidth) / canvas.width)
    heightLeft -= pageHeight

    // Add additional pages if needed
    while (heightLeft >= 0) {
      position = heightLeft - canvas.height
      pdf.addPage()
      pdf.addImage(
        imgData,
        'PNG',
        10,
        position,
        imgWidth,
        (canvas.height * imgWidth) / canvas.width
      )
      heightLeft -= pageHeight
    }

    pdf.save(`audit-report-${auditResult.id}.pdf`)
  } catch (error) {
    console.error('PDF export failed:', error)
    throw error
  }
}

/**
 * Generate a standalone HTML report
 */
function generateHTMLReport(auditResult: AuditResult): string {
  const formatDate = (date: Date | string | undefined) => {
    if (!date) return 'Unknown'
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleString()
  }

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      critical: '#dc2626',
      high: '#ea580c',
      medium: '#f59e0b',
      low: '#6b7280',
      info: '#3b82f6',
    }
    return colors[severity] || '#6b7280'
  }

  const issuesHTML = auditResult.issues
    .map(
      (issue: AuditIssue) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #fff; background-color: ${getSeverityColor(issue.severity)}; font-weight: 600;">
        ${issue.severity.toUpperCase()}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <strong>${issue.title}</strong><br>
        <small style="color: #6b7280;">${issue.type} - ${issue.wcagCriteria}</small>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <p style="margin: 0 0 8px 0;"><strong>Issue:</strong></p>
        <code style="background: #f3f4f6; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
          ${escapeHTML(issue.selector || 'N/A')}
        </code>
        <p style="margin: 8px 0 0 0; color: #6b7280; font-size: 12px;">${escapeHTML(issue.description || '')}</p>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <p style="margin: 0 0 8px 0;"><strong>Fix:</strong></p>
        <p style="margin: 0; color: #047857; font-size: 12px;">${escapeHTML(issue.recommendation || 'No recommendation available')}</p>
      </td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Accessibility Audit Report</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          color: #1f2937;
          line-height: 1.5;
          background: #fff;
          padding: 40px;
        }
        .header {
          text-align: center;
          margin-bottom: 40px;
          border-bottom: 3px solid #3b82f6;
          padding-bottom: 20px;
        }
        h1 {
          font-size: 32px;
          color: #1f2937;
          margin-bottom: 10px;
        }
        .url {
          font-size: 14px;
          color: #6b7280;
          word-break: break-all;
        }
        .timestamp {
          font-size: 12px;
          color: #9ca3af;
          margin-top: 10px;
        }
        .scores {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 40px;
        }
        .score-card {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
        }
        .score-value {
          font-size: 28px;
          font-weight: 700;
          color: #3b82f6;
        }
        .score-label {
          font-size: 12px;
          color: #6b7280;
          margin-top: 5px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .summary {
          background: #eff6ff;
          border-left: 4px solid #3b82f6;
          padding: 20px;
          margin-bottom: 40px;
          border-radius: 4px;
        }
        .summary-title {
          font-weight: 600;
          margin-bottom: 10px;
          color: #1e40af;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
          font-size: 12px;
        }
        .summary-item {
          padding: 8px;
          background: #dbeafe;
          border-radius: 4px;
          text-align: center;
        }
        .summary-count {
          font-weight: 700;
          color: #1e40af;
          display: block;
          font-size: 16px;
        }
        h2 {
          font-size: 20px;
          color: #1f2937;
          margin-bottom: 20px;
          margin-top: 40px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background: #1f2937;
          color: #fff;
          padding: 12px;
          text-align: left;
          font-weight: 600;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #e5e7eb;
        }
        code {
          background: #f3f4f6;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: 'Monaco', 'Courier New', monospace;
          font-size: 12px;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #9ca3af;
          text-align: center;
        }
        @media print {
          body {
            padding: 20px;
          }
          .header {
            page-break-after: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Accessibility Audit Report</h1>
        <div class="url">${escapeHTML(auditResult.url)}</div>
        <div class="timestamp">Generated: ${formatDate(auditResult.timestamp)}</div>
      </div>

      <div class="scores">
        <div class="score-card">
          <div class="score-value">${auditResult.score.overall}</div>
          <div class="score-label">Overall Score</div>
        </div>
        <div class="score-card">
          <div class="score-value">${auditResult.score.contrast}</div>
          <div class="score-label">Contrast</div>
        </div>
        <div class="score-card">
          <div class="score-value">${auditResult.score.aria}</div>
          <div class="score-label">ARIA</div>
        </div>
        <div class="score-card">
          <div class="score-value">${auditResult.score.keyboard}</div>
          <div class="score-label">Keyboard</div>
        </div>
        <div class="score-card">
          <div class="score-value">${auditResult.score.semantic}</div>
          <div class="score-label">Semantic</div>
        </div>
        <div class="score-card">
          <div class="score-value">${auditResult.score.altText}</div>
          <div class="score-label">Alt Text</div>
        </div>
      </div>

      <div class="summary">
        <div class="summary-title">Issues Summary</div>
        <div class="summary-grid">
          <div class="summary-item">
            <span class="summary-count">${auditResult.issuesBySeverity.critical}</span>
            Critical
          </div>
          <div class="summary-item">
            <span class="summary-count">${auditResult.issuesBySeverity.high}</span>
            High
          </div>
          <div class="summary-item">
            <span class="summary-count">${auditResult.issuesBySeverity.medium}</span>
            Medium
          </div>
          <div class="summary-item">
            <span class="summary-count">${auditResult.issuesBySeverity.low}</span>
            Low
          </div>
          <div class="summary-item">
            <span class="summary-count">${auditResult.issuesBySeverity.info}</span>
            Info
          </div>
        </div>
      </div>

      <h2>Issues & Recommendations</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 100px;">Severity</th>
            <th style="width: 250px;">Issue</th>
            <th style="width: 250px;">Details</th>
            <th>Recommendation</th>
          </tr>
        </thead>
        <tbody>
          ${issuesHTML}
        </tbody>
      </table>

      <div class="footer">
        <p>Generated by Accessibility Audit Tool | ${formatDate(new Date())}</p>
      </div>
    </body>
    </html>
  `
}

/**
 * Trigger file download
 */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Escape HTML special characters
 */
function escapeHTML(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}
