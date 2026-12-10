import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

type Toast = { id: number; text: string; kind: 'ok' | 'bad' };
const Ctx = createContext<(text: string, kind?: 'ok' | 'bad') => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((text: string, kind: 'ok' | 'bad' = 'ok') => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), text, kind });
    timer.current = window.setTimeout(() => setToast(null), kind === 'bad' ? 5000 : 2800);
  }, []);

  useEffect(() => {
    const onErr = () => show('이 기기에 기록을 저장하지 못했어요. 브라우저 저장 공간이나 사생활 보호 모드를 확인해 주세요.', 'bad');
    window.addEventListener('aiguide:storage-error', onErr);
    return () => window.removeEventListener('aiguide:storage-error', onErr);
  }, [show]);

  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom,0px))] z-50 lg:bottom-8 flex justify-center px-4">
        {toast && (
          <div key={toast.id} className={`pop-in pointer-events-auto flex max-w-md items-start gap-2 rounded-2xl px-4 py-3 text-sub font-semibold shadow-[0_12px_40px_-8px_rgb(0_0_0/0.35)] ${toast.kind === 'ok' ? 'bg-ink text-bg' : 'bg-bad-soft text-bad'}`}>
            {toast.kind === 'ok' ? <CircleCheck className="mt-0.5 shrink-0" size={20} aria-hidden /> : <CircleAlert className="mt-0.5 shrink-0" size={20} aria-hidden />}
            <span>{toast.text}</span>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
