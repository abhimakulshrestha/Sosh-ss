import Link from 'next/link';

export function Brand({ href = '/' }: { href?: string }) {
  return <Link href={href} className="wordmark" aria-label="SOSH’SS home"><img className="brand-mark" src="/brand-mark.svg?v=5" alt="" width={34} height={34} /><span>SOSH<span className="wordmark-suffix">’SS</span></span></Link>;
}
