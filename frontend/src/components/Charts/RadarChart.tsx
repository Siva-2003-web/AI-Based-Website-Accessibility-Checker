import { useState, useEffect, useRef } from 'react'

interface RadarChartDataPoint {
  label: string
  value: number
  fullMark?: number
}

interface RadarChartProps {
  data: RadarChartDataPoint[]
  size?: number
  className?: string
  title?: string
  showAnimation?: boolean
  fillColor?: string
  strokeColor?: string
}

export default function RadarChart({
  data,
  size = 300,
  className = '',
  title,
  showAnimation = true,
  fillColor = 'rgba(79, 70, 229, 0.2)',
  strokeColor = '#4f46e5',
}: RadarChartProps) {
  const [animationProgress, setAnimationProgress] = useState(() => (showAnimation ? 0 : 1))
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    if (!showAnimation) {
      return
    }

    const duration = 1000
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)

      setAnimationProgress(eased)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [showAnimation])

  const center = size / 2
  const radius = (size - 80) / 2
  const levels = 5 // Number of concentric polygons
  const angleSlice = (2 * Math.PI) / data.length

  // Calculate polygon points for each level
  const getLevelPoints = (level: number) => {
    const levelRadius = (radius * (level + 1)) / levels
    return data.map((_, i) => {
      const angle = angleSlice * i - Math.PI / 2
      return {
        x: center + levelRadius * Math.cos(angle),
        y: center + levelRadius * Math.sin(angle),
      }
    })
  }

  // Calculate data polygon points
  const getDataPoints = () => {
    return data.map((d, i) => {
      const angle = angleSlice * i - Math.PI / 2
      const fullMark = d.fullMark || 100
      const normalizedValue = (d.value / fullMark) * radius * animationProgress
      return {
        x: center + normalizedValue * Math.cos(angle),
        y: center + normalizedValue * Math.sin(angle),
      }
    })
  }

  // Calculate axis endpoints
  const getAxisPoints = () => {
    return data.map((_, i) => {
      const angle = angleSlice * i - Math.PI / 2
      return {
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      }
    })
  }

  // Get label positions
  const getLabelPositions = () => {
    return data.map((d, i) => {
      const angle = angleSlice * i - Math.PI / 2
      const labelRadius = radius + 30
      return {
        x: center + labelRadius * Math.cos(angle),
        y: center + labelRadius * Math.sin(angle),
        label: d.label,
        value: d.value,
      }
    })
  }

  const pointsToPath = (points: { x: number; y: number }[]) => {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'
  }

  const dataPoints = getDataPoints()
  const axisPoints = getAxisPoints()
  const labelPositions = getLabelPositions()

  // Color based on score value
  const getScoreColor = (value: number) => {
    if (value >= 80) return '#16a34a'
    if (value >= 60) return '#22c55e'
    if (value >= 40) return '#eab308'
    if (value >= 20) return '#f97316'
    return '#dc2626'
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {title && <h3 className="text-lg font-semibold text-slate-900 mb-4">{title}</h3>}

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background levels */}
        {Array.from({ length: levels }).map((_, level) => {
          const levelPoints = getLevelPoints(level)
          return (
            <polygon
              key={`level-${level}`}
              points={levelPoints.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={1}
            />
          )
        })}

        {/* Axes */}
        {axisPoints.map((point, i) => (
          <line
            key={`axis-${i}`}
            x1={center}
            y1={center}
            x2={point.x}
            y2={point.y}
            stroke="#e2e8f0"
            strokeWidth={1}
          />
        ))}

        {/* Data polygon */}
        <path
          d={pointsToPath(dataPoints)}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={2}
          className="transition-all duration-300"
        />

        {/* Data points */}
        {dataPoints.map((point, i) => (
          <g key={`point-${i}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r={6}
              fill="white"
              stroke={getScoreColor(data[i].value)}
              strokeWidth={2}
              className="transition-all duration-300"
            />
            <circle
              cx={point.x}
              cy={point.y}
              r={3}
              fill={getScoreColor(data[i].value)}
              className="transition-all duration-300"
            />
          </g>
        ))}

        {/* Labels */}
        {labelPositions.map((pos, i) => {
          const textAnchor = pos.x < center - 10 ? 'end' : pos.x > center + 10 ? 'start' : 'middle'
          const dy = pos.y < center ? -5 : pos.y > center + 10 ? 10 : 0

          return (
            <g key={`label-${i}`}>
              <text
                x={pos.x}
                y={pos.y + dy}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="text-xs font-medium fill-slate-700"
              >
                {pos.label}
              </text>
              <text
                x={pos.x}
                y={pos.y + dy + 14}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="text-xs font-bold"
                fill={getScoreColor(pos.value)}
              >
                {pos.value}%
              </text>
            </g>
          )
        })}

        {/* Level labels (0-100) */}
        {[20, 40, 60, 80, 100].map((level, i) => (
          <text
            key={`level-label-${i}`}
            x={center + 5}
            y={center - (radius * (i + 1)) / 5 + 4}
            className="text-[10px] fill-slate-400"
          >
            {level}
          </text>
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {data.map(d => (
          <div key={d.label} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getScoreColor(d.value) }}
            />
            <span className="text-sm text-slate-600">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
