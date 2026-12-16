import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState(''), [code, setCode] = useState(''), [sent, setSent] = useState(false), [err, setErr] = useState('');
  const nav = useNavigate(), [sp] = useSearchParams();
  const send = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email address');
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    if (error) setErr(error.message); else { setSent(true); setErr(''); }
  };
  const verify = async () => {
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    if (error) setErr(error.message); else nav(sp.get('next') || '/');
  };
  const input = 'w-full rounded border border-[#D8C7A3] bg-white p-3';
  return (
    <main className="mx-auto max-w-sm space-y-3 p-6 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Verify your email</h1>
      <input className={input} type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} disabled={sent} />
      {sent && <input className={input} inputMode="numeric" placeholder="Code from your email" value={code} onChange={e => setCode(e.target.value)} />}
      {err && <p className="text-sm text-red-700">{err}</p>}
      <button onClick={sent ? verify : send} className="w-full rounded bg-[#C9A96E] py-3 font-semibold text-[#1a1208]">{sent ? 'Verify and continue' : 'Send code'}</button>
    </main>
  );
}
