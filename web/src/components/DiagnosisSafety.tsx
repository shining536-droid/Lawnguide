import { keepSupportLinkPrivate } from '@/lib/report-events';
import { safetyNotice } from '@/lib/diagnosis-guidance';

/** 입력이나 분석 이벤트 없이, 마지막 질문 전에도 도움을 받을 수 있게 한다. */
export default function DiagnosisSafety({ domain, victim, subtype }: {
  domain: string | null; victim: boolean; subtype?: string | null;
}) {
  const notice = safetyNotice(domain, victim, subtype);
  if (!notice) return null;
  return (
    <aside className="report-hide border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950" role="status">
      <p>{notice.text}</p>
      <div className="mt-1 flex flex-wrap gap-x-4 font-semibold">
        <a onClickCapture={keepSupportLinkPrivate} href="tel:112" className="py-1 underline">112 긴급 신고</a>
        {notice.support && <a onClickCapture={keepSupportLinkPrivate} href="tel:1366" className="py-1 underline">1366 상담 전화</a>}
      </div>
    </aside>
  );
}
