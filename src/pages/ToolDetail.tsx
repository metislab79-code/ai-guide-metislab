import { Link, useParams } from "react-router-dom";
import AudioPlayer from '../components/AudioPlayer';
import { ToolMark } from '../components/icons';
import { AskButton, BookmarkButton, Bullets, ExtLink, Notice, PromptBox, RelatedLinks, Section, ShareButton, VerifiedNote } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { TOOL_OPTION } from "../utils/qna";
import NotFound from "./NotFound";

export default function ToolDetail() {
  const { slug = '' } = useParams();
  const c = useContent();
  const t = c.toolById.get(slug);
  if (!t) return <NotFound />;

  const segments = [
    { text: `${t.name}. ${t.category}.` },
    { key: 'def', text: t.definition },
    { key: 'rec', text: `이런 분에게 추천해요. ${t.recommendedFor.join('. ')}` },
    { key: 'use', text: `이럴 때 사용하세요. ${t.useCases.join('. ')}` },
    { key: 'start', text: `시작하는 방법. ${t.gettingStarted.map((s, i) => `${i + 1}단계, ${s}`).join(' ')}` },
    { key: 'feat', text: `핵심 기능. ${t.keyFeatures.map((k) => `${k.name}. ${k.description}`).join(' ')}` },
    { key: 'steps', text: `단계별 사용법. ${t.usageSteps.map((s, i) => `${i + 1}단계, ${s}`).join(' ')}` },
    { key: 'work', text: `업무 활용 사례. ${t.workExamples.join('. ')}` },
    { key: 'plan', text: `무료 및 유료 제공 범위. ${t.planConditions}` },
    { key: 'care', text: `사용 시 주의사항. ${t.precautions.join('. ')}` },
  ];

  return (
    <article>
      <header className="detail-hero">
        <ToolMark name={t.name} id={t.id} size="lg" />
        <span className="badge mt-4">{t.category}</span>
        <h1 className="h-page mt-1.5">{t.name}</h1>
        <p className="mt-1.5 text-muted" data-tts="def">{t.definition}</p>
        <div className="action-row mb-0 mt-4">
          <BookmarkButton type="tool" id={t.id} title={t.name} />
          <ShareButton title={t.name} />
        </div>
      </header>
      <div className="mb-3"><AudioPlayer id={`tool-${t.id}`} segments={segments} /></div>

      {t.notice && <Notice kind="warn">{t.notice}</Notice>}

      {t.officialUrl ? (
        <div className="mb-3"><ExtLink href={t.officialUrl} className="btn btn-primary btn-lg">{t.name} 공식 서비스 바로가기</ExtLink></div>
      ) : (
        <Notice kind="warn">공식 서비스 주소를 확인하고 있어요. 확인되면 바로가기를 제공할게요.</Notice>
      )}

      <Section title="이런 분에게 추천해요" tts="rec"><Bullets items={t.recommendedFor} /></Section>
      <Section title="이럴 때 사용하세요" tts="use"><Bullets items={t.useCases} /></Section>
      <Section title="시작하는 방법" tts="start"><Bullets ordered items={t.gettingStarted} /></Section>
      <Section title="핵심 기능" tts="feat">
        <dl className="space-y-3">
          {t.keyFeatures.map((k) => (
            <div key={k.name}>
              <dt className="font-bold text-primary">{k.name}</dt>
              <dd>{k.description}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="단계별 사용법" tts="steps"><Bullets ordered items={t.usageSteps} /></Section>
      <Section title="업무 활용 사례" tts="work"><Bullets items={t.workExamples} /></Section>
      <Section title="프롬프트 예시">
        <p className="mb-3 text-sub text-muted">‘프롬프트 복사’를 누른 뒤 AI 입력창에 붙여 넣어 보세요.</p>
        <div className="space-y-3">
          {t.examplePrompts.map((p) => <PromptBox key={p.title} title={p.title} prompt={p.prompt} />)}
        </div>
      </Section>
      <Section title="무료 및 유료 제공 범위" tts="plan">
        <p>{t.planConditions}</p>
        <p className="mt-2 text-sub text-muted">계정, 요금제, 지역, 기기에 따라 쓸 수 있는 기능이 다를 수 있어요.</p>
        {t.pricingUrl && <div className="mt-3"><ExtLink href={t.pricingUrl}>공식 요금제 안내 보기</ExtLink></div>}
      </Section>
      {t.relatedMissionIds.length > 0 && (
        <Section title="관련 실습"><RelatedLinks refs={t.relatedMissionIds.map((id) => `mission:${id}`)} /></Section>
      )}
      {t.relatedConceptIds.length > 0 && (
        <Section title="관련 AI 용어"><RelatedLinks refs={t.relatedConceptIds.map((id) => `concept:${id}`)} /></Section>
      )}
      <Section title="사용 시 주의사항" tts="care"><Bullets items={t.precautions} /></Section>

      <Section title="관련 질문 및 답변">
        <p className="mb-3 text-muted">이 도구를 쓰다가 막히면 질문해 주세요. 다른 분들의 질문과 답변도 볼 수 있어요.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <AskButton type="tool" id={t.id} title={t.name} label="이 도구에 대해 질문하기" />
          <Link className="btn btn-ghost btn-lg" to={`/qna/questions?tool=${encodeURIComponent(TOOL_OPTION[t.id] ?? "")}`}>공개 질문 보기</Link>
        </div>
      </Section>

      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        {t.helpUrl && <ExtLink href={t.helpUrl}>공식 도움말</ExtLink>}
        {t.officialUrl && <ExtLink href={t.officialUrl} className="btn btn-primary btn-lg">공식 서비스 바로가기</ExtLink>}
      </div>
      <p className="mb-3 text-small text-muted">외부 서비스로 이동하면 해당 서비스의 이용약관과 개인정보 처리방침이 적용돼요.</p>
      <VerifiedNote date={t.lastVerifiedAt} status={t.reviewStatus} sources={t.sourceUrls} />
    </article>
  );
}
