import { trackEvent } from './measurement-page';

export type ReportSurface = 'chat_route' | 'diagnosis_route';
type PrintLocation = 'result' | 'preview' | 'bottom' | 'share' | 'fallback';
type ReportAction =
  | { name: 'diagnosis_report_preview'; location: 'result' }
  | { name: 'diagnosis_report_copy'; location: 'preview' }
  | { name: 'diagnosis_questions_copy'; location: 'result' }
  | { name: 'diagnosis_guide_click'; location: 'result' | 'preview' }
  | { name: 'diagnosis_print_request'; location: PrintLocation };

// 입력값·문서·추천 글 URL·결과 코드는 인자로 받지 않는다. DOM 이벤트도 그대로 넘기지 않는다.
export function reportAction(surface: ReportSurface, action: ReportAction) {
  trackEvent(action.name, { entry_surface: surface, action_location: action.location });
}

// 인쇄창 닫힘으로 저장 성공 여부를 판단할 수 없다. 사용자의 요청 한 번만 기록한다.
export function requestReportPrint(surface: ReportSurface, location: PrintLocation) {
  reportAction(surface, { name: 'diagnosis_print_request', location });
  window.print();
}

// 공공기관·긴급 지원 링크는 목적지로부터 진단 내용을 추론할 수 있다.
// 새 탭과 통화 등 브라우저의 기본 동작을 유지하고 문서의 자동 클릭 측정만 막는다.
export function keepSupportLinkPrivate(event: { stopPropagation(): void }) {
  event.stopPropagation();
}
