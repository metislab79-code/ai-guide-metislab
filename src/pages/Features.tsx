import { BookOpenCheck, Bot, FolderKanban, Plug, Telescope, type LucideIcon } from 'lucide-react';
import { toneOf } from '../components/icons';
import { PageHeader, RowLink } from '../components/ui';

const ICONS: LucideIcon[] = [Telescope, FolderKanban, Bot, Plug, BookOpenCheck];
const TONES = ['blue', 'violet', 'orange', 'teal', 'pink'];
import { contentPath, useContent } from '../hooks/useContent';

export default function Features() {
  const c = useContent();
  return (
    <>
      <PageHeader title="AI 공통 기능" description="서비스마다 이름은 달라도 비슷하게 쓰는 기능을 모았어요. 서비스별 차이도 비교해 보세요." />
      <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
        {c.features.map((f, i) => { const Icon = ICONS[i % ICONS.length]; return (
          <li key={f.id}>
            <RowLink
              to={contentPath('feature', f.id)}
              title={f.title}
              description={f.definition}
              badge={<span className="text-small font-semibold text-muted">{f.englishName}</span>}
              icon={<span aria-hidden className={`tile tone-${TONES[i] ?? toneOf(f.id)} tone-soft h-12 w-12`}><Icon size={24} /></span>}
            />
          </li>
        ); })}
      </ul>
    </>
  );
}
