import type { ComparisonResult } from '../services/reportService'

interface ScoreComparisonProps {
  scoreChange: ComparisonResult['comparison']['scoreChange']
}

export function ScoreComparison({ scoreChange }: ScoreComparisonProps) {
  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600'
    if (change < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getChangeIcon = (change: number) => {
    if (change > 0) return '↑'
    if (change < 0) return '↓'
    return '='
  }

  const getChangeBg = (change: number) => {
    if (change > 0) return 'bg-green-50 border-green-200'
    if (change < 0) return 'bg-red-50 border-red-200'
    return 'bg-gray-50 border-gray-200'
  }

  const formatChange = (change: number) => {
    const sign = change > 0 ? '+' : ''
    return `${sign}${change.toFixed(1)}`
  }

  const scoreCategories = [
    { key: 'overall', label: 'Overall Score', value: scoreChange.overall },
    { key: 'contrast', label: 'Contrast', value: scoreChange.contrast },
    { key: 'aria', label: 'ARIA', value: scoreChange.aria },
    { key: 'keyboard', label: 'Keyboard', value: scoreChange.keyboard },
    { key: 'semantic', label: 'Semantic', value: scoreChange.semantic },
    { key: 'altText', label: 'Alt Text', value: scoreChange.altText },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {scoreCategories.map(category => (
        <div
          key={category.key}
          className={`p-4 rounded-lg border-2 ${getChangeBg(category.value)}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">{category.label}</span>
            <span className={`text-2xl font-bold ${getChangeColor(category.value)}`}>
              {getChangeIcon(category.value)}
            </span>
          </div>
          <div className={`text-3xl font-bold mt-2 ${getChangeColor(category.value)}`}>
            {formatChange(category.value)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {category.value > 0 && 'Improved'}
            {category.value < 0 && 'Declined'}
            {category.value === 0 && 'No change'}
          </div>
        </div>
      ))}
    </div>
  )
}
