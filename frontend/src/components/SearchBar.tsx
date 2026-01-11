import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  onClear?: () => void
}

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  onClear,
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Search is handled by onChange, no need for submit
  }

  const handleClear = () => {
    onChange('')
    onClear?.()
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <div className="w-8 h-8 bg-gradient-to-r from-[#141E30] to-[#3F5E96] rounded-lg flex items-center justify-center shadow-md">
            <svg
              className="h-4 w-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={`block w-full pl-14 pr-12 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 font-medium ${
            isFocused
              ? 'border-[#3F5E96] focus:ring-[#3F5E96] bg-gradient-to-r from-slate-50 to-blue-50 shadow-lg'
              : 'border-slate-200 focus:ring-indigo-400 bg-white hover:border-indigo-300'
          }`}
          aria-label="Search issues"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-red-500 focus:outline-none transition-colors"
            aria-label="Clear search"
          >
            <div className="w-7 h-7 bg-slate-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          </button>
        )}
      </div>
      {value && (
        <p className="mt-3 text-sm text-slate-500 bg-indigo-50 px-4 py-2 rounded-lg inline-block">
          🔍 Searching for: <span className="font-bold text-indigo-700">&ldquo;{value}&rdquo;</span>
        </p>
      )}
    </form>
  )
}
