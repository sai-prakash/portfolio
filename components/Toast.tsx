'use client';
import { useEffect, useRef, useState } from 'react';

export default function Toast() {
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const show = (e: Event) => {
      setMsg(String((e as CustomEvent).detail));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(''), 4000);
    };
    window.addEventListener('sai:toast', show);
    return () => { window.removeEventListener('sai:toast', show); clearTimeout(timer.current); };
  }, []);
  return <div className="egg-toast" role="status" data-show={msg ? 'true' : 'false'}>{msg}</div>;
}
