import { useState } from 'react'
import { useNotificationsStore } from '../store/notificationsStore'
import { exportAsJSON, exportAsCSV, exportAsHTML, exportAsPDF } from '../utils/exporters'
import type { AuditResult } from '../types/audit'

interface ExportControlsProps {
  auditResult: AuditResult
  reportElementId?: string
}

export default function ExportControls({ auditResult, reportElementId }: ExportControlsProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const { add } = useNotificationsStore()

  const handleExport = async (format: 'json' | 'csv' | 'html' | 'pdf') => {
    setIsExporting(true)
    setExportError(null)

    try {
      switch (format) {
        case 'json':
          exportAsJSON(auditResult)
          add('success', 'Exported report as JSON')
          break
        case 'csv':
          exportAsCSV(auditResult)
          add('success', 'Exported issues as CSV')
          break
        case 'html':
          exportAsHTML(auditResult)
          add('success', 'Exported report as HTML')
          break
        case 'pdf':
          await exportAsPDF(auditResult, reportElementId)
          add('success', 'Exported report as PDF')
          break
      }
    } catch (err) {
      setExportError(`Failed to export as ${format.toUpperCase()}`)
      console.error(`Export error:`, err)
      add('error', `Export failed: ${format.toUpperCase()}`)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 mb-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Export Report</h3>

      {exportError && (
        <div className="bg-error-50 border border-error-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-error-800">{exportError}</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <button
          onClick={() => handleExport('json')}
          disabled={isExporting}
          className="px-4 py-2 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          title="Download audit results as JSON"
        >
          📄 JSON
        </button>

        <button
          onClick={() => handleExport('csv')}
          disabled={isExporting}
          className="px-4 py-2 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          title="Export issues as CSV for spreadsheets"
        >
          📊 CSV
        </button>

        <button
          onClick={() => handleExport('html')}
          disabled={isExporting}
          className="px-4 py-2 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          title="Download standalone HTML report"
        >
          🌐 HTML
        </button>

        <button
          onClick={() => handleExport('pdf')}
          disabled={isExporting}
          className="px-4 py-2 sm:py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          title="Generate PDF report"
        >
          {isExporting ? '⏳ PDF' : '📥 PDF'}
        </button>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 mt-3">
        JSON: Complete audit data | CSV: Issues for tracking | HTML: Standalone report | PDF:
        Professional printable report
      </p>
    </div>
  )
}
