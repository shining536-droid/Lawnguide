import type { Metadata } from 'next';
import { CONTACT_EMAIL } from '@/lib/ad-report';

const title = '로앤가이드 변호사센터 | 변호사 등록 및 광고 안내';
const description = '로앤가이드 변호사 프로필 등록과 광고 게재 절차, 문의 방법을 안내합니다. 현재 회원가입은 준비 중입니다.';
const url = 'https://www.lawnguide.co.kr/lawyer-center';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: '로앤가이드', type: 'website' },
  robots: { index: false, follow: true },
};

const steps = [
  {
    icon: 'icon-shield',
    name: '본인확인',
    detail: '초대받은 변호사님이 카카오 또는 PASS 인증서로 본인확인을 진행합니다.',
  },
  {
    icon: 'icon-paper',
    name: '자격·소속 확인',
    detail: '운영자가 변호사 등록번호와 개업 상태, 소속 사무소를 확인하고 공식 연락처로 등록 의사를 확인합니다.',
  },
  {
    icon: 'icon-work',
    name: '시안 확인 및 게재',
    detail: '프로필, 상담 연락처와 게재 조건을 확인하고 동의하시면 최종 심사를 거쳐 광고로 게재합니다.',
  },
];

const questions = [
  ['지금 가입하거나 등록을 신청할 수 있나요?', '현재는 가입과 등록 신청을 받지 않습니다. 본인인증 준비가 끝나면 이 페이지에 가입 방법을 안내하겠습니다. 이메일 문의로 등록이 접수되지는 않습니다.'],
  ['광고 비용과 게재 기간은 어떻게 확인하나요?', '희망하는 분야와 게재 기간을 이메일로 알려 주세요. 게재 가능 여부와 비용은 개별 안내를 통해 확인하실 수 있습니다.'],
  ['이미 게재 중인 광고의 연락처를 바꾸려면 어떻게 하나요?', '문의 이메일로 변경할 항목만 알려 주세요. 운영자가 기존에 확인한 연락처로 변경 의사를 확인한 뒤 새 연락처를 검토합니다.'],
];

export default function LawyerCenterPage() {
  return (
    <div className="break-keep text-[#102341] tracking-tight">
      <section aria-labelledby="center-title" className="overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#f6faff] to-[#e6f0ff]">
        <div className="relative mx-auto flex w-[90%] max-w-[1060px] items-center justify-between gap-6 py-10 md:w-[89%] md:py-14 lg:py-16">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#dfeaff] px-3 py-1.5 text-sm font-bold text-[#164db2]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#2466dc]" />회원가입 준비 중
            </span>
            <h1 id="center-title" className="my-4 text-[36px] font-extrabold leading-tight tracking-[-.055em] md:text-[33px] lg:text-[44px] xl:text-[48px]">
              <span className="max-md:mb-1 max-md:block max-md:text-xl">로앤가이드</span>{' '}변호사센터
            </h1>
            <p className="text-lg font-semibold leading-relaxed tracking-[-.035em] lg:text-[21px]">변호사 프로필 등록과 광고 안내</p>
            <p className="mt-2 text-[15px] leading-7 text-slate-600 md:text-base">본인인증 준비가 끝날 때까지<br />회원가입과 등록 신청을 받지 않습니다.</p>
            <a href="#contact" className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#165be0] px-5 font-bold text-white hover:bg-blue-700 focus-visible:ring-4 focus-visible:ring-blue-300">
              등록·광고 문의하기
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3v14m-6-6 6 6 6-6" /></svg>
            </a>
          </div>
          <img src="/lawnguide/art/center-profile.svg" alt="" width="416" height="296" className="absolute right-0 top-9 w-[35%] max-w-[138px] shrink-0 md:static md:w-[39%] md:max-w-none" />
        </div>
      </section>

      <div className="mx-auto w-[90%] max-w-[1060px] py-10 md:w-[89%] md:py-14">
        <section aria-labelledby="registration">
          <h2 id="registration" className="text-2xl font-bold tracking-[-.045em] md:text-[28px]">등록 절차 안내</h2>
          <p className="mt-2 text-[15px] leading-6 text-slate-600 md:text-base">가입을 시작하면 아래 절차로 진행합니다.</p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon, name, detail }, index) => (
              <li key={name} className="rounded-2xl border border-slate-200 bg-white p-5 lg:p-7">
                <div className="flex items-center justify-between">
                  <img src={`/lawnguide/art/${icon}.webp`} alt="" width="56" height="56" className="-ml-1 h-12 w-12 object-contain md:h-14 md:w-14" />
                  <span className="text-sm font-bold tabular-nums text-blue-700">0{index + 1}</span>
                </div>
                <h3 className="mb-2 mt-3 text-lg font-bold tracking-[-.035em] lg:text-xl">{name}</h3>
                <p className="text-[15px] leading-[1.75] text-slate-600">{detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-10 grid items-start gap-9 md:mt-14 md:grid-cols-[2fr_3fr] lg:gap-14">
          <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="scroll-mt-24 rounded-2xl bg-[#eef5ff] p-6 focus-visible:outline-blue-500 lg:p-8">
            <h2 id="contact-title" className="text-[22px] font-bold tracking-[-.04em]">등록·광고 문의</h2>
            <p className="mt-2 text-[15px] leading-6 text-slate-600">게재 조건이나 기존 광고 수정에 대해 궁금한 점을 이메일로 보내 주세요.</p>
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('[로앤가이드] 변호사 등록 및 광고 문의')}`}
              className="mt-3 inline-flex min-h-11 max-w-full items-center gap-2 rounded font-bold text-blue-700 underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:ring-2">
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" className="shrink-0"><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m3 6 9 7 9-7" /></svg>
              {CONTACT_EMAIL}
            </a>
            <p className="mt-3 border-t border-blue-200 pt-4 text-sm leading-6 text-slate-600">주민등록번호, 신분증, 인증번호, 의뢰인 정보나 사건 자료는 보내지 마세요.</p>
          </section>
          <section aria-labelledby="center-faq">
            <h2 id="center-faq" className="mb-3 text-[22px] font-bold tracking-[-.04em]">자주 묻는 질문</h2>
            {questions.map(([question, answer]) => (
              <details key={question} className="group border-b border-slate-200">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold leading-6 hover:text-blue-700 [&::-webkit-details-marker]:hidden">
                  {question}
                  <svg className="shrink-0 text-slate-500 group-open:rotate-180" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m4 7 6 6 6-6" /></svg>
                </summary>
                <p className="pb-5 pr-3 text-[15px] leading-7 text-slate-600">{answer}</p>
              </details>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
