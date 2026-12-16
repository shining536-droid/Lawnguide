/**
 * Procedure data accessors. Data is pre-generated at build time
 * (scripts/generate-procedure-data.mjs) into procedure-data-generated.ts.
 * Currently 25 domains covered (2026-04-26: 17 → 25, +assault·sex-crime·child-sex-crime·prostitution·drug-crime·dui·inheritance·sangga).
 * to avoid runtime fs.readFileSync of kb/ — that triggered Next.js File Tracing
 * to include the entire kb/ directory in the serverless bundle and exceed
 * the 250MB Vercel limit.
 *
 * 톤 안전장치 (CRITICAL): 결과화면에서 procedure 데이터를 보여줄 때는
 * 항상 "검토해볼 수 있습니다" / "확인할 수 있습니다" 같은 가능형으로 표시.
 * 단정형("받을 수 있습니다", "100% ~", "반드시") 금지. CLAUDE.md "결과화면 톤" 참조.
 */
import { procedureIds } from './diagnosis-guidance';
import { PROCEDURE_DATA } from '@/data/procedure-data-generated';
import type { DomainProcedure, ProcedureStep } from '@/data/procedure-data-generated';

export type {
  ProcedureStep,
  ProcedureFlow,
  RequiredDocCategory,
  KeyDeadline,
  DomainProcedure,
} from '@/data/procedure-data-generated';

export function loadProcedureForDomain(domain: string): DomainProcedure | null {
  return PROCEDURE_DATA[domain] ?? null;
}

export function loadAllProcedureData(): Record<string, DomainProcedure> {
  return PROCEDURE_DATA;
}

export type ChatProcedure = Pick<DomainProcedure, 'all_flows' | 'agency_names' | 'source_urls'>;

// 공용 절차 원문은 유지하고 진단 중 확인하지 못한 요건과 예외를 명시한다.
const chatSteps: Record<string, Record<number, Partial<ProcedureStep>>> = {
  'sangga-premium-recovery': {
    1: { description: '종료 전 6개월 동안 신규 임차인을 주선한 기록을 확인하세요. 임대인이 정당한 사유 없이 신규 계약을 확정적으로 거절했다면 실제 주선 없이도 청구가 가능한지 상담하세요.' },
    2: { description: '현저히 높은 차임 요구, 정당한 사유 없는 거절 등 방해 정황과 권리금 보호의 적용 제외 사유를 확인하세요.' },
    3: { description: '조정이나 서면 청구를 검토하되 내용증명 발송만으로 시효 문제가 해결된다고 보지 마세요.' },
    4: { description: '회수 방해로 인한 손해와 권리금 약정, 종료 당시 평가액을 준비하세요. 시효가 임박했다면 바로 상담하세요.' },
  },
  'sangga-renewal-rejection': {
    1: { description: '갱신 요구가 기간 안에 도달했는지 확인하세요. 내용증명 등으로 기록을 남겨 두세요.' },
    2: { description: '연체액이 3기 차임액에 이른 사실 등 법정 거절 사유와 갱신요구권 행사 가능 기간을 확인하세요.' },
    3: { description: '임대차분쟁조정을 검토하세요. 계약 종료 후 보증금을 받지 못했다면 환산보증금 기준과 임차권등기명령 적용 여부를 확인하세요.' },
    4: { description: '환산보증금 기준을 넘는 경우에도 갱신요구권이 적용될 수 있습니다. 계약 및 갱신 날짜를 확인하세요.', deadline: '원칙적으로 총 10년 이내. 최초 계약·갱신 시점에 따른 경과 규정 확인' },
  },
  'csa-overall-flow': {
    4: { description: '집행권원의 종류, 미지급 횟수와 소득 형태에 따라 이행명령, 직접지급명령, 압류 등 가능한 절차를 확인하세요.' },
    5: { description: '운전면허 정지 요청, 출국금지 요청, 명단 공개는 각각 요건과 절차가 다릅니다. 양육비이행관리원에 해당 여부를 문의하세요.' },
  },
  'noise-pre-mediation': {
    2: { description: '층간소음이웃사이센터(1661-2642)에 상담 대상과 방문·측정 가능 일정을 문의하세요.', deadline: undefined },
  },
};

/** 대화형은 등록한 절차만 전송한다. 공용 가이드의 기본 절차·기한은 포함하지 않는다. */
export function loadChatProcedureData(): Record<string, ChatProcedure> {
  const selected: Record<string, ChatProcedure> = {};
  for (const [key, id] of Object.entries(procedureIds)) {
    const domain = key.split(':')[0];
    const data = PROCEDURE_DATA[domain];
    const flow = data?.all_flows.find(item => item.id === id);
    if (!flow) continue;
    const entry = selected[domain] ??= { all_flows: [], agency_names: data.agency_names, source_urls: data.source_urls };
    if (entry.all_flows.some(item => item.id === id)) continue;
    entry.all_flows.push({ ...flow, steps: flow.steps.map(step => ({ ...step, ...chatSteps[id]?.[step.step] })) });
  }
  return selected;
}
