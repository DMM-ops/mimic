'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Demo, type DemoStaat } from './demo';

let gedeeld: Demo | undefined;

/** Eén demo per browsertab, gedeeld door alle schermen. */
export function useDemo(): { demo: Demo; staat: DemoStaat } {
  const [demo] = useState(() => (gedeeld ??= new Demo()));
  const staat = useSyncExternalStore(demo.abonneer, demo.momentopname, demo.momentopname);
  useEffect(() => {
    demo.start();
    return () => demo.stop();
  }, [demo]);
  return { demo, staat };
}

/** Een tikkende 'nu' voor aftellers in de interface. */
export function useNu(demo: Demo, interval = 1000): number {
  const [nu, zetNu] = useState(() => demo.nu());
  useEffect(() => {
    const t = setInterval(() => zetNu(demo.nu()), interval);
    return () => clearInterval(t);
  }, [demo, interval]);
  return nu;
}
