import { useCallback } from 'react'
import { useToast } from './toast'

export function useCopy() {
  const { toast } = useToast()
  return useCallback(
    async (text: string, message = 'Enlace copiado') => {
      try {
        await navigator.clipboard.writeText(text)
        toast(message)
      } catch {
        // Fallback for non-secure contexts
        try {
          const ta = document.createElement('textarea')
          ta.value = text
          ta.style.position = 'fixed'
          ta.style.opacity = '0'
          document.body.appendChild(ta)
          ta.select()
          document.execCommand('copy')
          document.body.removeChild(ta)
          toast(message)
        } catch {
          toast('No se pudo copiar el enlace', 'error')
        }
      }
    },
    [toast],
  )
}

export function portalUrl(): string {
  return `${window.location.origin}/portal`
}

export function sessionUrl(treatmentId: string): string {
  return `${window.location.origin}/sesion/${treatmentId}`
}

export function whatsappUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '')
  const full = digits.startsWith('54') ? digits : `54${digits}`
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`
}
