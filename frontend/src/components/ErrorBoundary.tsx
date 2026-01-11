import { Component } from 'react'
import type { ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  message?: string
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message = error instanceof Error ? error.message : 'Unexpected error'
    return { hasError: true, message }
  }

  componentDidCatch(error: unknown, info: any) {
    console.error('UI Error Boundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-800 mb-2">Something went wrong</h2>
            <p className="text-red-700">{this.state.message}</p>
            <p className="text-sm text-red-600 mt-2">
              Try refreshing the page. If the problem persists, please report this issue.
            </p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
