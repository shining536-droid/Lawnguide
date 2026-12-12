// 시각 장식 전용. 링크와 접근 가능한 이름은 홈에서 제공한다.
export function LawnGuideArtwork() {
  return (
    <div className="lg-art" aria-hidden="true"><i></i><i></i><i></i>
      <svg viewBox="0 0 580 420" fill="none"><g stroke="#fff" strokeWidth="1.5"><ellipse cx="284" cy="232" rx="303" ry="119" transform="rotate(-21 284 232)" strokeDasharray="3 6"/><ellipse cx="287" cy="233" rx="309" ry="129" transform="rotate(-21 287 233)" opacity=".68"/></g><g fill="#fff"><path d="M132 41q0 17 15 17-15 1-15 18-2-17-16-18 14 0 16-17M504 235q1 14 13 15-12 1-13 15-2-14-14-15 12-1 14-15"/></g><circle cx="487" cy="66" r="5" fill="#8eb6fa"/><circle cx="70" cy="278" r="4" fill="#8eb6fa"/></svg>
      <picture><source media="(max-width:760px)" srcSet="/lawnguide/art/hero-small.webp" /><img src="/lawnguide/art/hero.webp" width="1080" height="840" alt="" loading="eager" /></picture>
    </div>
  )
}

const topicIcons = {
  wage: 'work', dismissal: 'work', jeonse: 'home', fraud: 'wallet', divorce: 'rings',
  'traffic-accident': 'car', 'sex-crime': 'shield', assault: 'gavel', dui: 'paper'
} as const

export type TopicIconKey = keyof typeof topicIcons

export function hasTopicIcon(topic: string): topic is TopicIconKey {
  return Object.prototype.hasOwnProperty.call(topicIcons, topic)
}

export function TopicIcon({ topic }: { topic: TopicIconKey }) {
  return <img src={'/lawnguide/art/icon-' + topicIcons[topic] + '.webp'} width={84} height={84} alt="" />
}

export function Tick() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>
}

export function ReportIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16q0 2 2 2h12q2 0 2-2V8zM14 3v5h5M8 12h8M8 16h6"/></svg>
}
