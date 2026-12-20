import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from '@/components/brand';
import { AboutStory } from '@/components/about-story';
export default function About() {
  return <main className="brand-page"><a className="skip-link" href="#brand-content">Skip to content</a><header className="brand-nav"><Brand /><nav aria-label="About navigation"><a href="#your-space">Find your space</a><Link href="/login" className="button secondary">Log in <ArrowUpRight size={15} /></Link></nav></header><div id="brand-content"><AboutStory /></div><footer className="brand-footer"><Brand /><p>Creativity is personal. Great work is collaborative.</p><Link href="/login">Join the creative circle <ArrowUpRight size={15} /></Link></footer></main>;
}
