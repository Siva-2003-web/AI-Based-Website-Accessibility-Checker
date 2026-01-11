import Tooltip from './Tooltip'

interface TermTooltipProps {
  term: string
  description: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

export default function TermTooltip({ term, description, position = 'top' }: TermTooltipProps) {
  return (
    <Tooltip
      content={
        <div className="space-y-1">
          <p className="font-semibold">{term}</p>
          <p className="text-sm text-slate-100/90">{description}</p>
        </div>
      }
      position={position}
      className="inline-flex align-middle"
    >
      <span
        aria-label={`${term} help`}
        role="img"
        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold align-middle cursor-help"
      >
        ?
      </span>
    </Tooltip>
  )
}
