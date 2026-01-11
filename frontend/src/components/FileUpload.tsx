import { useState, useRef } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { isValidHtmlFile } from '../utils/validation'

interface FileUploadProps {
  onFileSelect: (file: File | null) => void
  selectedFile: File | null
  maxSizeMB?: number
  label?: string
  accept?: string
  className?: string
}

export default function FileUpload({
  onFileSelect,
  selectedFile,
  maxSizeMB = 10,
  label = 'Upload HTML File',
  accept = '.html,.htm,.xhtml',
  className = '',
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!isValidHtmlFile(file)) {
      return 'Please upload a valid HTML file (.html, .htm, or .xhtml)'
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxSizeBytes) {
      return `File size must be less than ${maxSizeMB}MB`
    }

    return null
  }

  const handleFile = (file: File) => {
    const validationError = validateFile(file)

    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    onFileSelect(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div className={className}>
      <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
        <span className="text-lg">📁</span> {label}
      </label>

      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 scale-[1.02]'
            : error
              ? 'border-red-300 bg-gradient-to-br from-red-50 to-rose-50'
              : 'border-indigo-300 hover:border-indigo-500 bg-gradient-to-br from-slate-50 to-indigo-50 hover:from-indigo-50 hover:to-purple-50 hover:shadow-lg'
        }`}
        role="button"
        tabIndex={0}
        aria-label="Upload HTML file"
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleClick()
          }
        }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-200/30 to-transparent rounded-full blur-2xl" />
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          aria-label="File input"
        />

        {selectedFile ? (
          <div className="relative z-10 space-y-2">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-400 to-green-500 rounded-2xl flex items-center justify-center text-3xl text-white shadow-lg mb-3">
              📄
            </div>
            <p className="text-sm font-bold text-slate-900">{selectedFile.name}</p>
            <p className="text-xs text-slate-500 bg-slate-100 inline-block px-3 py-1 rounded-full">
              {formatFileSize(selectedFile.size)}
            </p>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                if (fileInputRef.current) {
                  fileInputRef.current.value = ''
                  onFileSelect(null)
                }
              }}
              className="mt-3 text-xs bg-gradient-to-r from-red-500 to-rose-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all"
            >
              ✕ Remove file
            </button>
          </div>
        ) : (
          <div className="relative z-10 space-y-3">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center text-3xl text-white shadow-lg mb-3">
              📤
            </div>
            <p className="text-sm text-slate-600">
              <span className="font-bold text-indigo-600 hover:text-indigo-700">
                Click to upload
              </span>{' '}
              or drag and drop
            </p>
            <p className="text-xs bg-indigo-100 text-indigo-700 inline-block px-3 py-1 rounded-full font-medium">
              HTML file (MAX. {maxSizeMB}MB)
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-2 text-sm text-error-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
