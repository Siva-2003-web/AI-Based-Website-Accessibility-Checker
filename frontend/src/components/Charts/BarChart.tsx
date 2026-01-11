interface BarChartData {
  label: string
  value: number
  color?: string
}

interface BarChartProps {
  data: BarChartData[]
  maxValue?: number
  className?: string
  title?: string
  showValues?: boolean
}

export default function BarChart({
  data,
  maxValue,
  className = '',
  title,
  showValues = true,
}: BarChartProps) {
  const calculatedMax = Math.max(...data.map((item) => item.value), 0)
  const max = maxValue || calculatedMax || 100

  const defaultColors = [
    '#0ea5e9', // primary-500
    '#22c55e', // success-500
    '#f59e0b', // warning-500
    '#ef4444', // error-500
    '#8b5cf6', // purple-500
    '#ec4899', // pink-500
  ]

  return (
    <div className={`${className}`}>
      {title && <h3 className="text-lg font-semibold text-slate-900 mb-4">{title}</h3>}
      <div className="space-y-3">
        {data.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">No data available</p>
        ) : (
          data.map((item, index) => {
            const percentage = max > 0 ? (item.value / max) * 100 : 0
            const color = item.color || defaultColors[index % defaultColors.length]

            return (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  {showValues && (
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  )}
                </div>
                <div className="w-full bg-slate-200 rounded-full h-6 overflow-hidden">
                  <div
                    className="h-full transition-all duration-500 ease-out rounded-full flex items-center justify-end pr-2"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: color,
                    }}
                    role="progressbar"
                    aria-valuenow={item.value}
                    aria-valuemin={0}
                    aria-valuemax={max}
                    aria-label={`${item.label}: ${item.value}`}
                  >
                    {showValues && percentage > 15 && (
                      <span className="text-xs font-semibold text-white">{item.value}</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
