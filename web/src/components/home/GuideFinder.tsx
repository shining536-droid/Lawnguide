'use client'

import { useId, useRef, useState } from 'react'
import { DOMAINS } from '@/lib/domains-client'
import { GROUPS, SEARCH_KEYWORDS } from '@/lib/guide-search'

const entries = DOMAINS.map(({ id, name, description }) => ({
  href: '/guide/' + id,
  name,
  group: GROUPS.find(g => g.ids.includes(id))?.label ?? '기타',
  aliases: description + ' ' + (SEARCH_KEYWORDS[id] ?? ''),
}))

const groups = ['', ...Array.from(new Set(entries.map(item => item.group)))]
const clean = (s: string) => s.toLowerCase().replace(/[\s·]/g, '').replace(/전세금/g, '보증금')

export default function GuideFinder({ onOpen }: { onOpen: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const filters = useRef<HTMLDivElement>(null)
  const title = useId()
  const [active, setActive] = useState(false)
  const [term, setTerm] = useState('')
  const [group, setGroup] = useState('')
  const query = clean(term)
  const matches = entries.filter(e => (!group || e.group === group) &&
    clean([e.name, e.aliases, e.group].join(' ')).includes(query))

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
        <input ref={field} type="search" value={term} aria-label="법률 분야 검색" placeholder="월급, 보증금, 사고 등으로 검색"
          autoComplete="off" maxLength={80} onChange={event => setTerm(event.currentTarget.value)} />
        <div className="lgd-groups" role="group" aria-label="분야 선택" ref={filters}>
          {groups.map(g => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g || '전체'}</button>)}
        </div>
        <div role="status">{matches.length}개 분야</div>
        <div key={group + '|' + query} className="lgd-matches">
          {active && matches.map(e => <a href={e.href} key={e.href} onClick={() => modal.current?.close()}>
            <strong>{e.name}</strong><span>{e.group}</span>
          </a>)}
          {!matches.length && <p>일치하는 분야가 없어요. 더 짧은 단어로 찾아보세요.</p>}
        </div>
      </dialog>
    </>
  )
}
