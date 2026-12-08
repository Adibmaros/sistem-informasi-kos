export interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

export function useToast() {
  const toasts = useState<ToastItem[]>('app-toasts', () => [])

  function removeToast(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function showToast(message: string, type: ToastItem['type'] = 'success') {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    toasts.value.push({ id, message, type })
    setTimeout(() => removeToast(id), 3200)
  }

  return {
    toasts,
    showToast,
    removeToast
  }
}
