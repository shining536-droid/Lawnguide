import { useCallback, useEffect, useRef } from 'react';
import { trackEvent } from './measurement-page';

type Surface = 'chat_route' | 'diagnosis_route';
type Step = 'question' | 'evidence';
type Event = 'question_view' | 'question_answer' | 'evidence_view' | 'evidence_skip' | 'evidence_submit';

/** 진단 1회에 각 질문 순번과 자료 단계별 최초 행동만 센다. 분기·답변·자료명은 전송하지 않는다. */
export function useDiagnosisEvents(surface: Surface, step: Step | null, ordinal: number) {
  const sent = useRef(new Set<string>());
  const reset = useCallback(() => sent.current.clear(), []);
  const emit = useCallback((event: Event) => {
    const question = event.startsWith('question_');
    const key = question ? event + ordinal : event === 'evidence_view' ? 'view' : 'decision';
    if (sent.current.has(key)) return;
    sent.current.add(key);
    trackEvent('diagnosis_' + event, {
      entry_surface: surface,
      ...(question ? { step_index: ordinal } : {}),
    });
  }, [ordinal, surface]);

  useEffect(() => {
    if (step) emit(step === 'question' ? 'question_view' : 'evidence_view');
  }, [step, emit]);

  const answer = useCallback((deferred = false) => {
    if (step === 'question') emit('question_answer');
    if (step === 'evidence') emit(deferred ? 'evidence_skip' : 'evidence_submit');
  }, [step, emit]);
  return { answer, reset };
}
