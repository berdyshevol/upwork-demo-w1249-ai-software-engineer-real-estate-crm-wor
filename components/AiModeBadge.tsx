'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { loadByok, PROVIDERS } from '@/lib/byok';

export default function AiModeBadge() {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const cfg = loadByok();
      const p = PROVIDERS.find((x) => x.id === cfg?.provider);
      setLabel(cfg ? `AI: your ${p?.label ?? 'test'} key` : 'AI: shared / rules');
    };
    update();
    window.addEventListener('byok-changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('byok-changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);
  if (!label) return null;
  return (
    <Link href="/settings" className="hidden text-xs text-slate-500 hover:text-bayou-700 sm:inline">
      {label}
    </Link>
  );
}
