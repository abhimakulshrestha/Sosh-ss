'use client';

import { Brand } from '@/components/brand';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="standalone">
    <Brand />
    <h1>A small interruption.</h1>
    <p>This room didn’t load. Your drafts, if any, are still in this browser.</p>
    <button className="button primary" type="button" onClick={reset}>Try again</button>
    <a href="/login" className="text-button">Return to sign in</a>
  </main>;
}
