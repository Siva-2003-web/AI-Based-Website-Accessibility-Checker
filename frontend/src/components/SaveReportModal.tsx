import { useState } from 'react'
import Modal from './Modal'
import { useReportHistoryStore } from '../store'
import { useNotificationsStore } from '../store/notificationsStore'

interface SaveReportModalProps {
  isOpen: boolean
  onClose: () => void
  auditId: string
  defaultTitle?: string
  defaultUrl?: string
  onSaved?: () => void
}

export function SaveReportModal({
  isOpen,
  onClose,
  auditId,
  defaultTitle,
  defaultUrl,
  onSaved,
}: SaveReportModalProps) {
  const [title, setTitle] = useState(defaultTitle || '')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { saveReport } = useReportHistoryStore()
  const { add } = useNotificationsStore()

  const handleAddTag = () => {
    const tag = tagInput.trim()
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove))
  }

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Please enter a title')
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      await saveReport(auditId, {
        title: title.trim(),
        description: description.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
      })
      add('success', 'Report saved successfully')
      if (onSaved) onSaved()
      onClose()
      // Reset form
      setTitle('')
      setDescription('')
      setTags([])
      setTagInput('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save report')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save Report">
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="report-title" className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            id="report-title"
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g., Homepage Audit - March 2024"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isSaving}
          />
        </div>

        {defaultUrl && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
              {defaultUrl}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="report-description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description
          </label>
          <textarea
            id="report-description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Add notes about this audit..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            disabled={isSaving}
          />
        </div>

        <div>
          <label htmlFor="report-tags" className="block text-sm font-medium text-gray-700 mb-1">
            Tags
          </label>
          <div className="flex gap-2 mb-2">
            <input
              id="report-tags"
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyPress={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddTag()
                }
              }}
              placeholder="Add tags (press Enter)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isSaving}
            />
            <button
              type="button"
              onClick={handleAddTag}
              disabled={isSaving || !tagInput.trim()}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    disabled={isSaving}
                    className="hover:text-blue-900"
                    aria-label={`Remove ${tag}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !title.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save Report'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
