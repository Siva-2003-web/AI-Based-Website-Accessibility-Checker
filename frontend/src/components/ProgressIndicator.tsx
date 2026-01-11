interface ProgressIndicatorProps {
  progress: number // 0-100
  status: 'idle' | 'scanning' | 'analyzing' | 'completed' | 'error'
  currentStep?: string
  steps?: Array<{ label: string; completed: boolean }>
  errorMessage?: string
  className?: string
}

const statusLabels = {
  idle: 'Ready to start',
  scanning: 'Scanning website',
  analyzing: 'Analyzing results',
  completed: 'Audit completed',
  error: 'Error occurred',
}

export default function ProgressIndicator({
  progress,
  status,
  currentStep,
  steps,
  errorMessage,
  className = '',
}: ProgressIndicatorProps) {
  const isActive = status === 'scanning' || status === 'analyzing'
  const isError = status === 'error'

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-white to-slate-50 border-2 border-indigo-200 rounded-2xl p-6 shadow-lg ${className}`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#3F5E96]/30 to-transparent rounded-full blur-2xl" />

      {/* Status Header */}
      <div className="relative z-10 flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          {isActive && (
            <div className="animate-spin bg-gradient-to-r from-[#141E30] to-[#3F5E96] rounded-xl p-2">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
          )}
          {status === 'completed' && (
            <div className="bg-gradient-to-r from-emerald-400 to-green-500 text-white rounded-xl p-2 shadow-md">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          )}
          {isError && (
            <div className="bg-gradient-to-r from-red-400 to-rose-500 text-white rounded-xl p-2 shadow-md">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-slate-900">{statusLabels[status]}</h3>
            {currentStep && (
              <p className="text-sm text-indigo-600 font-medium mt-1">{currentStep}</p>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black bg-gradient-to-r from-[#141E30] to-[#3F5E96] bg-clip-text text-transparent">
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative z-10 mb-4">
        <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden shadow-inner">
          <div
            className={`h-full transition-all duration-300 ease-out rounded-full ${
              isError
                ? 'bg-gradient-to-r from-red-400 to-rose-500'
                : status === 'completed'
                  ? 'bg-gradient-to-r from-emerald-400 to-green-500'
                  : 'bg-gradient-to-r from-[#141E30] to-[#3F5E96]'
            }`}
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress: ${progress}%`}
          />
        </div>
      </div>

      {/* Steps */}
      {steps && steps.length > 0 && (
        <div className="relative z-10 space-y-2 mt-4 bg-gradient-to-br from-slate-50 to-white rounded-xl p-4 border border-slate-200">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center space-x-3 text-sm">
              {step.completed ? (
                <div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center shadow-sm">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              ) : (
                <div
                  className="w-6 h-6 rounded-full border-2 border-slate-300 bg-white"
                  aria-hidden="true"
                />
              )}
              <span className={step.completed ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Error Message */}
      {isError && errorMessage && (
        <div className="relative z-10 mt-4 p-4 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-xl">
          <p className="text-sm text-red-800 font-medium flex items-center gap-2">
            <span className="text-lg">⚠️</span> {errorMessage}
          </p>
        </div>
      )}
    </div>
  )
}
