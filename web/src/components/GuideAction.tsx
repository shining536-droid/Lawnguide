import type { SpokePage } from '@/data/spoke-pages';
import CtaButton from './CtaButton';

type Props = {
  page: Pick<SpokePage, 'domain' | 'slug' | 'cta'>;
  position: 'mid' | 'bottom';
};

// 중간은 분야별 질문, 마지막은 해당 분야의 대화형 진단이다.
export default function GuideAction({ page, position }: Props) {
  const mid = position === 'mid';
  return (
    <aside
      aria-label={mid ? '단계별 상황 정리' : 'AI 무료 법률진단'}
      className={mid
        ? 'mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6'
        : 'rounded-2xl bg-[#102e57] p-6 text-white sm:p-8'}
    >
      <p className="break-keep text-lg font-bold leading-snug">
        {mid ? '내 경우에는 무엇을 준비해야 할까요?' : '내 상황에 맞는 다음 단계가 궁금한가요?'}
      </p>
      <p className={`mt-2 break-keep text-sm leading-relaxed ${mid ? 'text-slate-600' : 'text-blue-100'}`}>
        {mid ? '해당하는 항목을 고르면 확인할 내용과 준비 자료를 정리해 드려요.' :
          'AI 도우미의 질문에 답하면서 필요한 절차와 도움받을 곳을 확인하세요.'}
      </p>
      <CtaButton
        href={mid ? `/diagnosis/${page.domain}` : page.cta.link}
        ctaType={mid ? 'mid_diagnosis' : 'bottom_diagnosis'}
        ctaLocation={mid ? 'guide_mid' : 'guide_bottom'}
        pageSlug={page.slug}
        pageDomain={page.domain}
        className={`mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-3 text-center text-[15px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto ${mid
          ? 'bg-[#165be0] text-white hover:bg-blue-700'
          : 'bg-white text-[#164fb8] hover:bg-blue-50'}`}
      >
        {mid ? '질문에 답하고 상황 정리하기' : page.cta.text}
      </CtaButton>
    </aside>
  );
}
