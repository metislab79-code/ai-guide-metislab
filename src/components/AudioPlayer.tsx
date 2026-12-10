import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useSpeech, type Segment } from '../hooks/useSpeech';
import { useToast } from '../hooks/useToast';

const RATES = [
  { value: 0.8, label: '느리게' },
  { value: 1, label: '보통' },
  { value: 1.2, label: '빠르게' },
] as const;

/** 음성 안내 버튼 묶음: 듣기 · 일시정지 · 다시 듣기(이어 듣기) · 정지 · 처음부터 듣기 */
export default function AudioPlayer({ id, segments, compact }: { id: string; segments: Segment[]; compact?: boolean }) {
  const speech = useSpeech();
  const [settings, update] = useSettings();
  const toast = useToast();
  const mine = speech.owner === id;
  const status = mine ? speech.status : 'idle';

  useEffect(() => {
    const onErr = () => toast('음성을 재생하지 못했어요. 글은 그대로 읽을 수 있어요.', 'bad');
    window.addEventListener('aiguide:speech-error', onErr);
    return () => window.removeEventListener('aiguide:speech-error', onErr);
  }, [toast]);

  if (!speech.supported) {
    return <p className="text-small text-muted">이 브라우저는 음성 안내를 지원하지 않아요. 글로 읽어 주세요.</p>;
  }

  const start = () => speech.speak(id, segments);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'rounded-3xl bg-surface p-3 shadow-card'}`} role="group" aria-label="음성 안내">
      {status === 'idle' && (
        <button type="button" className="btn btn-ghost rounded-full" onClick={start}>
          <Volume2 size={18} aria-hidden />
          듣기
        </button>
      )}
      {status === 'playing' && (
        <button type="button" className="btn btn-primary rounded-full" onClick={speech.pause}>
          <Pause size={18} aria-hidden />
          일시정지
        </button>
      )}
      {status === 'paused' && (
        <button type="button" className="btn btn-primary rounded-full" onClick={speech.resume}>
          <Play size={18} aria-hidden />
          다시 듣기
        </button>
      )}
      {status !== 'idle' && (
        <>
          <button type="button" className="btn btn-ghost rounded-full" onClick={speech.stop}>
            <Square size={16} aria-hidden />
            정지
          </button>
          <button type="button" className="btn btn-ghost rounded-full" onClick={start}>
            <RotateCcw size={16} aria-hidden />
            처음부터
          </button>
        </>
      )}
      {!compact && (
        <label className="ml-auto flex items-center gap-2 text-small text-muted">
          <span>속도</span>
          <select
            className="min-h-11 rounded-full bg-fill px-3 text-sub font-semibold text-ink"
            value={settings.speechRate}
            onChange={(e) => update({ speechRate: Number(e.target.value) as 0.8 | 1 | 1.2 })}
          >
            {RATES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
