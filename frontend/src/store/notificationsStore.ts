import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type NotificationType = 'success' | 'error' | 'info'

interface Notification {
  id: string
  type: NotificationType
  message: string
  timestamp: number
}

interface NotificationsState {
  notifications: Notification[]
  add: (type: NotificationType, message: string) => void
  remove: (id: string) => void
  clear: () => void
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      add: (type, message) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const notif: Notification = { id, type, message, timestamp: Date.now() }
        set({ notifications: [notif, ...get().notifications].slice(0, 5) })
        // Auto-remove after 5 seconds
        setTimeout(() => get().remove(id), 5000)
      },
      remove: id => set({ notifications: get().notifications.filter(n => n.id !== id) }),
      clear: () => set({ notifications: [] }),
    }),
    {
      name: 'notifications-storage',
      partialize: state => ({ notifications: state.notifications.slice(0, 3) }),
    }
  )
)
