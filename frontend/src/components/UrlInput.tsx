import { useState } from 'react'
import type { ChangeEvent, FocusEvent } from 'react'
import { isValidUrl, normalizeUrl } from '../utils/validation'

interface UrlInputProps {
  value: string
  onChange: (value: string) => void
  onValidationChange?: (isValid: boolean) => void
  placeholder?: string
  label?: string
  required?: boolean
  errorMessage?: string
  className?: string
}

export default function UrlInput({
  value,
  onChange,
  onValidationChange,
  placeholder = 'https://example.com',
  label = 'Website URL',
  required = false,
  errorMessage = 'Please enter a valid URL (e.g., https://example.com)',
  className = '',
}: UrlInputProps) {
  const [isTouched, setIsTouched] = useState(false)
  const [isValid, setIsValid] = useState(true)
  const [localError, setLocalError] = useState('')

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) {
      if (required) {
        setLocalError('URL is required')
        return false
      }
      setLocalError('')
      return true
    }

    const normalized = normalizeUrl(url)
    const valid = isValidUrl(normalized)

    if (!valid) {
      setLocalError(errorMessage)
    } else {
      setLocalError('')
    }

    return valid
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    onChange(inputValue)

    if (isTouched) {
      const valid = validateUrl(inputValue)
      setIsValid(valid)
      onValidationChange?.(valid)
    }
  }

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    setIsTouched(true)
    const valid = validateUrl(e.target.value)
    setIsValid(valid)
    onValidationChange?.(valid)
  }

  const handleFocus = () => {
    // Clear error state when user starts typing again
    if (localError && isValidUrl(normalizeUrl(value))) {
      setLocalError('')
      setIsValid(true)
    }
  }

  const showError = isTouched && !isValid && localError

  return (
    <div className={className}>
      <label
        htmlFor="url-input"
        className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"
      >
        <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white w-7 h-7 rounded-lg flex items-center justify-center text-sm shadow-md">
          🔗
        </span>
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-label="required">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span className="text-xl" aria-hidden="true">
            🌐
          </span>
        </div>
        <input
          id="url-input"
          type="text"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          required={required}
          aria-invalid={!isValid && isTouched}
          aria-describedby={showError ? 'url-error' : undefined}
          className={`block w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 font-medium ${
            showError
              ? 'border-red-400 focus:ring-red-400 focus:border-red-400 bg-red-50'
              : 'border-indigo-200 focus:ring-indigo-400 focus:border-indigo-400 bg-gradient-to-r from-white to-indigo-50 hover:border-indigo-300'
          }`}
        />
      </div>
      {showError && (
        <p
          id="url-error"
          className="mt-2 text-sm bg-red-50 text-red-700 px-3 py-2 rounded-lg font-medium flex items-center gap-2"
          role="alert"
        >
          <span>⚠️</span> {localError}
        </p>
      )}
      {isValid && value && isTouched && (
        <p
          className="mt-2 text-sm bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg font-medium flex items-center gap-2"
          role="status"
        >
          <span>✅</span> Valid URL
        </p>
      )}
    </div>
  )
}
