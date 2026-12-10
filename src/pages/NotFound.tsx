import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card flex flex-col items-center gap-3 py-10 text-center" role="alert">
      <h1 className="h-page">페이지를 찾을 수 없어요</h1>
      <p className="text-muted">주소가 바뀌었거나 없는 페이지예요. 아래 버튼으로 이동해 보세요.</p>
      <Link to="/" className="btn btn-primary btn-lg">홈으로 가기</Link>
      <Link to="/search" className="btn btn-outline btn-lg">검색하기</Link>
    </div>
  );
}
