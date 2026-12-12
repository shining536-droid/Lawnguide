/* eslint-disable @next/next/no-img-element */
import { initialOf } from '@/lib/lawyer-ads';

/**
 * 변호사 사진 또는 이니셜. 사진은 변호사가 제공·확인한 파일만(없으면 이니셜 — 임의 이미지 생성 금지).
 * next/image 를 쓰지 않는 이유: 광고주 사진은 소수·고정 크기라 최적화 이득이 작고, 외부 도메인 설정을 늘리지 않기 위해서다.
 */
export default function LawyerAvatar({
  name,
  photo,
  size = 'md',
}: {
  name: string;
  photo?: string;
  size?: 'md' | 'lg';
}) {
  // lg(상세 프로필 사진 자리): 모바일 96px · PC 128px. 사진이 없어도 같은 크기의 이니셜 상자를 두어 레이아웃을 유지한다
  const box = size === 'lg' ? 'h-24 w-24 text-3xl md:h-32 md:w-32 md:text-4xl' : 'h-14 w-14 text-xl';
  if (photo) {
    return (
      <img
        src={photo}
        alt={`${name} 사진`}
        width={size === 'lg' ? 128 : 56}
        height={size === 'lg' ? 128 : 56}
        className={`${box} shrink-0 rounded-2xl border border-brand-line object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${box} flex shrink-0 items-center justify-center rounded-2xl bg-brand-sky font-bold text-brand-primary`}
    >
      {initialOf(name)}
    </span>
  );
}
