import { useState } from 'react'
import type { AuditHistoryItem } from '../../types/audit'

interface TimelineDataPoint {
  date: Date
  score: number
  audit: AuditHistoryItem
}

interface TimelineChartProps {
  audits: AuditHistoryItem[]
  className?: string
  title?: string
  height?: number
}

export default function TimelineChart({
  audits,
  className = '',
  title = 'Accessibility Score Timeline',
  height = 300,
}: TimelineChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<TimelineDataPoint | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  // Sort audits by date and create data points
  const dataPoints: TimelineDataPoint[] = audits
    .map(audit => ({
      date: new Date(audit.timestamp),
      score: audit.score.overall,
      audit,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  if (dataPoints.length === 0) {
    return (
      <div className={`bg-white border border-slate-200 rounded-xl p-6 ${className}`}>
        {title && <h3 className="text-lg font-semibold text-slate-900 mb-4">{title}</h3>}
        <div className="flex items-center justify-center h-48 text-slate-500">
          No audit data available for timeline
        </div>
      </div>
    )
  }

  const padding = { top: 20, right: 30, bottom: 50, left: 50 }
  const chartWidth = 600
  const chartHeight = height
  const graphWidth = chartWidth - padding.left - padding.right
  const graphHeight = chartHeight - padding.top - padding.bottom

  // Calculate scales
  const minDate = dataPoints[0].date.getTime()
  const maxDate = dataPoints[dataPoints.length - 1].date.getTime()
  const dateRange = maxDate - minDate || 1 // Avoid division by zero

  const minScore = 0
  const maxScore = 100

  const getX = (date: Date) => {
    return padding.left + ((date.getTime() - minDate) / dateRange) * graphWidth
  }

  const getY = (score: number) => {
    return padding.top + graphHeight - ((score - minScore) / (maxScore - minScore)) * graphHeight
  }

  // Create line path
  const linePath = dataPoints
    .map((point, i) => {
      const x = getX(point.date)
      const y = getY(point.score)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // Create area path (filled area under the line)
  const areaPath = `${linePath} L ${getX(dataPoints[dataPoints.length - 1].date)} ${
    padding.top + graphHeight
  } L ${getX(dataPoints[0].date)} ${padding.top + graphHeight} Z`

  // Y-axis ticks
  const yTicks = [0, 25, 50, 75, 100]

  // X-axis date labels
  const getDateLabels = () => {
    if (dataPoints.length <= 1) {
      return dataPoints.map(p => p.date)
    }

    // Show first, last, and some middle dates
    const numLabels = Math.min(5, dataPoints.length)
    const step = (dataPoints.length - 1) / (numLabels - 1)
    const indices = Array.from({ length: numLabels }, (_, i) => Math.round(i * step))
    return indices.map(i => dataPoints[i].date)
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date)
  }

  const formatFullDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#16a34a'
    if (score >= 60) return '#22c55e'
    if (score >= 40) return '#eab308'
    if (score >= 20) return '#f97316'
    return '#dc2626'
  }

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setTooltipPosition({ x: e.clientX, y: e.clientY })

    // Find closest point
    let closestPoint: TimelineDataPoint | null = null
    let minDist = Infinity

    dataPoints.forEach(point => {
      const px = getX(point.date)
      const py = getY(point.score)
      const dist = Math.sqrt(Math.pow(px - x, 2) + Math.pow(py - y, 2))
      if (dist < minDist && dist < 30) {
        minDist = dist
        closestPoint = point
      }
    })

    setHoveredPoint(closestPoint)
  }

  // Calculate trend
  const calculateTrend = () => {
    if (dataPoints.length < 2) return null
    const firstScore = dataPoints[0].score
    const lastScore = dataPoints[dataPoints.length - 1].score
    const diff = lastScore - firstScore
    return {
      direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
      value: Math.abs(diff),
    }
  }

  const trend = calculateTrend()

  return (
    <div className={`bg-white border border-slate-200 rounded-xl p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        {trend && (
          <div
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
              trend.direction === 'up'
                ? 'bg-green-100 text-green-700'
                : trend.direction === 'down'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-slate-100 text-slate-700'
            }`}
          >
            {trend.direction === 'up' ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            ) : trend.direction === 'down' ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
              </svg>
            )}
            {trend.value > 0
              ? `${trend.value}% ${trend.direction === 'up' ? 'improvement' : 'decrease'}`
              : 'No change'}
          </div>
        )}
      </div>

      <div className="relative overflow-x-auto">
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredPoint(null)}
          className="cursor-crosshair"
        >
          {/* Grid lines */}
          {yTicks.map(tick => (
            <g key={tick}>
              <line
                x1={padding.left}
                y1={getY(tick)}
                x2={chartWidth - padding.right}
                y2={getY(tick)}
                stroke="#e2e8f0"
                strokeDasharray="4"
              />
              <text
                x={padding.left - 10}
                y={getY(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-xs fill-slate-500"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Area fill */}
          <defs>
            <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#areaGradient)" />

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#4f46e5"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {dataPoints.map((point, i) => {
            const x = getX(point.date)
            const y = getY(point.score)
            const isHovered = hoveredPoint === point

            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 10 : 6}
                  fill="white"
                  stroke={getScoreColor(point.score)}
                  strokeWidth={3}
                  className="transition-all duration-150"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 5 : 3}
                  fill={getScoreColor(point.score)}
                  className="transition-all duration-150"
                />
              </g>
            )
          })}

          {/* X-axis labels */}
          {getDateLabels().map((date, i) => (
            <text
              key={i}
              x={getX(date)}
              y={chartHeight - padding.bottom + 20}
              textAnchor="middle"
              className="text-xs fill-slate-500"
            >
              {formatDate(date)}
            </text>
          ))}

          {/* Axis labels */}
          <text
            x={padding.left - 35}
            y={chartHeight / 2}
            textAnchor="middle"
            transform={`rotate(-90, ${padding.left - 35}, ${chartHeight / 2})`}
            className="text-xs font-medium fill-slate-600"
          >
            Score
          </text>
        </svg>

        {/* Tooltip */}
        {hoveredPoint && (
          <div
            className="fixed z-50 bg-white border border-slate-200 rounded-lg shadow-lg p-3 pointer-events-none"
            style={{
              left: tooltipPosition.x + 15,
              top: tooltipPosition.y - 60,
            }}
          >
            <div className="text-xs text-slate-500">{formatFullDate(hoveredPoint.date)}</div>
            <div className="flex items-center gap-2 mt-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getScoreColor(hoveredPoint.score) }}
              />
              <span
                className="font-bold text-lg"
                style={{ color: getScoreColor(hoveredPoint.score) }}
              >
                {hoveredPoint.score}%
              </span>
            </div>
            <div className="text-xs text-slate-600 mt-1 max-w-[200px] truncate">
              {hoveredPoint.audit.url}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {hoveredPoint.audit.totalIssues} issues found
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-center">
        <div className="p-3 bg-slate-50 rounded-lg">
          <div className="text-xs text-slate-500">First Audit</div>
          <div className="text-lg font-bold" style={{ color: getScoreColor(dataPoints[0].score) }}>
            {dataPoints[0].score}%
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <div className="text-xs text-slate-500">Latest Audit</div>
          <div
            className="text-lg font-bold"
            style={{ color: getScoreColor(dataPoints[dataPoints.length - 1].score) }}
          >
            {dataPoints[dataPoints.length - 1].score}%
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <div className="text-xs text-slate-500">Total Scans</div>
          <div className="text-lg font-bold text-slate-700">{dataPoints.length}</div>
        </div>
      </div>
    </div>
  )
}
