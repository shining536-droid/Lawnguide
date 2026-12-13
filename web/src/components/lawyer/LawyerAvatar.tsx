/* eslint-disable @next/next/no-img-element */

/** 사용 승인을 받은 사진이 있을 때만 렌더링한다. */
export default function LawyerAvatar({
  name,
  photo,
  size = 'md',
}: {
  name: string;
  photo?: string;
  size?: 'md' | 'lg';
}) {
  if (!photo) return null;
  const box = size === 'lg' ? 'h-24 w-24 text-3xl md:h-32 md:w-32 md:text-4xl' : 'h-14 w-14 text-xl';
  return (
    <img
      src={photo}
      alt={`${name} 사진`}
      width={size === 'lg' ? 128 : 56}
      height={size === 'lg' ? 128 : 56}
      className={`${box} shrink-0 rounded-2xl border border-brand-line bg-slate-50 object-cover object-top`}
    />
  );
}
