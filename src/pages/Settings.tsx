import { Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Notice, PageHeader } from '../components/ui';
import { useInstall } from '../hooks/useInstall';
import { useSettings, type Settings as S } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { KEYS, LEARNING_KEYS, removeStore } from '../utils/storage';

function Choice<T extends string | number>({ legend, value, options, onChange }: { legend: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="card mb-3">
      <legend className="sr-only">{legend}</legend>
      <p aria-hidden className="h-section mb-2">{legend}</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <button key={String(o.value)} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
            className={`btn min-h-14 px-2 ${value === o.value ? 'btn-primary' : 'btn-ghost'}`}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Settings() {
  const [settings, update] = useSettings();
  const toast = useToast();
  const { canPrompt, standalone, isIOS, install } = useInstall();

  const resetLearning = () => {
    if (!window.confirm('북마크, 실습 완료 기록, 퀴즈 기록을 모두 지울까요? 지운 기록은 되돌릴 수 없어요.\n(나의 질문 조회 정보는 지워지지 않아요.)')) return;
    LEARNING_KEYS.forEach(removeStore);
    toast('학습 기록을 지웠어요.');
  };

  const replayOnboarding = () => {
    removeStore(KEYS.onboarded);
    toast('첫 방문 안내를 다시 보여 드릴게요.');
  };

  return (
    <>
      <PageHeader title="설정" description="설정은 이 기기에 저장돼요." />

      <Choice<S['fontSize']> legend="글자 크기" value={settings.fontSize} onChange={(v) => update({ fontSize: v })}
        options={[{ value: 'md', label: '보통' }, { value: 'lg', label: '크게' }, { value: 'xl', label: '아주 크게' }]} />
      <Choice<S['theme']> legend="화면 밝기" value={settings.theme} onChange={(v) => update({ theme: v })}
        options={[{ value: 'light', label: '밝게' }, { value: 'dark', label: '어둡게' }, { value: 'system', label: '기기 설정' }]} />
      <Choice<S['speechRate']> legend="음성 안내 속도" value={settings.speechRate} onChange={(v) => update({ speechRate: v })}
        options={[{ value: 0.8, label: '느리게' }, { value: 1, label: '보통' }, { value: 1.2, label: '빠르게' }]} />

      <section className="card mb-3" aria-labelledby="set-install">
        <h2 id="set-install" className="h-section mb-2">홈 화면에 추가</h2>
        {standalone ? (
          <p>이미 홈 화면 앱으로 사용하고 있어요.</p>
        ) : (
          <>
            <p className="mb-3 text-muted">홈 화면에 추가하면 앱처럼 바로 열 수 있고, 인터넷이 없어도 학습 내용을 볼 수 있어요.</p>
            {canPrompt && (
              <button className="btn btn-primary btn-lg mb-3" onClick={async () => toast((await install()) ? '홈 화면에 추가했어요.' : '추가를 취소했어요.')}>
                <Download size={20} aria-hidden />홈 화면에 추가하기
              </button>
            )}
            <ol className="list-decimal space-y-1 pl-5 text-sub">
              {isIOS ? (
                <>
                  <li>Safari 아래쪽의 ‘공유’ 버튼(네모에 화살표)을 누르세요.</li>
                  <li>‘홈 화면에 추가’를 누르세요.</li>
                  <li>오른쪽 위 ‘추가’를 누르면 끝나요.</li>
                </>
              ) : (
                <>
                  <li>브라우저 오른쪽 위(또는 아래)의 메뉴 버튼을 누르세요.</li>
                  <li>‘홈 화면에 추가’ 또는 ‘앱 설치’를 누르세요.</li>
                  <li>‘추가’ 또는 ‘설치’를 누르면 끝나요.</li>
                </>
              )}
            </ol>
            <p className="mt-2 text-small text-muted">카카오톡 등 앱 안에서 연 화면에서는 추가가 안 될 수 있어요. Chrome, 삼성 인터넷, Safari에서 열어 주세요.</p>
          </>
        )}
      </section>

      <section className="card mb-3" aria-labelledby="set-etc">
        <h2 id="set-etc" className="h-section mb-2">안내와 기록</h2>
        <div className="space-y-2">
          <button className="btn btn-ghost btn-lg" onClick={replayOnboarding}>첫 방문 안내 다시 보기</button>
          <Link to="/bookmarks" className="btn btn-ghost btn-lg">나의 북마크</Link>
          <Link to="/about" className="btn btn-ghost btn-lg">메티스랩 소개 · 이용 안내</Link>
          <button className="btn btn-lg border-2 border-bad bg-surface text-bad" onClick={resetLearning}>학습 기록 초기화</button>
        </div>
      </section>

      <Notice>
        북마크, 실습·퀴즈 기록, 설정은 이 기기의 브라우저에만 저장돼요. 브라우저 데이터를 지우면 기록도 함께 사라질 수 있어요.
        질문을 등록했다면 질문 번호와 보안 코드를 따로 보관해 주세요.
      </Notice>
    </>
  );
}
