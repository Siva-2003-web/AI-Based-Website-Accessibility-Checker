# Export Functionality Documentation

## Overview

Step 5.3 implements comprehensive export functionality for audit results, allowing users to export in multiple formats: JSON, CSV, HTML, and PDF.

## Features

### 1. **JSON Export**

- **Purpose**: Download complete audit data as structured JSON
- **Use Case**: Integration with other tools, archival, API consumption
- **File**: `audit-report-{id}.json`
- **Contents**: Full AuditResult object with all metadata and issues

### 2. **CSV Export**

- **Purpose**: Export issues for use in spreadsheets and issue tracking systems
- **Use Case**: Import into Jira, GitHub Issues, Excel, Google Sheets
- **File**: `audit-issues-{id}.csv`
- **Columns**: ID, Type, Severity, Title, WCAG Level, WCAG Criteria, Selector, Line, Description, Recommendation
- **Format**: RFC 4180 compliant CSV using Papa Parse

### 3. **HTML Export**

- **Purpose**: Standalone HTML report that can be opened in any browser
- **Use Case**: Sharing reports via email, archival, offline viewing
- **File**: `audit-report-{id}.html`
- **Features**:
  - Responsive design
  - Score cards visualization
  - Issues summary table
  - Print-friendly styling
  - No external dependencies required

### 4. **PDF Export**

- **Purpose**: Professional, printable report for stakeholders
- **Use Case**: Executive reports, formal documentation, archival
- **File**: `audit-report-{id}.pdf`
- **Features**:
  - Multi-page support for long reports
  - Score cards with visual representation
  - Severity-coded issue summary
  - Print-optimized styling
  - Libraries: `jspdf` + `html2canvas`

## Architecture

### Client-Side Export (Primary)

All exports are currently client-side, using JavaScript libraries:

```typescript
// Location: src/utils/exporters.ts
export function exportAsJSON(auditResult: AuditResult): void
export function exportAsCSV(auditResult: AuditResult): void
export function exportAsHTML(auditResult: AuditResult): void
export async function exportAsPDF(auditResult: AuditResult, elementId?: string): Promise<void>
```

### Server-Side Export (Future)

Stubs exist for backend implementation:

```typescript
// Location: src/services/exportApi.ts
export async function requestPDFExportFromServer(auditId: string): Promise<Blob>
export async function requestJSONExportFromServer(auditId: string): Promise<AuditResult>
export async function requestCSVExportFromServer(auditId: string): Promise<Blob>
export async function requestHTMLExportFromServer(auditId: string): Promise<Blob>
export async function requestExportFromServer(
  auditId: string,
  format: 'pdf' | 'json' | 'csv' | 'html'
): Promise<Blob | AuditResult>
```

## UI Component

### ExportControls Component

Located: `src/components/ExportControls.tsx`

```typescript
interface ExportControlsProps {
  auditResult: AuditResult
  reportElementId?: string // For PDF export from existing DOM element
}
```

**Features**:

- Four export buttons (JSON, CSV, HTML, PDF)
- Loading state during PDF generation
- Error handling with user feedback
- Responsive grid layout (2 cols mobile, 4 cols desktop)
- Helpful tooltips for each format

**Usage**:

```tsx
<ExportControls auditResult={auditResult} />
```

## Integration

### Current Integration

- **ResultsPage**: ExportControls displayed above audit results
- Triggered when audit results are available
- Full audit data passed to exporters

### Future Integration Points

1. **AuditDashboard**: Add export button to dashboard header
2. **HistoryPage**: Export button for past audits
3. **Email**: Send report via email from backend
4. **Scheduled Reports**: Generate reports on schedule
5. **API Endpoints**: `/audits/{id}/export?format=pdf|json|csv|html`

## Dependencies

### Added for Phase 5.3

```json
{
  "jspdf": "latest", // PDF generation
  "html2canvas": "latest", // HTML to Canvas conversion
  "papaparse": "latest", // CSV parsing/generation
  "@types/papaparse": "dev" // TypeScript types
}
```

## File Naming Convention

All exports use the pattern: `{report-type}-{auditId}.{extension}`

Examples:

- `audit-report-audit-12345.json`
- `audit-issues-audit-12345.csv`
- `audit-report-audit-12345.html`
- `audit-report-audit-12345.pdf`

## Error Handling

All export functions include try-catch with user feedback:

```typescript
try {
  // Export logic
} catch (error) {
  setExportError(`Failed to export as ${format.toUpperCase()}`)
  console.error(`Export error:`, error)
}
```

## Performance Considerations

1. **PDF Generation**: May take 1-2 seconds for large reports
   - Uses html2canvas for DOM-to-image conversion
   - Multi-page support for long reports
   - Loading state prevents duplicate clicks

2. **CSV Generation**: Near-instant for typical audits (<1s)
   - Direct serialization with Papa Parse

3. **JSON Export**: Instant (<100ms)
   - Direct JSON.stringify

4. **HTML Export**: Instant (<100ms)
   - Template string generation

## Security Considerations

1. **XSS Protection**: HTML escaping in templates
   - `escapeHTML()` utility for all user-facing content
   - No innerHTML usage for dynamic content

2. **Data Privacy**: All exports contain audit data
   - No external API calls for export
   - Files handled entirely client-side

3. **File Downloads**: Use blob URLs
   - Automatic cleanup with `URL.revokeObjectURL()`
   - No file system access

## Testing Recommendations

1. **Unit Tests**: Export function with mock AuditResult
2. **Visual Tests**: PDF output quality across different screen sizes
3. **Integration Tests**: ExportControls component with real data
4. **Cross-browser**: Firefox, Chrome, Safari (PDF generation may vary)
5. **Accessibility**: ARIA labels on buttons, keyboard navigation

## Future Enhancements

1. **Batch Export**: Export multiple audits
2. **Custom Templates**: User-defined report templates
3. **Email Integration**: Send reports directly
4. **Cloud Storage**: Save to Google Drive, OneDrive
5. **Scheduled Reports**: Auto-generate weekly/monthly reports
6. **Comparison Reports**: Compare multiple audits
7. **Custom Branding**: Add client logos/colors
8. **Format Options**: Customize PDF layout, CSV columns
9. **Image Attachments**: Include screenshots in PDF/HTML
10. **Multi-language**: Localized report templates

## Backend Implementation Guide (When Ready)

For Step 5.4 (Backend), implement these endpoints:

```
POST   /audits/{id}/export/pdf    → Binary PDF file
POST   /audits/{id}/export/json   → JSON data
POST   /audits/{id}/export/csv    → CSV data
POST   /audits/{id}/export/html   → HTML data
POST   /audits/{id}/export?format=pdf|json|csv|html
```

Benefits of server-side export:

- Faster PDF generation (Puppeteer/wkhtmltopdf)
- Consistent formatting
- Server-side caching
- Audit trail logging
- Email delivery
- Batch processing
