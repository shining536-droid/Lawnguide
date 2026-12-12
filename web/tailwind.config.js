/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        navy: {
          50: '#f0f3f8',
          100: '#dce3ef',
          200: '#b8c7df',
          300: '#8da5c9',
          400: '#6383b3',
          500: '#3d5f96',
          600: '#2e4a78',
          700: '#1B2A4A',
          800: '#162240',
          900: '#111a33',
          950: '#0b1122',
        },
        // 2026-11 모바일 리디자인 토큰 (가이드/홈 카테고리 카드·헤더·하단 내비)
        // 2026-12-11 디자인 통일 확장: 차분한 파란색·흰 배경·옅은 하늘색 구역·진한 청색 버튼을 공통 토큰으로 관리.
        //   - primary: 주요 버튼(진한 청색). 흰 글씨 대비 7:1 이상 (AA/AAA)
        //   - sky/sky-line: 옅은 하늘색 구역과 그 테두리
        //   - ink: 제목·강조 본문(진한 남색), text: 일반 본문(진회색)
        brand: {
          navy: '#1B3155',
          accent: '#3165D8',
          surface: '#F7F9FC',
          line: '#E5EAF1',
          muted: '#5F6E82', // 제안값 #68778B 보다 한 단계 어둡게 — surface(#F7F9FC) 위 본문 4.5:1 AA 충족
          primary: { DEFAULT: '#1F5FAD', hover: '#184D8F', soft: '#E3EEFA' },
          sky: { DEFAULT: '#EEF5FC', line: '#D6E6F5' },
          ink: '#1B3155',
          text: '#243041',
        },
      },
      boxShadow: {
        // 절제된 그림자 (카드 공통)
        card: '0 1px 2px rgba(16, 36, 64, 0.04), 0 1px 3px rgba(16, 36, 64, 0.06)',
        'card-hover': '0 4px 12px rgba(16, 36, 64, 0.08)',
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
