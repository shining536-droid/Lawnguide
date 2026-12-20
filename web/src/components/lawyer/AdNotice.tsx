import type { ReactNode } from 'react';
import { AD_REPORT_HREF } from '@/lib/ad-report';

export function AdReportLink() {
  return (
    <a href={AD_REPORT_HREF} className="lawyer-report">
      사칭·불법 상담 신고
      <span className="sr-only"> 이메일 작성</span>
    </a>
  );
}

export function AdFieldsNotice() {
  return <p>변호사가 선택한 광고 분야는 대한변협 등록 전문분야와 구분됩니다. 로앤가이드는 전문성을 평가하거나 특정 변호사를 추천하지 않습니다.</p>;
}

export function ConsultationNotice() {
  return (
    <p>
      <strong>상담은 변호사가 제공합니다.</strong>{' '}
      의뢰 관계는 이용자와 변호사 사이에서만 성립하며, 로앤가이드는 상담 내용에 책임을 지지 않습니다.
    </p>
  );
}

export function AdNotice({ children }: { children: ReactNode }) {
  return (
    <div className="lawyer-disclosure" role="note" aria-label="광고 및 상담 안내">
      <div className="lawyer-order">
        <strong>광고를 신청한 변호사만 표시합니다.</strong>
        {children}
      </div>
      <div className="lawyer-notice-body">
        <div>
          <p>기본 표시 순서는 방문마다 무작위입니다.</p>
          <AdFieldsNotice />
        </div>
        <div>
          <ConsultationNotice />
          <p>진단 답변과 결과는 전달되지 않습니다.</p>
        </div>
      </div>
    </div>
  );
}
