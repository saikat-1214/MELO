import { useEffect, useState } from 'react'

type Connection = 'checking' | 'connected' | 'unavailable'

const labels: Record<Connection, string> = {
  checking: 'Checking connection…',
  connected: 'API connected',
  unavailable: 'Connection failed. Start the backend and try again.',
}

export function App() {
  const [connection, setConnection] = useState<Connection>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 5000)

    async function checkHealth() {
      try {
        const response = await fetch('/api/v1/health', {
          signal: controller.signal,
          cache: 'no-store',
        })
        if (!response.ok || (await response.json())?.status !== 'ok') {
          throw new Error('Unexpected health response')
        }
        if (active) setConnection('connected')
      } catch {
        if (active) setConnection('unavailable')
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void checkHealth()
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [attempt])

  function retry() {
    setConnection('checking')
    setAttempt((previous) => previous + 1)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
      <header>
        <h1 className="wordmark">MELO</h1>
        <p className="mt-1 text-lg">Discover. Connect. Experience.</p>
      </header>
      <section aria-labelledby="api-heading" className="mt-9 rounded-2xl border border-[#d5dfd8] bg-white p-6">
        <h2 id="api-heading" className="text-xl font-semibold">Development connection</h2>
        <code className="mt-2 block text-sm">GET /api/v1/health</code>
        <p role="status" className="mt-6 font-medium">{labels[connection]}</p>
        <button type="button" onClick={retry} disabled={connection === 'checking'}
          className="mt-4 rounded-lg bg-[#146f4f] px-4 py-2.5 font-medium text-white hover:bg-[#10593f] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-60">
          Check again
        </button>
      </section>
    </main>
  )
}
