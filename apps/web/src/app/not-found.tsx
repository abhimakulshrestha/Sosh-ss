import Link from 'next/link';
import { Brand } from '@/components/brand';

export default function NotFound() {
  return <main className="standalone">
    <Brand />
    <span className="eyebrow">A LITTLE OFF THE PATH</span>
    <h1>This room isn’t here.</h1>
    <p>The link may have changed. The door is still at the front.</p>
    <Link className="button primary" href="/">Back to SOSH’SS</Link>
  </main>;
}
