import { useState, useEffect, useRef } from 'react'

interface ScoreGaugeProps {
  score: number
  maxScore?: number
  size?: number
  strokeWidth?: number
  label?: string
  showAnimation?: boolean
  className?: string
}

export default function ScoreGauge({
  score,
  maxScore = 100,
  size = 200,
  strokeWidth = 16,
  label = 'Accessibility Score',
  showAnimation = true,
  className = '',
}: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(() => (showAnimation ? 0 : score))
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    if (!showAnimation) {
      return
    }

    const duration = 1500
    const startTime = Date.now()
    const startValue = 0

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Easing function (ease-out cubic)
      const eased = 1 - Math.pow(1 - progress, 3)
      const currentValue = startValue + (score - startValue) * eased

      setAnimatedScore(currentValue)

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
  }, [score, showAnimation])

  const percentage = Math.round((animatedScore / maxScore) * 100)
  const center = size / 2
  const radius = (size - strokeWidth) / 2

  // Arc goes from 135° to 405° (270° total arc)
  const startAngle = 135
  const endAngle = 405
  const totalArc = endAngle - startAngle

  const polarToCartesian = (angle: number) => {
    const radians = (angle * Math.PI) / 180
    return {
      x: center + radius * Math.cos(radians),
      y: center + radius * Math.sin(radians),
    }
  }

  const describeArc = (startAng: number, endAng: number) => {
    const start = polarToCartesian(startAng)
    const end = polarToCartesian(endAng)
    const largeArcFlag = endAng - startAng > 180 ? 1 : 0

    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
  }

  const progressAngle = startAngle + (totalArc * percentage) / 100

  // Color based on score
  const getColor = () => {
    if (percentage >= 90) return { main: '#16a34a', light: '#dcfce7' } // green
    if (percentage >= 70) return { main: '#22c55e', light: '#dcfce7' } // light green
    if (percentage >= 50) return { main: '#eab308', light: '#fef9c3' } // yellow
    if (percentage >= 30) return { main: '#f97316', light: '#ffedd5' } // orange
    return { main: '#dc2626', light: '#fee2e2' } // red
  }

  const colors = getColor()

  // Grade based on score
  const getGrade = () => {
    if (percentage >= 90) return 'A'
    if (percentage >= 80) return 'B'
    if (percentage >= 70) return 'C'
    if (percentage >= 60) return 'D'
    return 'F'
  }

  // Tick marks
  const ticks = [0, 25, 50, 75, 100]

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative" style={{ width: size, height: size * 0.75 }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <path
            d={describeArc(startAngle, endAngle)}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Progress arc */}
          {percentage > 0 && (
            <path
              d={describeArc(startAngle, progressAngle)}
              fill="none"
              stroke={colors.main}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          )}

          {/* Tick marks */}
          {ticks.map(tick => {
            const tickAngle = startAngle + (totalArc * tick) / 100
            const innerRadius = radius - strokeWidth / 2 - 8
            const outerRadius = radius - strokeWidth / 2 - 4
            const innerPoint = {
              x: center + innerRadius * Math.cos((tickAngle * Math.PI) / 180),
              y: center + innerRadius * Math.sin((tickAngle * Math.PI) / 180),
            }
            const outerPoint = {
              x: center + outerRadius * Math.cos((tickAngle * Math.PI) / 180),
              y: center + outerRadius * Math.sin((tickAngle * Math.PI) / 180),
            }

            return (
              <line
                key={tick}
                x1={innerPoint.x}
                y1={innerPoint.y}
                x2={outerPoint.x}
                y2={outerPoint.y}
                stroke="#94a3b8"
                strokeWidth={2}
                strokeLinecap="round"
              />
            )
          })}

          {/* Tick labels */}
          {ticks.map(tick => {
            const tickAngle = startAngle + (totalArc * tick) / 100
            const labelRadius = radius - strokeWidth / 2 - 20
            const point = {
              x: center + labelRadius * Math.cos((tickAngle * Math.PI) / 180),
              y: center + labelRadius * Math.sin((tickAngle * Math.PI) / 180),
            }

            return (
              <text
                key={`label-${tick}`}
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs fill-slate-400"
              >
                {tick}
              </text>
            )
          })}

          {/* Needle */}
          <g
            style={{
              transform: `rotate(${progressAngle}deg)`,
              transformOrigin: `${center}px ${center}px`,
              transition: 'transform 0.3s ease-out',
            }}
          >
            <line
              x1={center}
              y1={center}
              x2={center + radius - strokeWidth - 15}
              y2={center}
              stroke={colors.main}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <circle cx={center} cy={center} r={8} fill={colors.main} />
            <circle cx={center} cy={center} r={4} fill="white" />
          </g>
        </svg>

        {/* Center content */}
        <div
          className="absolute flex flex-col items-center justify-center"
          style={{
            top: '55%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="text-5xl font-bold" style={{ color: colors.main }}>
            {Math.round(animatedScore)}
          </div>
          <div className="text-sm text-slate-500 mt-1">out of {maxScore}</div>
        </div>
      </div>

      {/* Grade badge */}
      <div
        className="mt-4 px-6 py-2 rounded-full font-bold text-white text-lg"
        style={{ backgroundColor: colors.main }}
      >
        Grade: {getGrade()}
      </div>

      {/* Label */}
      <div className="mt-3 text-sm font-medium text-slate-600">{label}</div>

      {/* Score interpretation */}
      <div className="mt-2 text-xs text-slate-500">
        {percentage >= 90
          ? 'Excellent accessibility'
          : percentage >= 70
            ? 'Good, minor improvements needed'
            : percentage >= 50
              ? 'Fair, improvements recommended'
              : 'Poor, significant issues found'}
      </div>
    </div>
  )
}
