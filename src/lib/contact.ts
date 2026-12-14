import { z } from 'zod'

export const contactSchema = (t: (key: string) => string) =>
  z.object({
    name: z
      .string({ required_error: t('contact.errName') })
      .trim()
      .min(2, t('contact.errName')),
    email: z
      .string({ required_error: t('contact.errEmail') })
      .trim()
      .email(t('contact.errEmail')),
    message: z
      .string({ required_error: t('contact.errMessage') })
      .trim()
      .min(10, t('contact.errMessage')),
  })

export type ContactMessage = { name: string; email: string; message: string }
export type Sender = (message: ContactMessage) => Promise<void>

interface ContactEnv {
  VITE_FORMSPREE_ENDPOINT?: string
  VITE_EMAILJS_SERVICE_ID?: string
  VITE_EMAILJS_TEMPLATE_ID?: string
  VITE_EMAILJS_PUBLIC_KEY?: string
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) throw new Error(`Envio falhou (${res.status})`)
}

/** Formspree ou EmailJS conforme o .env; null quando nada está configurado. */
export function createSender(env: ContactEnv): Sender | null {
  const endpoint = env.VITE_FORMSPREE_ENDPOINT
  if (endpoint) return (message) => post(endpoint, message)
  const {
    VITE_EMAILJS_SERVICE_ID: service_id,
    VITE_EMAILJS_TEMPLATE_ID: template_id,
    VITE_EMAILJS_PUBLIC_KEY: user_id,
  } = env
  if (service_id && template_id && user_id)
    return (message) =>
      post('https://api.emailjs.com/api/v1.0/email/send', {
        service_id,
        template_id,
        user_id,
        template_params: message,
      })
  return null
}
