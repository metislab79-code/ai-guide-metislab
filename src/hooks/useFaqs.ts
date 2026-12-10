import { useEffect, useState } from 'react';
import type { Faq } from '../types/content';
import { listRemoteFaqs } from '../services/qna';
import { KEYS, readStore, writeStore } from '../utils/storage';
import { useContent } from './useContent';

/**
 * FAQ 목록. 기본은 앱에 들어 있는 FAQ 파일이고,
 * 관리자가 DB에 FAQ를 등록했다면 그 내용을 우선 사용합니다(오프라인에서는 저장해 둔 사본 사용).
 */
export function useFaqs(): Faq[] {
  const { faqs } = useContent();
  const [remote, setRemote] = useState<Faq[] | null>(() => readStore<Faq[] | null>(KEYS.faqCache, null));
  useEffect(() => {
    let alive = true;
    listRemoteFaqs()
      .then((list) => {
        if (!alive || !list) return;
        setRemote(list);
        writeStore(KEYS.faqCache, list);
      })
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);
  return remote && remote.length > 0 ? remote : faqs;
}
