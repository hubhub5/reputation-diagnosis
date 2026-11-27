import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { sitById } from '../data/situations.js';
import { DISTORTIONS } from '../data/distortions.js';
import { TYPES } from '../data/types.js';
import { SCALES } from '../data/questions.js';
import { THEORY, BOOKS } from '../data/library.js';
import { analyze, readings } from '../lib/analyze.js';
import { band } from '../lib/score.js';
import { results } from '../lib/store.js';
import { Lines, Sec, Cells, Mark, KitHead, InfoRow, Note, PageFoot, fmtDate, copy, useToast, nn, REV } from '../components/ui.jsx';
import { habitLines } from './Flow.jsx';
import { AiBlock } from '../components/Ai.jsx';

const SCALE_READ = {
  R: { 높음: '남의 반응이 하루 기분을 정하는 편입니다. 인정받을 곳이 한 군데뿐이면, 거기가 조용한 날 같이 무너지기 쉽지요.', 중간: '반응에 흔들리긴 해도, 버티는 기준이 따로 있으신 편입니다.', 낮음: '반응이 없어도 버티시는 편입니다. 대신, 남이 내 일을 모르는 채로 오래 내버려 두기 쉬워요.' },
  K: { 높음: '기대가 현실보다 먼저 출발하는 편입니다. 기대를 접을 필요는 없어요. 말로 꺼내서 확인하면 됩니다.', 중간: '가끔 김칫국을 마시는 편입니다. 주로 결과 발표 전날이지요.', 낮음: '기대를 늦게 꺼내는 편입니다. 실망은 적은데, 요청도 늦어지더라고요.' },
  E: { 높음: '해석하기 전에 먼저 묻는 편입니다. 평판을 고칠 때 가장 쓸모 있는 습관이에요.', 중간: '가끔은 묻고, 가끔은 짐작이 그대로 결론이 되는 편입니다.', 낮음: '짐작이 곧 결론이 되는 편입니다. 질문 하나면, 오해 열 개가 줄어들어요.' },
};
const MK = { y: '맞아', h: '반쯤', n: '아니야' };
const TOC = [['s-ai', 'AI 리딩', '내 Claude API 키로 읽은 해석'], ['s-diag', '지금 상황의 진단', '고른 장면 · 필요한 것 · 다음 1cm'], ['s-type', '선택형 유형', '드러냄 × 번역'], ['s-scale', '척도 세 가지', '인정 의존 · 김칫국 · 확인 습관'], ['s-trap', '생각의 함정', '내 문장 · 점검 질문 · 다시 쓰는 법'], ['s-scene', '반복된 장면', '본인 확인 결과'], ['s-log', '5분 생각 기록', 'CBT 생각 기록지'], ['s-theory', '관점과 이론', '논문 서지'], ['s-book', '읽을 책', '장면에 맞춘 목록']];

