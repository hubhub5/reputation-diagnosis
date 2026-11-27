import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { TRIAL } from '../lib/trial.js';

export const REV = '개정 5';
export const KIT = 'REPUTATION DESIGN KIT';

// 줄바꿈(\n)을 그대로 살려서 그린다.
export function Lines({ t, as: As = 'span', className }) {
  const parts = String(t || '').split('\n');
  return <As className={className}>{parts.map((p, i) => <React.Fragment key={i}>{i > 0 && <br />}{p}</React.Fragment>)}</As>;
}

export function Cells({ v, n = 20, acc }) {
  if (v == null) return <div className="cells na">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;
  const on = Math.round((v / 100) * n);
  return <div className="cells" title={`${v}`}>{Array.from({ length: n }, (_, i) => <i key={i} className={i < on ? (acc ? 'acc' : 'on') : ''} />)}</div>;
}

// 키트식 쪽 머리: 《키커》 + 굵은 줄 / 가는 줄 제목
export function KitHead({ kicker, bold, light, small }) {
  return (
    <div className={'kit-head' + (small ? ' sm' : '')}>
      {kicker && <p className="kit-kicker">《{kicker}》</p>}
      <h1><b>{bold}</b>{light && <>{small ? ' ' : <br />}<span>{light}</span></>}</h1>
    </div>
  );
}

// FOR / GOAL / TIME 같은 요약 칸
export function InfoRow({ items }) {
  return (
    <div className="inforow" style={{ gridTemplateColumns: items.map((it) => it[2] || '1fr').join(' ') }}>
      {items.map(([k, v]) => <div key={k}><span>{k}</span><p>{v}</p></div>)}
    </div>
  );
}

// 섹션: 굵은 윗선 + 파란 번호 + 제목, 오른쪽 작은 안내
export function Sec({ n, title, hint, id, children, className }) {
  return (
    <section className={'ksec' + (className ? ` ${className}` : '')} id={id}>
      <div className="ksec-h"><h2>{n && <em>{n}</em>}{title}</h2>{hint && <small>{hint}</small>}</div>
      {children}
    </section>
  );
}

export function Note({ children }) { return <p className="knote">{children}</p>; }

export function Top() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const on = ({ isActive }) => (isActive ? 'on' : '');
  return (
    <header className="top">
      {TRIAL && <div className="trial-bar">체험판 · 입력한 내용은 이 탭을 닫으면 모두 사라집니다</div>}
      <div className="top-in">
        <Link className="brand" to="/"><i aria-hidden />{KIT}</Link>
        <nav className={'nav' + (open ? ' open' : '')}>
          <NavLink to="/" end className={on}>상황 고르기</NavLink>
          <NavLink to="/traps" className={on}>생각의 함정</NavLink>
          <NavLink to="/shelf" className={on}>이론 · 책</NavLink>
          <NavLink to="/method" className={on}>만든 방식</NavLink>
          <NavLink to="/ai" className={on}>AI 리딩</NavLink>
          <NavLink to="/mine" className={on}>내 결과</NavLink>
        </nav>
        <span className="top-no">평판진단 · {REV}</span>
        <button className="menu-btn" type="button" onClick={() => setOpen(!open)} aria-expanded={open}>메뉴</button>
      </div>
    </header>
  );
}

// 쪽 바닥글
export function PageFoot({ title, page }) {
  return (
    <div className="pfoot">
      <span><b>평판진단</b> <em>《{title}》</em></span>
      <span>© 2026 평판설계키트 · 무단 복제·재배포 금지{page ? <> <b>{page}</b></> : null}</span>
    </div>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <nav>
          <Link to="/method">만든 방식과 한계</Link>
          <Link to="/traps">생각의 함정 10가지</Link>
          <Link to="/shelf">이론 · 책</Link>
          <Link to="/mine">내 결과</Link>
        </nav>
        <p>진단서가 아닙니다. 마음이 2주 넘게 무겁다면 정신건강 위기상담 1577-0199, 자살예방 상담전화 109.</p>
      </div>
    </footer>
  );
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 2200); return () => clearTimeout(t); }, [msg]);
  return [msg ? <div className="toast" role="status">{msg}</div> : null, setMsg];
}

export const fmtDate = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
}
export const nn = (i) => String(i + 1).padStart(2, '0');

// 문장 안의 일치 구간을 표시한다.
export function Mark({ s, hit }) {
  const i = s.indexOf(hit);
  if (i < 0) return <>{s}</>;
  return <>{s.slice(0, i)}<mark>{hit}</mark>{s.slice(i + hit.length)}</>;
}
