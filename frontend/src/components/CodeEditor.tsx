import React, { useState, useCallback, useMemo } from 'react'
import type { AuditIssue } from '../types/audit'

interface CodeEditorProps {
  issue: AuditIssue
  className?: string
  showLineNumbers?: boolean
}

// Simple syntax highlighting for HTML/CSS/JS
const highlightCode = (code: string, language?: string): React.ReactElement[] => {
  if (!code) return [<span key="empty">No code</span>]

  const lang = language?.toLowerCase() || 'html'
  const lines = code.split('\n')

  const highlightLine = (line: string, lineIndex: number): React.ReactElement => {
    let highlighted = line

    if (lang === 'html' || lang === 'jsx' || lang === 'tsx') {
      // HTML/JSX highlighting
      highlighted = line
        // Tags
        .replace(
          /(&lt;|<)(\/?)(\w+)/g,
          '<span class="text-pink-400">$1$2</span><span class="text-blue-400">$3</span>'
        )
        // Closing tag bracket
        .replace(/(\/?&gt;|\/>|>)/g, '<span class="text-pink-400">$1</span>')
        // Attributes
        .replace(/\s([\w-]+)=/g, ' <span class="text-yellow-300">$1</span>=')
        // Attribute values
        .replace(/="([^"]*)"/g, '=<span class="text-green-400">"$1"</span>')
        // Comments
        .replace(
          /(&lt;!--|<!--)(.*)(--%gt;|-->)/g,
          '<span class="text-slate-500 italic">$1$2$3</span>'
        )
    } else if (lang === 'css') {
      // CSS highlighting
      highlighted = line
        // Selectors
        .replace(/^([.#\w\-[\]="'\s,]+)\s*\{/g, '<span class="text-yellow-300">$1</span>{')
        // Properties
        .replace(/([a-z-]+):/g, '<span class="text-blue-400">$1</span>:')
        // Values
        .replace(/:\s*([^;]+);/g, ': <span class="text-green-400">$1</span>;')
    } else if (lang === 'javascript' || lang === 'js' || lang === 'typescript' || lang === 'ts') {
      // JS/TS highlighting
      highlighted = line
        // Keywords
        .replace(
          /\b(const|let|var|function|return|if|else|for|while|class|import|export|from|default|async|await)\b/g,
          '<span class="text-purple-400">$1</span>'
        )
        // Strings
        .replace(/(['"`])([^'"`]*)\1/g, '<span class="text-green-400">$1$2$1</span>')
        // Numbers
        .replace(/\b(\d+)\b/g, '<span class="text-orange-400">$1</span>')
        // Comments
        .replace(/(\/\/.*)$/g, '<span class="text-slate-500 italic">$1</span>')
    }

    return <span key={lineIndex} dangerouslySetInnerHTML={{ __html: highlighted }} />
  }

  return lines.map((line, index) => (
    <div key={index} className="leading-6">
      {highlightLine(line, index)}
    </div>
  ))
}

// Calculate diff between two code strings
const calculateDiff = (
  before: string,
  after: string
): { type: 'same' | 'removed' | 'added'; content: string }[] => {
  const beforeLines = before.split('\n')
  const afterLines = after.split('\n')
  const diff: { type: 'same' | 'removed' | 'added'; content: string }[] = []

  // Simple line-by-line diff
  const maxLines = Math.max(beforeLines.length, afterLines.length)

  for (let i = 0; i < maxLines; i++) {
    const beforeLine = beforeLines[i]
    const afterLine = afterLines[i]

    if (beforeLine === undefined) {
      diff.push({ type: 'added', content: afterLine })
    } else if (afterLine === undefined) {
      diff.push({ type: 'removed', content: beforeLine })
    } else if (beforeLine === afterLine) {
      diff.push({ type: 'same', content: beforeLine })
    } else {
      diff.push({ type: 'removed', content: beforeLine })
      diff.push({ type: 'added', content: afterLine })
    }
  }

  return diff
}

type ViewMode = 'split' | 'unified' | 'before' | 'after'

export default function CodeEditor({
  issue,
  className = '',
  showLineNumbers = true,
}: CodeEditorProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('split')
  const [copied, setCopied] = useState<'before' | 'after' | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const { before, after, language } = issue.codeSnippet || {
    before: '',
    after: '',
    language: 'html',
  }

  const diff = useMemo(() => calculateDiff(before, after), [before, after])

  const handleCopy = useCallback(async (code: string, type: 'before' | 'after') => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }, [])

  const renderLineNumbers = (count: number, startLine?: number) => {
    const start = startLine || 1
    return (
      <div className="select-none text-right pr-3 border-r border-slate-700 text-slate-500 text-sm">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="leading-6">
            {start + i}
          </div>
        ))}
      </div>
    )
  }

  const renderCodeBlock = (
    code: string,
    title: string,
    type: 'before' | 'after',
    colorClass: string,
    headerColorClass: string
  ) => (
    <div className="flex-1 min-w-0">
      <div className={`flex items-center justify-between px-4 py-2 ${headerColorClass}`}>
        <span className="font-medium text-sm">{title}</span>
        <button
          onClick={() => handleCopy(code, type)}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs hover:bg-white/10 transition-colors"
          aria-label={`Copy ${title}`}
        >
          {copied === type ? (
            <>
              <svg
                className="w-4 h-4 text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <div className={`flex overflow-x-auto ${colorClass}`}>
        {showLineNumbers && renderLineNumbers(code.split('\n').length, issue.line)}
        <pre className="flex-1 p-4 text-sm overflow-x-auto">
          <code>{highlightCode(code, language)}</code>
        </pre>
      </div>
    </div>
  )

  const renderUnifiedDiff = () => (
    <div className="bg-slate-900 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <span className="font-medium text-sm text-white">Unified Diff</span>
        <button
          onClick={() => handleCopy(after, 'after')}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-300 hover:bg-slate-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          Copy Fixed Code
        </button>
      </div>
      <div className="overflow-x-auto">
        <pre className="p-4 text-sm">
          {diff.map((line, i) => (
            <div
              key={i}
              className={`leading-6 px-2 -mx-2 ${
                line.type === 'removed'
                  ? 'bg-red-900/30 text-red-300'
                  : line.type === 'added'
                    ? 'bg-green-900/30 text-green-300'
                    : 'text-slate-300'
              }`}
            >
              <span className="inline-block w-6 text-center opacity-50">
                {line.type === 'removed' ? '-' : line.type === 'added' ? '+' : ' '}
              </span>
              {highlightCode(line.content, language)}
            </div>
          ))}
        </pre>
      </div>
    </div>
  )

  if (!issue.codeSnippet) {
    return (
      <div className={`bg-slate-100 rounded-lg p-8 text-center text-slate-500 ${className}`}>
        <svg
          className="w-12 h-12 mx-auto mb-3 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
          />
        </svg>
        No code comparison available for this issue.
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-100 rounded-lg p-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-600">View:</span>
          <div className="flex bg-white rounded-lg p-1 shadow-sm">
            {(['split', 'unified', 'before', 'after'] as ViewMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  viewMode === mode
                    ? 'bg-primary-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {language && (
            <span className="px-2 py-1 bg-slate-200 rounded text-xs font-mono text-slate-600">
              {language.toUpperCase()}
            </span>
          )}
          {issue.line && <span className="text-sm text-slate-500">Line {issue.line}</span>}
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
              showPreview
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            Preview
          </button>
        </div>
      </div>

      {/* Code Display */}
      {viewMode === 'split' && (
        <div className="flex flex-col lg:flex-row gap-4">
          {renderCodeBlock(
            before,
            'Before (Current)',
            'before',
            'bg-slate-900 text-slate-100',
            'bg-red-900/50 text-red-200'
          )}
          {renderCodeBlock(
            after,
            'After (Fixed)',
            'after',
            'bg-slate-900 text-slate-100',
            'bg-green-900/50 text-green-200'
          )}
        </div>
      )}

      {viewMode === 'unified' && renderUnifiedDiff()}

      {viewMode === 'before' && (
        <div className="rounded-lg overflow-hidden">
          {renderCodeBlock(
            before,
            'Before (Current)',
            'before',
            'bg-slate-900 text-slate-100',
            'bg-red-900/50 text-red-200'
          )}
        </div>
      )}

      {viewMode === 'after' && (
        <div className="rounded-lg overflow-hidden">
          {renderCodeBlock(
            after,
            'After (Fixed)',
            'after',
            'bg-slate-900 text-slate-100',
            'bg-green-900/50 text-green-200'
          )}
        </div>
      )}

      {/* Live Preview */}
      {showPreview && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-100 border-b border-slate-200">
            <span className="font-medium text-sm text-slate-700">Live Preview</span>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                Before
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                After
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="p-4">
              <div className="text-xs text-red-500 mb-2 font-medium">Before</div>
              <div
                className="border border-red-200 rounded p-3 bg-red-50"
                dangerouslySetInnerHTML={{ __html: before }}
              />
            </div>
            <div className="p-4">
              <div className="text-xs text-green-500 mb-2 font-medium">After</div>
              <div
                className="border border-green-200 rounded p-3 bg-green-50"
                dangerouslySetInnerHTML={{ __html: after }}
              />
            </div>
          </div>
          <div className="px-4 py-2 bg-yellow-50 border-t border-yellow-200">
            <p className="text-xs text-yellow-700">
              ⚠️ Live preview renders HTML directly. Some elements may not display correctly in this
              context.
            </p>
          </div>
        </div>
      )}

      {/* Recommendation */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Recommendation</h4>
            <p className="text-sm text-blue-800">{issue.recommendation}</p>
          </div>
        </div>
      </div>

      {/* WCAG Reference */}
      {issue.wcagCriteria && (
        <div className="flex items-center gap-4 text-sm">
          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded font-medium">
            WCAG {issue.wcagLevel}
          </span>
          <span className="text-slate-600">{issue.wcagCriteria}</span>
          {issue.resources && issue.resources.length > 0 && (
            <a
              href={issue.resources[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 underline"
            >
              Learn more →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
