'use client'

import { useId, useRef, useState } from 'react'
import { DOMAINS } from '@/lib/domains-client'
import { GROUPS, searchGuides } from '@/lib/guide-search'

const groups = ['', ...GROUPS.map(g => g.label)]
const labels = new Map(GROUPS.flatMap(g => g.ids.map(id => [id, g.label] as const)))

export default function GuideFinder({ onOpen }: { onOpen: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const filters = useRef<HTMLDivElement>(null)
  const title = useId()
  const [active, setActive] = useState(false)
  const [term, setTerm] = useState('')
  const [group, setGroup] = useState('')
  const matches = searchGuides(DOMAINS, term).filter(d => !group || labels.get(d.id) === group)

  function open() {
    const dialog = modal.current
    if (!dialog || typeof dialog.showModal !== 'function') {
      window.location.assign('/guide')
      return
    }
    onOpen()
    setActive(true)
    setTerm('')
    setGroup('')
    dialog.showModal()
    if (filters.current) filters.current.scrollLeft = 0
    field.current?.focus()
  }

  return (
    <>
      <button type="button" className="lgd-search" onClick={open} aria-label="분야 검색" aria-haspopup="dialog">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.6"/><path d="M16 16l5 5"/>
        </svg>
      </button>
      <dialog ref={modal} onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.currentTarget.close()
          }
        }} className="lgd-finder" aria-labelledby={title}
        onClose={() => { setActive(false); setTerm(''); setGroup('') }}
        onClick={event => {
          if (event.target !== event.currentTarget) return
          const r = event.currentTarget.getBoundingClientRect()
          if (event.clientX < r.left || event.clientX > r.right ||
              event.clientY < r.top || event.clientY > r.bottom) event.currentTarget.close()
        }}>
        <div className="lgd-row">
          <h2 id={title}>분야별 가이드</h2>
          <button type="button" className="lgd-search" onClick={() => modal.current?.close()} aria-label="닫기">×</button>
        </div>
        <input ref={field} type="search" value={term} aria-label="법률 분야 검색" placeholder="월급이 밀려요, 중고거래 사기 등"
          autoComplete="off" maxLength={80} onChange={event => setTerm(event.currentTarget.value)} />
        <div className="lgd-groups" role="group" aria-label="분야 선택" ref={filters}>
          {groups.map(g => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g || '전체'}</button>)}
        </div>
        <div role="status">{matches.length}개 분야</div>
        <div key={group + '|' + term} className="lgd-matches">
          {active && matches.map(e => <a href={'/guide/' + e.id} key={e.id} onClick={() => modal.current?.close()}>
            <strong>{e.name}</strong><span>{labels.get(e.id)}</span>
          </a>)}
          {!matches.length && <div>
            <p>일치하는 분야가 없어요. 더 짧은 단어로 찾아보세요.</p>
            {group && <button type="button" className="min-h-11 text-brand-primary" onClick={() => setGroup('')}>전체 분야에서 검색</button>}
            <a href="/chat" onClick={() => modal.current?.close()}>상황 정리 시작하기</a>
          </div>}
        </div>
      </dialog>
    </>
  )
}
