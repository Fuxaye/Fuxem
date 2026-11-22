'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Flag } from 'lucide-react'

const REASONS = [
  { value: 'underage', label: 'Someone depicted may be under 18' },
  { value: 'non_consensual', label: 'Non-consensual or abusive content' },
  { value: 'copyright', label: 'Copyright complaint' },
  { value: 'other', label: 'Other safety issue' },
]

export default function PublicReportButton({
  videoId,
  videoTitle,
}: {
  videoId: string
  videoTitle: string
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('underage')
  const [details, setDetails] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [company, setCompany] = useState('')
  const [status, setStatus] = useState<'idle' | 'saving' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('saving')
    setMessage('')

    try {
      const response = await fetch('/api/public/content-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason,
          details,
          contactEmail,
          company,
          videoId,
          videoTitle,
          pageUrl: window.location.href,
        }),
      })
      const payload = (await response.json().catch(() => null)) as { error?: string } | null
      if (!response.ok) {
        throw new Error(payload?.error || 'Unable to submit this report.')
      }
      setStatus('sent')
      setMessage('Report received. If this involves a minor, also contact compliance@fuxem.com.')
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Unable to submit this report.')
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-10 items-center gap-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] transition hover:text-rose-200"
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        Report
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="presentation">
          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#120d16] p-5 text-left text-[var(--text-primary)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`report-${videoId}`}
          >
            <h3 id={`report-${videoId}`} className="text-lg font-semibold">
              Report this video
            </h3>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{videoTitle}</p>
            <label className="mt-4 block text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Reason
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm normal-case tracking-normal text-stone-100"
              >
                {REASONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3 block text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Details
              <textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                rows={4}
                className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm normal-case tracking-normal text-stone-100"
              />
            </label>
            <label className="mt-3 block text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Your email, optional
              <input
                type="email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm normal-case tracking-normal text-stone-100"
              />
            </label>
            <input
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            {message ? <p className="mt-3 text-sm text-stone-300">{message}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.12em] text-stone-300"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={status === 'saving' || status === 'sent'}
                className="rounded-lg bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-black disabled:opacity-60"
              >
                {status === 'saving' ? 'Sending' : 'Submit report'}
              </button>
            </div>
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              Or email <a className="underline" href="mailto:compliance@fuxem.com">compliance@fuxem.com</a>.
            </p>
          </form>
        </div>
      ) : null}
    </>
  )
}
