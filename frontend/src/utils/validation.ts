/**
 * Validates if a string is a valid URL
 */
export const isValidUrl = (urlString: string): boolean => {
  try {
    const url = new URL(urlString)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Normalizes a URL string (adds https:// if no protocol)
 */
export const normalizeUrl = (urlString: string): string => {
  const trimmed = urlString.trim()
  if (!trimmed) return trimmed

  try {
    // If it already has a protocol, validate and return
    const url = new URL(trimmed)
    return url.toString()
  } catch {
    // If no protocol, add https://
    if (!trimmed.match(/^https?:\/\//i)) {
      return `https://${trimmed}`
    }
    return trimmed
  }
}

/**
 * Validates if a file is an HTML file
 */
export const isValidHtmlFile = (file: File): boolean => {
  const validTypes = ['text/html', 'application/xhtml+xml']
  const validExtensions = ['.html', '.htm', '.xhtml']

  const hasValidType = validTypes.includes(file.type)
  const hasValidExtension = validExtensions.some(ext =>
    file.name.toLowerCase().endsWith(ext)
  )

  return hasValidType || hasValidExtension
}

/**
 * Gets file extension from filename
 */
export const getFileExtension = (filename: string): string => {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase()
}
