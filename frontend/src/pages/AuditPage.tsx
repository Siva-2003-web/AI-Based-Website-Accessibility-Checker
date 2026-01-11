import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { UrlInput, FileUpload, OptionsSelector, ScanButton, ExpandableSection } from '../components'
import ProgressIndicator from '../components/ProgressIndicator'
import ProfessionalLayout, { GradientBox, AnimatedIcon } from '../components/ProfessionalLayout'
import type { AuditDepth, StandardsLevel } from '../components'
import { useAuditStore } from '../store'

export default function AuditPage() {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [isUrlValid, setIsUrlValid] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [auditDepth, setAuditDepth] = useState<AuditDepth>('standard')
  const [standardsLevel, setStandardsLevel] = useState<StandardsLevel>('wcag21aa')

  const auditStore = useAuditStore()
  // Use store progress
  const progress = auditStore.progress

  const isScanning =
    auditStore.status === 'submitting' ||
    auditStore.status === 'queued' ||
    auditStore.status === 'running'

  const scanStatus: 'idle' | 'scanning' | 'analyzing' | 'completed' | 'error' =
    auditStore.status === 'completed'
      ? 'completed'
      : auditStore.status === 'error'
        ? 'error'
        : auditStore.status === 'running' ||
            auditStore.status === 'queued' ||
            auditStore.status === 'submitting'
          ? 'scanning'
          : 'idle'

  // Initialize scan steps - simplified for now as backend gives overall progress
  const scanSteps = useMemo(
    () => [
      {
        label: 'Initializing scan',
        completed: progress > 10,
      },
      {
        label: 'Analyzing Content',
        completed: progress > 40,
      },
      {
        label: 'Checking WCAG compliance',
        completed: progress > 70,
      },
      {
        label: 'Generating Report',
        completed: progress === 100,
      },
    ],
    [progress]
  )

  // Polling effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>

    if (
      auditStore.currentAuditId &&
      (auditStore.status === 'queued' || auditStore.status === 'running')
    ) {
      interval = setInterval(async () => {
        await auditStore.pollStatus(auditStore.currentAuditId!)
      }, 5000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [auditStore.currentAuditId, auditStore.status, auditStore]) // Included auditStore

  // Redirect to results page when audit completes
  useEffect(() => {
    if (auditStore.status === 'completed' && auditStore.lastResult) {
      // Small delay to show completion message before redirect
      const timer = setTimeout(() => {
        navigate('/results')
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [auditStore.status, auditStore.lastResult, navigate])

  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl)
    if (newUrl) {
      setSelectedFile(null)
    }
  }

  const handleScan = async () => {
    const errors: string[] = []

    // Validation checks
    if (!selectedFile && !url.trim()) {
      errors.push('Please enter a URL or upload an HTML file')
    }

    if (url.trim() && !isUrlValid) {
      errors.push('Please enter a valid URL (e.g., https://example.com)')
    }

    if (errors.length > 0) {
      // Set error in store to display
      auditStore.setError(errors.join(', '))
      return
    }

    // Clear previous errors
    auditStore.setError(undefined)

    try {
      if (selectedFile) {
        await auditStore.submitFile(selectedFile, {
          standardsLevel,
          auditDepth,
        })
      } else {
        await auditStore.submitUrl(url, {
          standardsLevel,
          auditDepth,
        })
      }
    } catch (err) {
      console.error('Submission failed', err)
    }
  }

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file)
    if (file) {
      setUrl('')
      setIsUrlValid(false)
    }
  }

  const canScan = (isUrlValid || selectedFile) && !isScanning && auditStore.status !== 'completed'

  // Show completion message before redirect
  if (auditStore.lastResult && auditStore.status === 'completed') {
    return (
      <ProfessionalLayout
        title="🔍 Accessibility Audit"
        description="Enter a URL or upload an HTML file to start auditing for accessibility issues"
        backgroundVariant="ocean"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="max-w-4xl mx-auto">
            <GradientBox>
              <div className="text-center py-8">
                <div className="text-6xl mb-4 animate-bounce">✅</div>
                <h3 className="text-2xl font-bold text-green-700 mb-2">
                  Audit Completed Successfully!
                </h3>
                <p className="text-slate-600 mb-4">
                  • Report automatically saved to History
                  <br />
                  • JSON file downloaded to your device
                  <br />• Redirecting to results page...
                </p>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-ping delay-75"></div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-ping delay-150"></div>
                </div>
              </div>
            </GradientBox>
          </div>
        </div>
      </ProfessionalLayout>
    )
  }

  return (
    <ProfessionalLayout
      title="🔍 Accessibility Audit"
      description="Enter a URL or upload an HTML file to start auditing for accessibility issues"
      backgroundVariant="ocean"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          <GradientBox className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                <AnimatedIcon icon="🌐" size="base" />
                Enter Website URL
              </h2>
              <UrlInput
                value={url}
                onChange={handleUrlChange}
                onValidationChange={setIsUrlValid}
                placeholder="https://example.com"
                label="Website URL"
                required={!selectedFile}
              />
            </div>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-500 font-medium">
                  OR
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                <AnimatedIcon icon="📤" size="base" />
                Upload HTML File
              </h2>
              <FileUpload
                selectedFile={selectedFile}
                onFileSelect={handleFileSelect}
                maxSizeMB={10}
              />
            </div>
          </GradientBox>

          {auditStore.error && (
            <GradientBox className="bg-red-50 border border-red-200">
              <p className="text-sm text-red-800">⚠️ {auditStore.error}</p>
            </GradientBox>
          )}

          <ExpandableSection
            title="⚙️ Audit Configuration"
            defaultExpanded={false}
            icon="⚙️"
            className="mt-4 sm:mt-6"
          >
            <OptionsSelector
              auditDepth={auditDepth}
              standardsLevel={standardsLevel}
              onAuditDepthChange={setAuditDepth}
              onStandardsLevelChange={setStandardsLevel}
            />
          </ExpandableSection>

          <GradientBox>
            <ScanButton
              onClick={handleScan}
              isLoading={isScanning}
              disabled={!canScan}
              size="lg"
              className="w-full min-h-[48px] touch-manipulation"
            >
              🚀 Start Accessibility Audit
            </ScanButton>
          </GradientBox>

          {(isScanning || auditStore.status === 'queued') && (
            <GradientBox>
              <ProgressIndicator
                progress={progress}
                status={scanStatus}
                currentStep={
                  auditStore.status === 'queued' ? 'Waiting in queue...' : 'Running audit...'
                }
                steps={scanSteps}
                errorMessage={auditStore.error || undefined}
              />
            </GradientBox>
          )}
        </div>
      </div>
    </ProfessionalLayout>
  )
}
