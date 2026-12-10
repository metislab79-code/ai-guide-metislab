import { Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Notice } from '../components/ui';
import { signIn } from '../services/admin';
import { errorMessage, QnaError } from '../services/supabase';

export default function AdminLogin({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await signIn(email.trim(), password);
      onDone();
    } catch (err) {
      setError(err instanceof QnaError && err.code === 'invalid' ? '이메일 또는 비밀번호가 맞지 않습니다.' : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-8 max-w-md space-y-4">
      <h1 className="h-page flex items-center gap-2"><Lock className="text-primary" aria-hidden />관리자 로그인</h1>
      <p className="text-sub text-muted">메티스랩 운영자 전용 화면입니다. 교육생은 로그인할 필요가 없습니다.</p>
      <div>
        <label className="label" htmlFor="ad-email">이메일</label>
        <input id="ad-email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="ad-pw">비밀번호</label>
        <input id="ad-pw" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && <Notice kind="bad">{error}</Notice>}
      <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>{busy ? '확인하고 있습니다…' : '로그인'}</button>
    </form>
  );
}
