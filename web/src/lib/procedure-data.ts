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
import type { DomainProcedure } from '@/data/procedure-data-generated';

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

/** 대화형은 등록한 절차만 전송한다. 공용 가이드의 기본 절차·기한은 포함하지 않는다. */
export function loadChatProcedureData(): Record<string, ChatProcedure> {
  const selected: Record<string, ChatProcedure> = {};
  for (const [key, id] of Object.entries(procedureIds)) {
    const domain = key.split(':')[0];
    const data = PROCEDURE_DATA[domain];
    const flow = data?.all_flows.find(item => item.id === id);
    if (!flow) continue;
    const entry = selected[domain] ??= { all_flows: [], agency_names: data.agency_names, source_urls: data.source_urls };
    if (!entry.all_flows.includes(flow)) entry.all_flows.push(flow);
  }
  return selected;
}
