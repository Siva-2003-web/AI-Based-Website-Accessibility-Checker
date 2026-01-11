import type { ReactNode } from 'react'

interface ScoreCardProps {
  title: string
  score: number
  maxScore?: number
  color?: 'primary' | 'success' | 'warning' | 'error'
  icon?: ReactNode
  description?: string
  className?: string
}

export default function ScoreCard({
  title,
  score,
  maxScore = 100,
  color = 'primary',
  icon,
  description,
  className = '',
}: ScoreCardProps) {
  const percentage = Math.round((score / maxScore) * 100)
  const circumference = 2 * Math.PI * 45 // radius = 45
  const offset = circumference - (percentage / 100) * circumference

  const colorClasses = {
    primary: 'text-primary-600 stroke-primary-600',
    success: 'text-success-600 stroke-success-600',
    warning: 'text-warning-600 stroke-warning-600',
    error: 'text-error-600 stroke-error-600',
  }

  const bgColorClasses = {
    primary: 'bg-primary-50 border-primary-200',
    success: 'bg-success-50 border-success-200',
    warning: 'bg-warning-50 border-warning-200',
    error: 'bg-error-50 border-error-200',
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${bgColorClasses[color]} ${className}`}
      role="region"
      aria-label={`${title} score: ${percentage}%`}
    >
      {/* Gradient overlay background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-white/10 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">{title}</h3>
          {icon && <div className="text-2xl animate-bounce">{icon}</div>}
        </div>

        <div className="relative inline-flex items-center justify-center">
          {/* Circular Progress SVG */}
          <svg className="transform -rotate-90 drop-shadow-lg" width="120" height="120">
            {/* Background circle */}
            <circle
              cx="60"
              cy="60"
              r="45"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-slate-200/50"
            />
            {/* Progress circle */}
            <circle
              cx="60"
              cy="60"
              r="45"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className={`transition-all duration-500 filter drop-shadow-md ${colorClasses[color]}`}
            />
          </svg>
          {/* Score text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className={`text-3xl font-bold drop-shadow-lg ${colorClasses[color]}`}>
                {percentage}%
              </div>
              <div className="text-xs text-slate-500 mt-1 font-semibold">
                {score}/{maxScore}
              </div>
            </div>
          </div>
        </div>

        {description && (
          <p className="mt-4 text-sm text-slate-600 text-center font-medium">{description}</p>
        )}
      </div>
    </div>
  )
}
