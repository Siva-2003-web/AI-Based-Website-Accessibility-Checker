interface PieChartData {
  label: string
  value: number
  color: string
}

interface PieChartProps {
  data: PieChartData[]
  size?: number
  className?: string
  title?: string
}

export default function PieChart({ data, size = 200, className = '', title }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const center = size / 2
  const radius = size / 2 - 10

  let currentAngle = -90 // Start from top

  const calculatePath = (value: number, startAngle: number) => {
    const percentage = total > 0 ? value / total : 0
    const angle = (percentage * 360) / 100
    const endAngle = startAngle + angle

    const x1 = center + radius * Math.cos((startAngle * Math.PI) / 180)
    const y1 = center + radius * Math.sin((startAngle * Math.PI) / 180)
    const x2 = center + radius * Math.cos((endAngle * Math.PI) / 180)
    const y2 = center + radius * Math.sin((endAngle * Math.PI) / 180)

    const largeArcFlag = angle > 180 ? 1 : 0

    return `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`
  }

  const segments = data.map((item) => {
    const startAngle = currentAngle
    const percentage = total > 0 ? (item.value / total) * 100 : 0
    const angle = (percentage * 360) / 100
    currentAngle += angle

    return {
      ...item,
      path: calculatePath(item.value, startAngle),
      percentage: percentage.toFixed(1),
      startAngle,
      angle,
    }
  })

  return (
    <div className={`${className}`}>
      {title && <h3 className="text-lg font-semibold text-slate-900 mb-4 text-center">{title}</h3>}
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="flex-shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {segments.map((segment) => (
              <path
                key={segment.label}
                d={segment.path}
                fill={segment.color}
                stroke="white"
                strokeWidth="2"
                className="hover:opacity-80 transition-opacity cursor-pointer"
              >
                <title>
                  {segment.label}: {segment.value} ({segment.percentage}%)
                </title>
              </path>
            ))}
          </svg>
        </div>
        <div className="flex-1 space-y-2">
          {segments.map((segment) => (
            <div key={segment.label} className="flex items-center space-x-3">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: segment.color }}
                aria-hidden="true"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{segment.label}</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {segment.value} ({segment.percentage}%)
                  </span>
                </div>
              </div>
            </div>
          ))}
          {total === 0 && (
            <p className="text-sm text-slate-500 text-center py-4">No data available</p>
          )}
        </div>
      </div>
    </div>
  )
}
