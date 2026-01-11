import type { ComparisonResult } from '../services/reportService'
import { format } from 'date-fns'
import { useMemo } from 'react'

interface ComparisonTimelineProps {
  timeline: NonNullable<ComparisonResult['timeline']>
}

export function ComparisonTimeline({ timeline }: ComparisonTimelineProps) {
  const formatDate = (dateString: string | Date): string => {
    try {
      const dateStr = typeof dateString === 'string' ? dateString : dateString.toISOString()
      return format(new Date(dateStr), 'MMM d')
    } catch {
      return String(dateString)
    }
  }

  // Calculate min and max scores for scaling
  const { minScore, maxScore } = useMemo(() => {
    const scores = timeline.map(point => point.score)
    return {
      minScore: Math.min(...scores),
      maxScore: Math.max(...scores),
    }
  }, [timeline])

  const scoreRange = maxScore - minScore || 1
  const graphHeight = 200

  // Calculate point positions
  const points = useMemo(() => {
    return timeline.map((point, index) => {
      const x = (index / (timeline.length - 1)) * 100
      const y = ((maxScore - point.score) / scoreRange) * 100
      return { x, y, ...point }
    })
  }, [timeline, maxScore, scoreRange])

  // Generate SVG path
  const pathData = useMemo(() => {
    if (points.length === 0) return ''

    const path = points
      .map((point, index) => {
        const command = index === 0 ? 'M' : 'L'
        return `${command} ${point.x} ${point.y}`
      })
      .join(' ')

    return path
  }, [points])

  return (
    <div className="space-y-4">
      {/* Chart */}
      <div className="relative" style={{ height: graphHeight }}>
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(y => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#e5e7eb" strokeWidth="0.2" />
          ))}

          {/* Line */}
          <path
            d={pathData}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {/* Points */}
          {points.map((point, index) => (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r="1.5"
                fill="#3b82f6"
                vectorEffect="non-scaling-stroke"
              />
              <title>
                {formatDate(point.date)}: {point.score}
              </title>
            </g>
          ))}
        </svg>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-0 -ml-12 flex flex-col justify-between text-xs text-gray-500">
          <span>{maxScore}</span>
          <span>{Math.round((maxScore + minScore) / 2)}</span>
          <span>{minScore}</span>
        </div>
      </div>

      {/* X-axis labels */}
      <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
        {timeline.map((point, index) => {
          // Show labels at start, middle, and end
          if (
            index === 0 ||
            index === Math.floor(timeline.length / 2) ||
            index === timeline.length - 1
          ) {
            return (
              <span key={index} className="text-center">
                {formatDate(point.date)}
              </span>
            )
          }
          return <span key={index} />
        })}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-4">
        {timeline.map((point, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200 text-sm"
          >
            <span className="text-gray-600">{formatDate(point.date)}</span>
            <span className="font-semibold text-blue-600">{point.score}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
