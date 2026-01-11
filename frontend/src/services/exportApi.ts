/**
 * Server-side export API utilities
 * These functions can be called if the backend implements export endpoints
 */

import { apiClient, requestWithRetry } from './request'
import type { AuditResult } from '../types/audit'

/**
 * Request PDF export from backend
 */
export async function requestPDFExportFromServer(auditId: string): Promise<Blob> {
  return requestWithRetry(() =>
    apiClient.get(`/audits/${auditId}/export/pdf`, {
      responseType: 'blob',
    })
  ).then(res => res.data as Blob)
}

/**
 * Request JSON export from backend
 */
export async function requestJSONExportFromServer(auditId: string): Promise<AuditResult> {
  return requestWithRetry(() => apiClient.get(`/audits/${auditId}/export/json`)).then(
    res => res.data as AuditResult
  )
}

/**
 * Request CSV export from backend
 */
export async function requestCSVExportFromServer(auditId: string): Promise<Blob> {
  return requestWithRetry(() =>
    apiClient.get(`/audits/${auditId}/export/csv`, {
      responseType: 'blob',
    })
  ).then(res => res.data as Blob)
}

/**
 * Request HTML export from backend
 */
export async function requestHTMLExportFromServer(auditId: string): Promise<Blob> {
  return requestWithRetry(() =>
    apiClient.get(`/audits/${auditId}/export/html`, {
      responseType: 'blob',
    })
  ).then(res => res.data as Blob)
}

/**
 * Request any export format from backend
 */
export async function requestExportFromServer(
  auditId: string,
  format: 'pdf' | 'json' | 'csv' | 'html'
): Promise<Blob | AuditResult> {
  const response = await requestWithRetry(() =>
    apiClient.get(`/audits/${auditId}/export`, {
      params: { format },
      responseType: format === 'json' ? 'json' : 'blob',
    })
  )

  return response.data as Blob | AuditResult
}
