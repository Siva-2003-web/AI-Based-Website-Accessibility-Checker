import { useNotificationsStore } from '../store/notificationsStore'

export default function Notifications() {
  const { notifications, remove } = useNotificationsStore()

  if (notifications.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`min-w-[260px] max-w-sm rounded-lg shadow-lg border p-3 sm:p-4 text-sm sm:text-base flex items-start gap-3 ${
            n.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : n.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
          role="alert"
          aria-live={n.type === 'error' ? 'assertive' : 'polite'}
          aria-atomic="true"
        >
          <span aria-hidden="true">
            {n.type === 'success' ? '✅' : n.type === 'error' ? '⚠️' : 'ℹ️'}
          </span>
          <div className="flex-1">{n.message}</div>
          <button
            className="ml-2 text-slate-600 hover:text-slate-900"
            aria-label="Dismiss notification"
            onClick={() => remove(n.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
