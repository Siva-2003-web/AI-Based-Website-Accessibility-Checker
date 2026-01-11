import type { ReactNode } from 'react'
import { useState } from 'react'

interface TooltipProps {
  content: string | ReactNode
  children: ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
  trigger?: 'hover' | 'click'
}

export default function Tooltip({
  content,
  children,
  position = 'top',
  className = '',
  trigger = 'hover',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  }

  const arrowClasses = {
    top: 'top-full left-1/2 transform -translate-x-1/2 border-t-slate-900 border-t-8 border-x-transparent border-x-8',
    bottom:
      'bottom-full left-1/2 transform -translate-x-1/2 border-b-slate-900 border-b-8 border-x-transparent border-x-8',
    left: 'left-full top-1/2 transform -translate-y-1/2 border-l-slate-900 border-l-8 border-y-transparent border-y-8',
    right:
      'right-full top-1/2 transform -translate-y-1/2 border-r-slate-900 border-r-8 border-y-transparent border-y-8',
  }

  const handleMouseEnter = () => {
    if (trigger === 'hover') setIsVisible(true)
  }

  const handleMouseLeave = () => {
    if (trigger === 'hover') setIsVisible(false)
  }

  const handleClick = () => {
    if (trigger === 'click') setIsVisible(!isVisible)
  }

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={`absolute z-50 ${positionClasses[position]} px-4 py-3 text-sm text-white bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 rounded-xl shadow-2xl max-w-xs pointer-events-none border border-white/10`}
        >
          <div className={`absolute ${arrowClasses[position]}`} aria-hidden="true" />
          {typeof content === 'string' ? <p className="font-medium">{content}</p> : content}
        </div>
      )}
    </div>
  )
}
