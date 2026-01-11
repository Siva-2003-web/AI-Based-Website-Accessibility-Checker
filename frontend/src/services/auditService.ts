import { apiClient } from './api'
import type { AuditResult } from '../types/audit'

// Types for API Responses
interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface AuditJob {
  jobId: string
  status: 'pending' | 'waiting' | 'active' | 'completed' | 'failed' | 'delayed'
  statusUrl: string
  resultsUrl?: string
}

interface JobStatus {
  id: string
  status: 'pending' | 'waiting' | 'active' | 'completed' | 'failed'
  progress: number
  result?: any
  error?: string
  createdAt: string
}

/**
 * Extract meaningful error message from API response
 */
function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    // Check if it's an axios error with response data
    const axiosErr = err as any
    if (axiosErr.response?.data) {
      const data = axiosErr.response.data
      if (data.message) {
        return data.message
      }
      if (data.error) {
        return data.error
      }
      if (data.errors && Array.isArray(data.errors)) {
        return data.errors.map((e: any) => e.message || String(e)).join(', ')
      }
    }
    return err.message
  }
  return 'An error occurred'
}

export async function submitUrlForAudit(
  url: string,
  options?: { auditType?: string; waitForNetworkIdle?: boolean }
): Promise<AuditJob> {
  try {
    const res = await apiClient.post<ApiResponse<AuditJob>>('/audit', { url, ...options })
    return res.data.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw new Error(`Failed to start audit: ${message}`)
  }
}

export async function submitFileForAudit(
  file: File,
  options?: { auditType?: string }
): Promise<AuditJob> {
  try {
    const form = new FormData()
    form.append('htmlFile', file)
    if (options?.auditType) form.append('auditType', options.auditType)

    const res = await apiClient.post<ApiResponse<AuditJob>>('/audit', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw new Error(`Failed to upload file: ${message}`)
  }
}

export async function checkAuditStatus(jobId: string): Promise<JobStatus> {
  const res = await apiClient.get<ApiResponse<JobStatus>>(`/audit/${jobId}/status`)
  return res.data.data
}

export async function fetchAuditResults(jobId: string): Promise<AuditResult> {
  const res = await apiClient.get<ApiResponse<AuditResult>>(`/audit/${jobId}/results`)

  const data = res.data.data
  // Ensure timestamp is Date object
  if (data.timestamp) {
    data.timestamp = new Date(data.timestamp)
  }
  return data
}

export async function cancelAudit(jobId: string): Promise<void> {
  await apiClient.delete(`/audit/${jobId}`)
}

export async function getAuditHistory(params?: {
  page?: number
  limit?: number
  sortBy?: string
  status?: string
}): Promise<{ audits: AuditResult[]; total: number }> {
  const res = await apiClient.get<ApiResponse<AuditResult[]>>('/audits', { params })
  return {
    audits: res.data.data.map(a => ({
      ...a,
      timestamp: new Date(a.timestamp),
    })),
    // @ts-ignore - Backend returns pagination metadata
    total: res.data.pagination?.total || 0,
  }
}

export async function getQueueStats(): Promise<any> {
  const res = await apiClient.get('/audit/queue/stats')
  return res.data.data
}
