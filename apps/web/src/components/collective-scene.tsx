'use client';

import Link from 'next/link';
import { ArrowUpRight, Asterisk, Clapperboard, Fingerprint, MoveUpRight } from 'lucide-react';
import { CometCard } from './ui/comet-card';
import type { Role } from '@/lib/types';

const captions = {
  creator: ['Your point of view.', 'Their next big idea.'],
  brand: ['Your next big idea.', 'The people to make it.'],
  manager: ['Different talents.', 'One great team.'],
};

export function CollectiveScene({ href = '/login?mode=signup', role = 'creator', compact = false }: { href?: string; role?: Role; compact?: boolean }) {
  return <CometCard className={`collective-scene ${compact ? 'scene-compact' : ''} scene-${role}`}>
    <Link className="scene-link" href={href} aria-label="Start your next collaboration">
      <div className="scene-grid" aria-hidden="true" />
      <div className="scene-top"><span><span className="scene-dot" /> THE COLLECTIVE</span><span>EST. 2026 ↗</span></div>
      <div className="scene-orbit" aria-hidden="true"><div className="sculpture-rings"><i /><i /><i /></div></div>
      <div className="scene-sticker"><Asterisk size={30} strokeWidth={1.5} /><span>BETTER<br />TOGETHER</span></div>
      <div className="scene-ticket"><Clapperboard size={18}/><span>A fresh brief.<br /><strong>A shared vision.</strong></span><MoveUpRight size={18}/></div>
      <div className="scene-title"><span>{captions[role][0]}</span><strong>{captions[role][1]}</strong></div>
      <div className="scene-footer"><span className="scene-members"><span>C</span><span>B</span><span>M</span></span><span>GOOD COMPANY.<br />GREAT POSSIBILITIES.</span><ArrowUpRight size={25} /></div>
      <Fingerprint className="scene-fingerprint" size={45} strokeWidth={1} aria-hidden="true" />
    </Link>
  </CometCard>;
}