export default function Result() {
  const { id } = useParams();
  const [r, setR] = useState(() => results.get(id));
  const [toast, say] = useToast();
  const save = (patch) => setR(results.patch(id, patch));
  const view = useMemo(() => {
    if (!r) return null;
    const sit = sitById(r.sid);
    if (!sit) return null;
    const a = analyze({ ...r, extraD: r.score.extraD });
    const cards = readings(analyze(r), r.sid);
    // 본인 확인을 반영한다. 맞아 +1, 반쯤 +0.5, 아니야 -1
    const conf = {};
    for (const c of cards) if (c.d && r.marks[c.key]) conf[c.d] = (conf[c.d] || 0) + ({ y: 1, h: 0.5, n: -1 })[r.marks[c.key]];
    const top = a.ranked.filter((d) => d.score > 0).map((d) => ({ ...d, conf: conf[d.id] || 0, adj: d.score + (conf[d.id] || 0) * 2 }))
      .sort((x, y) => y.adj - x.adj).slice(0, 3);
    const ms = sit.micro.filter((m) => r.micro.includes(m.id)).sort((x, y) => r.micro.indexOf(x.id) - r.micro.indexOf(y.id));
    const T = TYPES[r.score.type];
    const th = [...new Set(['cbt', ...ms.flatMap((m) => m.theory), ...T.theory])];
    const bk = [...new Set(['burns', ...ms.flatMap((m) => m.books)])];
    const hit = cards.filter((c) => r.marks[c.key] === 'y').length;
    const half = cards.filter((c) => r.marks[c.key] === 'h').length;
    return { sit, a, cards, top, ms, T, th, bk, hit, half };
  }, [r && r.id]);

  if (!r || !view) return <main className="page"><div className="sheet"><p>이 기기에는 그 결과가 없습니다. <Link to="/">처음으로</Link></p></div></main>;
  const { sit, a, cards, top, ms, T, th, bk, hit, half } = view;
  const m0 = ms[0];
  const D0 = top[0] && DISTORTIONS[top[0].id];
  const checks = r.checks || {};
  const ev = r.ev || '';
  const go = (sid) => document.getElementById(sid)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const head = m0 ? m0.read : sit.title;
  const [b1, ...rest] = head.includes(' l ') ? head.split(' l ') : head.split(/(?<=[,.])\s/);
  const trapNames = top.map((d) => DISTORTIONS[d.id].name).join(' · ') || '뚜렷하지 않음';

  const summary = [
    `평판진단 ${REV} · ${fmtDate(r.at)}`,
    `상황: ${sit.title}`,
    `고른 장면: ${ms.map((m) => m.t.replace('\n', ' ')).join(' / ')}`,
    `유형: ${T.name}`,
    `먼저 볼 생각의 함정: ${trapNames}`,
    `인정의 주소: ${a.wish.name}`,
    m0 ? `다음 1cm: ${m0.cm}` : '',
    '',
    '[5분 생각 기록]',
    `상황: ${r.what}`, `처음 든 생각: ${r.thought}`, `감정: ${r.emo.join(', ') || '-'} (${r.level}/100)`,
    `함정 이름: ${trapNames}`, `다른 증거: ${ev || '(비워둠)'}`, `다음 1cm: ${m0 ? m0.cm : ''}`,
  ].join('\n');

  return (
    <main className="page"><div className="sheet">
      <KitHead kicker={sit.title} bold={b1} light={rest.join(' ')} />
      <InfoRow items={[['TYPE', T.name], ['THINKING TRAP', trapNames, '1.3fr'], ['RECOGNITION', `${a.wish.name}`, '.7fr'], ['MATCH', `맞아 ${hit} · 반쯤 ${half} / ${cards.length}`, '.9fr']]} />
      {m0 && <blockquote className="lead">오늘 할 일 하나. <b>{m0.cm}</b></blockquote>}

      <section className="contents">
        <div className="ksec-h"><h2>이 결과지에 담긴 것</h2><small>CONTENTS · {fmtDate(r.at)}</small></div>
        <ol className="toc2">
          {TOC.map(([k, t, s], i) => (
            <li key={k}><button type="button" onClick={() => go(k)}><em>{nn(i)}</em><span><b>{t}</b><small>{s}</small></span></button></li>
          ))}
        </ol>
      </section>

      <div id="s-ai"><AiBlock n="AI" st={r} ruleTop={top.map((d) => DISTORTIONS[d.id].name)} saved={r.ai} onSaved={(ai) => save({ ai })} /></div>

      <Sec id="s-diag" n="01" title="지금 상황의 진단" hint="고른 장면 기준">
        {ms.map((m, i) => (
          <div key={m.id} className="diag">
            <p className="diag-k">고른 장면 {i + 1} · {m.t.replace('\n', ' ')}</p>
            {i > 0 && <h3>{m.read}</h3>}
            {m.diag.map((l, j) => <p key={j}>{l}</p>)}
            <table className="ktbl">
              <thead><tr><th className="c-no">#</th><th>필요한 것</th><th className="c-chk">✓</th></tr></thead>
              <tbody>
                {m.need.map((n, j) => {
                  const k = `${m.id}.${j}`;
                  return <tr key={j} className={checks[k] ? 'done' : ''}><td className="c-no">{nn(j)}</td><td>{n}</td><td className="c-chk"><input type="checkbox" checked={!!checks[k]} onChange={(e) => save({ checks: { ...checks, [k]: e.target.checked } })} aria-label={n} /></td></tr>;
                })}
              </tbody>
            </table>
            <Note><b>다음 1cm</b> {m.cm} <span className="mute">· 관점: {m.theory.map((t) => THEORY[t].name).join(', ')}</span></Note>
          </div>
        ))}
      </Sec>

      <Sec id="s-type" n="02" title={`선택형 유형 · ${T.name}`} hint={`문항 ${r.score.n.V + r.score.n.L + 1}`}>
        <div className="type-grid">
          <Quad V={r.score.V} L={r.score.L} cur={r.score.type} />
          <div>
            <p className="type-line"><Lines t={T.line} /></p>
            {T.body.map((l, i) => <p key={i}>{l}</p>)}
          </div>
        </div>
        <table className="ktbl">
          <thead><tr><th className="c-w">구분</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td><b>강점</b></td><td>{T.strong}</td></tr>
            <tr><td><b>사각지대</b></td><td>{T.blind}</td></tr>
            {T.need.map((n, i) => <tr key={i}><td className="blue">필요한 것 {nn(i)}</td><td>{n}</td></tr>)}
          </tbody>
        </table>
      </Sec>

      <Sec id="s-scale" n="03" title="척도 세 가지" hint="0-100">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">척도</th><th className="c-scale">점수</th><th>읽는 법</th></tr></thead>
          <tbody>
            {Object.entries(SCALES).map(([k, s], i) => {
              const v = r.score.scales[k];
              return (
                <tr key={k}>
                  <td className="c-no">{nn(i)}</td>
                  <td><b>{s.name}</b><small className="sub">{s.lo} ↔ {s.hi}</small></td>
                  <td><div className="score"><b>{v ?? '-'}</b><Cells v={v} n={10} acc={k === 'K' && v >= 70} /></div></td>
                  <td>{SCALE_READ[k][band(v)] || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Sec>

      <Sec id="s-trap" n="04" title="문장에서 읽힌 생각의 함정" hint="본인 확인 반영">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">함정</th><th>내 문장에서</th><th className="c-w2">다시 쓰는 법</th></tr></thead>
          <tbody>
            {top.map((d, i) => {
              const D = DISTORTIONS[d.id];
              return (
                <tr key={d.id}>
                  <td className="c-no">{nn(i)}</td>
                  <td><b>{D.name}</b>{d.conf > 0 && <span className="tagb">본인 확인</span>}{d.conf < 0 && <span className="tagb off">본인은 아니라고 함</span>}<small className="sub">{D.gloss}</small></td>
                  <td>{d.hits.length ? d.hits.slice(0, 2).map((h, j) => <q key={j} className="hq"><Mark s={h.s} hit={h.hit} /></q>) : <span className="mute">고른 장면과 감정에서 짚음</span>}<small className="sub blue">점검 · {D.check}</small></td>
                  <td>{D.redo}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="knote list">{habitLines(a.habits).map((l, i) => <p key={i}>{l}</p>)}</div>
      </Sec>

      <Sec id="s-scene" n="05" title="거꾸로 짚은 장면들" hint={`맞아 ${hit} · 반쯤 ${half} · 전체 ${cards.length}`}>
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>장면</th><th className="c-m2">본인 확인</th></tr></thead>
          <tbody>
            {cards.map((c, i) => (
              <tr key={c.key} className={r.marks[c.key] === 'n' ? 'dim' : ''}>
                <td className="c-no">{nn(i)}</td>
                <td><small className="kind">{c.kind}</small>{c.t}</td>
                <td>{r.marks[c.key] ? <span className={'tagb' + (r.marks[c.key] === 'n' ? ' off' : '')}>{MK[r.marks[c.key]]}</span> : <span className="mute">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Note>{hit + half >= Math.ceil(cards.length / 2) ? <><b>절반 넘게</b> 맞았다면, 지금 일은 처음 생긴 일이 아닐 가능성이 큽니다. 오래된 습관이 새 장소를 만난 것. 회사를 옮겨도 습관은 같이 갑니다.</> : <>대부분 아니라고 했다면, 습관보다 지금 상황 자체가 문제일 가능성이 큽니다. <b>01의 진단</b>을 더 믿으세요.</>}</Note>
        <InfoRow items={[['듣고 싶은 말', r.wish || '비워둠'], ['인정의 주소', `${a.wish.name} · ${a.wish.line}`], ['조심할 것', a.wish.risk]]} />
      </Sec>

      <Sec id="s-log" n="06" title="5분 생각 기록" hint="5번은 직접 적으면 저장됩니다">
        <table className="ktbl log">
          <thead><tr><th className="c-no">#</th><th className="c-w">칸</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td className="c-no">01</td><td>상황</td><td>{r.what}</td></tr>
            <tr><td className="c-no">02</td><td>처음 든 생각</td><td><q>{r.thought}</q></td></tr>
            <tr><td className="c-no">03</td><td>감정 · 세기</td><td>{r.emo.join(', ') || '-'} · {r.level} / 100</td></tr>
            <tr><td className="c-no">04</td><td>함정 이름</td><td>{trapNames}</td></tr>
            <tr><td className="c-no">05</td><td>다른 증거</td><td><textarea className="lined sm" rows={2} value={ev} onChange={(e) => save({ ev: e.target.value })} placeholder={D0 ? D0.check : '반대되는 사실 하나'} /></td></tr>
            <tr><td className="c-no">06</td><td>다음 1cm</td><td className="blue"><b>{m0 ? m0.cm : ''}</b></td></tr>
          </tbody>
        </table>
        <div className="bar left">
          <button className="btn sm" type="button" onClick={async () => say((await copy(summary)) ? '복사했습니다' : '복사하지 못했습니다')}>텍스트로 복사</button>
          <button className="btn sm ghost" type="button" onClick={() => window.print()}>인쇄 · PDF</button>
        </div>
      </Sec>

      <Sec id="s-theory" n="07" title="관점과 이론" hint={`${th.length}개`}>
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">관점</th><th>내용</th></tr></thead>
          <tbody>
            {th.map((t, i) => <tr key={t}><td className="c-no">{nn(i)}</td><td><b>{THEORY[t].name}</b></td><td>{THEORY[t].line}<small className="sub">{THEORY[t].cite}</small></td></tr>)}
          </tbody>
        </table>
      </Sec>

      <Sec id="s-book" n="08" title="읽을 책" hint="국역본 제목은 판마다 다를 수 있습니다">
        <BookTable ids={bk} />
      </Sec>

      <Note>주관식 분석은 규칙으로 돌아갑니다. 거꾸로 짚은 장면은 가설이고, 선택형은 파일럿 전입니다. 생각의 함정은 병명이 아닙니다.</Note>

      <div className="navy">
        <div>
          <h3>마음이 많이 무거울 때</h3>
          <p>2주 넘게 가라앉아 있거나 스스로를 해치고 싶은 생각이 든다면, 결과지보다 사람이 먼저입니다.<br />정신건강 위기상담 1577-0199 · 자살예방 상담전화 109</p>
        </div>
        <div>
          <h3>다시 해 보기</h3>
          <Link to={`/s/${r.sid}`}><b>01</b> 《같은 상황, 다른 장면으로》</Link>
          <Link to="/"><b>02</b> 《다른 상황 고르기》</Link>
          <Link to="/traps"><b>03</b> 《생각의 함정 10가지》</Link>
        </div>
      </div>
      <PageFoot title={sit.title} page="결과지" />
      {toast}
    </div></main>
  );
}

export function BookTable({ ids }) {
  return (
    <table className="ktbl">
      <thead><tr><th className="c-no">#</th><th className="c-w2">책</th><th className="c-w">저자</th><th>왜 이 책인가</th></tr></thead>
      <tbody>
        {ids.map((id, i) => {
          const b = BOOKS[id];
          return <tr key={id}><td className="c-no">{nn(i)}</td><td><b>{b.t === b.o ? b.t : `『${b.t}』`}</b>{b.t !== b.o && <small className="sub">{b.o}</small>}</td><td>{b.a}</td><td>{b.why}</td></tr>;
        })}
      </tbody>
    </table>
  );
}

function Quad({ V, L, cur }) {
  // 동점(0)이면 점을 판정된 칸 쪽으로 살짝 민다.
  const T = TYPES[cur];
  const v = V === 0 ? T.v * 0.12 : V;
  const l = L === 0 ? T.l * 0.12 : L;
  const x = ((l + 1) / 2) * 100, y = (1 - (v + 1) / 2) * 100;
  const cells = [['loud', 'tl'], ['named', 'tr'], ['quiet', 'bl'], ['trans', 'br']];
  return (
    <div className="quad-wrap">
      <div className="quad-ax top"><span>드러냄 ↑</span></div>
      <div className="quad" role="img" aria-label={`유형 지도. ${T.name}`}>
        {cells.map(([k, pos]) => <div key={k} className={`q ${pos}` + (k === cur ? ' on' : '')}><span>{TYPES[k].name}</span></div>)}
        <i className="dot" style={{ left: `${x}%`, top: `${y}%` }} />
      </div>
      <div className="quad-ax"><span>← 내 언어</span><span>숨김 ↓</span><span>상대 언어 →</span></div>
    </div>
  );
}
