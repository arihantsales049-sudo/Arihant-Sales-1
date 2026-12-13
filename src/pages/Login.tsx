import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [phone, setPhone] = useState(''), [otp, setOtp] = useState(''), [sent, setSent] = useState(false), [err, setErr] = useState('');
  const nav = useNavigate(), [sp] = useSearchParams();
  const send = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr('Enter a valid 10-digit mobile number');
    const { error } = await supabase.auth.signInWithOtp({ phone: '+91' + phone });
    if (error) setErr(error.message); else { setSent(true); setErr(''); }
  };
  const verify = async () => {
    const { error } = await supabase.auth.verifyOtp({ phone: '+91' + phone, token: otp, type: 'sms' });
    if (error) setErr(error.message); else nav(sp.get('next') || '/');
  };
  const input = 'w-full rounded border border-[#D8C7A3] bg-white p-3';
  return (
    <main className="mx-auto max-w-sm space-y-3 p-6 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Verify your mobile</h1>
      <input className={input} inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={phone} onChange={e => setPhone(e.target.value)} disabled={sent} />
      {sent && <input className={input} inputMode="numeric" maxLength={6} placeholder="OTP from SMS" value={otp} onChange={e => setOtp(e.target.value)} />}
      {err && <p className="text-sm text-red-700">{err}</p>}
      <button onClick={sent ? verify : send} className="w-full rounded bg-[#C9A96E] py-3 font-semibold text-[#1a1208]">{sent ? 'Verify and continue' : 'Send OTP'}</button>
    </main>
  );
}
