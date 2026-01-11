import { apiClient } from './api'
import type { AuditResult } from '../types/audit'

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
  pagination?: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface SavedReport {
  id: string
  auditId: string
  title?: string
  description?: string
  result: AuditResult
  savedAt: Date
  tags?: string[]
}

export interface ReportListItem {
  id: string
  auditId: string
  title?: string
  description?: string
  url: string
  score: number
  totalIssues: number
  savedAt: Date
  tags?: string[]
  isDownloaded?: boolean
}

export interface ComparisonResult {
  reports: AuditResult[]
  comparison: {
    scoreChange: {
      overall: number
      contrast: number
      aria: number
      keyboard: number
      semantic: number
      altText: number
    }
    issueChange: {
      total: number
      new: number
      resolved: number
      persistent: number
      bySeverity: {
        critical: number
        high: number
        medium: number
        low: number
        info: number
      }
      byType: Record<string, number>
    }
  }
  timeline?: Array<{
    date: string
    score: number
  }>
}

export async function saveReport(
  auditId: string,
  data?: { title?: string; description?: string; tags?: string[] }
): Promise<SavedReport> {
  const res = await apiClient.post<ApiResponse<SavedReport>>('/reports', {
    auditId,
    ...data,
  })
  const saved = res.data.data
  saved.savedAt = new Date(saved.savedAt)
  saved.result.timestamp = new Date(saved.result.timestamp)
  return saved
}

export async function listReports(params?: {
  page?: number
  limit?: number
  sortBy?: 'savedAt' | 'score' | 'url'
  sortOrder?: 'asc' | 'desc'
  tags?: string[]
}): Promise<{
  reports: ReportListItem[]
  total: number
  page: number
  limit: number
}> {
  const res = await apiClient.get<ApiResponse<ReportListItem[]>>('/reports', {
    params,
  })
  const items = res.data.data
  // Convert dates
  const reports = items.map((report: any) => ({
    ...report,
    savedAt: new Date(report.savedAt),
  }))

  return {
    reports,
    total: res.data.pagination?.total || 0,
    page: res.data.pagination?.page || 1,
    limit: res.data.pagination?.limit || 10,
  }
}

export async function getReport(reportId: string): Promise<SavedReport> {
  const res = await apiClient.get<ApiResponse<SavedReport>>(`/reports/${reportId}`)
  const report = res.data.data
  report.savedAt = new Date(report.savedAt)
  report.result.timestamp = new Date(report.result.timestamp)
  return report
}

export async function updateReport(
  reportId: string,
  data: { title?: string; description?: string; tags?: string[] }
): Promise<SavedReport> {
  const res = await apiClient.patch<ApiResponse<SavedReport>>(`/reports/${reportId}`, data)
  const report = res.data.data
  report.savedAt = new Date(report.savedAt)
  report.result.timestamp = new Date(report.result.timestamp)
  return report
}

export async function deleteReport(reportId: string): Promise<void> {
  await apiClient.delete(`/reports/${reportId}`)
}

export async function compareReports(reportIds: string[]): Promise<ComparisonResult> {
  const res = await apiClient.get<ApiResponse<ComparisonResult>>('/compare', {
    params: {
      reports: reportIds.join(','),
    },
  })
  const data = res.data.data
  // Convert dates
  data.reports = data.reports.map(report => ({
    ...report,
    timestamp: new Date(report.timestamp),
  }))
  if (data.timeline) {
    data.timeline = data.timeline.map(point => ({
      ...point,
      date: typeof point.date === 'string' ? point.date : new Date(point.date).toISOString(),
    }))
  }
  return data
}

export async function compareTwoReports(
  reportId1: string,
  reportId2: string
): Promise<ComparisonResult> {
  const res = await apiClient.get<ApiResponse<ComparisonResult>>(
    `/compare/${reportId1}/${reportId2}`
  )
  return res.data.data
}

export async function searchReports(query: string): Promise<ReportListItem[]> {
  const res = await apiClient.get<ApiResponse<ReportListItem[]>>('/wcag/search', {
    params: { q: query },
  })
  // Note: Backend search endpoints logic might differ, assuming this maps to the same structure
  // Actually, listReports supports filtering.
  return res.data.data
}
