import { Link } from 'react-router-dom';
import { useOnline } from '../hooks/useOnline';
import { backendConfigured } from '../services/qna';
import { Notice } from './ui';

/** 질문·답변 서버를 쓸 수 없는 상황을 솔직하게 알려 줍니다. */
export default function BackendNotice() {
  const online = useOnline();
  if (!backendConfigured) {
    return (
      <Notice kind="warn">
        <p className="font-bold">질문·답변 기능이 아직 서버에 연결되지 않았어요.</p>
        <p>지금은 질문을 등록하거나 조회할 수 없어요. 자주 묻는 질문은 볼 수 있고, 급한 문의는 <Link className="link" to="/contact">이메일 문의</Link>를 이용해 주세요.</p>
      </Notice>
    );
  }
  if (!online) {
    return <Notice kind="warn">인터넷에 연결되어 있지 않아요. 질문 등록과 최신 답변 확인은 연결 후에 할 수 있어요.</Notice>;
  }
  return null;
}

export function useQnaAvailable() {
  const online = useOnline();
  return backendConfigured && online;
}
