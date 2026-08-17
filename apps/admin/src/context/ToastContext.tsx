import { createContext, useContext, useRef, type ReactNode } from 'react'
import { Toast, type ToastMessage } from 'primereact/toast'

interface ToastContextValue {
  notify: (message: ToastMessage) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const toastRef = useRef<Toast>(null)

  function notify(message: ToastMessage) {
    toastRef.current?.show({ life: 4000, ...message })
  }

  return (
    <ToastContext.Provider value={{ notify }}>
      <Toast ref={toastRef} />
      {children}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast precisa estar dentro de ToastProvider.')
  }
  return context
}
