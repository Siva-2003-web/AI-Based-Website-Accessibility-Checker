import React from 'react'

interface ProfessionalLayoutProps {
  children: React.ReactNode
  title?: string
  description?: string
  backgroundVariant?: 'default' | 'gradient' | 'dark' | 'emerald' | 'amber' | 'rose' | 'purple' | 'ocean'
}

const sharedStyles = `
  @keyframes gradient-shift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px) translateX(0px) rotateZ(0deg); }
    25% { transform: translateY(-15px) translateX(8px) rotateZ(3deg); }
    50% { transform: translateY(-30px) translateX(-8px) rotateZ(-3deg); }
    75% { transform: translateY(-15px) translateX(8px) rotateZ(3deg); }
  }
  @keyframes pulse-scale {
    0%, 100% { transform: scale(1); opacity: 0.8; }
    50% { transform: scale(1.1); opacity: 1; }
  }
  @keyframes glow-pulse {
    0%, 100% { box-shadow: 0 0 20px rgba(79, 70, 229, 0.3), inset 0 0 20px rgba(79, 70, 229, 0.1); }
    50% { box-shadow: 0 0 40px rgba(79, 70, 229, 0.6), inset 0 0 30px rgba(79, 70, 229, 0.2); }
  }
  .animated-icon {
    animation: float 4s ease-in-out infinite;
  }
  .glow-box {
    background: linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(99, 102, 241, 0.1) 100%);
    border: 2px solid;
    border-image: linear-gradient(135deg, rgba(79, 70, 229, 0.3), rgba(168, 85, 247, 0.2)) 1;
    animation: glow-pulse 3s ease-in-out infinite;
  }
  .gradient-bg-default {
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  }
  .gradient-bg-premium {
    background: linear-gradient(-45deg, #001a4d, #003d99, #1a1a3d, #0d0d2b);
    background-size: 400% 400%;
    animation: gradient-shift 15s ease infinite;
  }
  .gradient-bg-emerald {
    background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%);
  }
  .gradient-bg-amber {
    background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fcd34d 100%);
  }
  .gradient-bg-rose {
    background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #fbcfe8 100%);
  }
  .gradient-bg-purple {
    background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 50%, #ddd6fe 100%);
  }
  .gradient-bg-ocean {
    background: linear-gradient(135deg, #141E30 0%, #243B55 50%, #3F5E96 100%);
  }
  .glass-effect {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
`

export function ProfessionalLayoutProvider() {
  return <style>{sharedStyles}</style>
}

export default function ProfessionalLayout({
  children,
  title,
  description,
  backgroundVariant = 'default',
}: ProfessionalLayoutProps) {
  const bgClasses = {
    default: 'bg-gradient-to-br from-slate-50 via-white to-blue-50',
    gradient: 'gradient-bg-premium',
    dark: 'bg-gradient-to-br from-slate-900 to-slate-800',
    emerald: 'gradient-bg-emerald',
    amber: 'gradient-bg-amber',
    rose: 'gradient-bg-rose',
    purple: 'gradient-bg-purple',
    ocean: 'gradient-bg-ocean',
  }

  return (
    <div className={`min-h-screen ${bgClasses[backgroundVariant]} relative overflow-hidden`}>
      {/* Animated background elements */}
      {backgroundVariant === 'gradient' && (
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-20 left-10 animated-icon text-5xl">✨</div>
          <div
            className="absolute top-32 right-20 animated-icon text-5xl"
            style={{ animationDelay: '0.5s' }}
          >
            🎯
          </div>
          <div
            className="absolute bottom-32 left-1/4 animated-icon text-5xl"
            style={{ animationDelay: '1s' }}
          >
            📊
          </div>
          <div
            className="absolute bottom-20 right-1/4 animated-icon text-5xl"
            style={{ animationDelay: '1.5s' }}
          >
            ⚡
          </div>
        </div>
      )}

      <div className="relative z-10">
        {/* Header with title */}
        {(title || description) && (
          <div className="py-12 px-4 sm:px-6 lg:px-8 text-center">
            {title && (
              <h1
                className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-4 ${
                  backgroundVariant === 'dark' ? 'text-white' : 'text-slate-900'
                }`}
              >
                {title}
              </h1>
            )}
            {description && (
              <p
                className={`text-lg max-w-2xl mx-auto ${
                  backgroundVariant === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {description}
              </p>
            )}
          </div>
        )}

        {/* Content */}
        {children}
      </div>
    </div>
  )
}

export function GradientBox({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={`glow-box rounded-xl p-6 sm:p-8 ${className}`}>{children}</div>
}

export function AnimatedIcon({
  icon,
  size = 'base',
}: {
  icon: string
  size?: 'sm' | 'base' | 'lg' | 'xl'
}) {
  const sizes = {
    sm: 'text-2xl',
    base: 'text-3xl',
    lg: 'text-5xl',
    xl: 'text-6xl',
  }

  return (
    <div className={`${sizes[size]} animated-icon inline-block`} role="img" aria-hidden="true">
      {icon}
    </div>
  )
}
