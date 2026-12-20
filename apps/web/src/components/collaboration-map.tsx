'use client';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Role } from '@/lib/types';
const stories = {
  brand: ['A brief worth making.', 'Post the requirement. Find a creator or an agency who understands it.'],
  manager: ['Good work travels.', 'Show work for any client—even one who has not joined SOSH’SS.'],
  creator: ['Your next collaboration.', 'Bring your work to brands, managers and agencies in one place.'],
} as const;
export function CollaborationMap({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState<Role>('brand');
  return <section className={`connection-map ${compact ? 'compact' : ''}`} aria-label="How the community connects">
    <div className="map-topline"><span>THE SOSH’SS NETWORK</span><span>01 — 03</span></div>
    <div className="map-stage"><svg viewBox="0 0 400 260" aria-hidden="true"><path d="M200 50 65 200h270L200 50" /><path d="M200 50v110M65 200l135-40 135 40" /></svg><span className="map-hub"><img src="/brand-mark.svg?v=5" width="52" height="52" alt="" /></span>
      {(['brand', 'manager', 'creator'] as const).map((role, index) => <button type="button" className={`map-node node-${role}`} aria-pressed={selected === role} key={role} onClick={() => setSelected(role)}><small>0{index + 1}</small><strong>{role === 'brand' ? 'Brands' : role === 'manager' ? 'Agencies' : 'Creators'}</strong><ArrowUpRight size={15} /></button>)}</div>
    <div className="map-caption" aria-live="polite"><strong>{stories[selected][0]}</strong><p>{stories[selected][1]}</p></div>
  </section>;
}
