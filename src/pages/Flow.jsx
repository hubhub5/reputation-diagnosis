import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { sitById, EMOTIONS } from '../data/situations.js';
import { DISTORTIONS } from '../data/distortions.js';
import { questionsFor, LIKERT, LIKERT_LABELS } from '../data/questions.js';
import { analyze, readings } from '../lib/analyze.js';
import { scoreTest } from '../lib/score.js';
import { draft, results } from '../lib/store.js';
import { Lines, Sec, Mark, KitHead, InfoRow, Note, PageFoot, nn } from '../components/ui.jsx';
import { AiBlock } from '../components/Ai.jsx';

const STEPS = [['micro', '장면 고르기'], ['write', '있었던 일 쓰기'], ['read', '문장 리딩'], ['test', '선택형 · 척도']];
const blank = (sid) => ({ sid, step: 'micro', micro: [], what: '', thought: '', wish: '', emo: [], level: 50, marks: {}, picks: {}, likert: {}, qi: 0 });

const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey;
function useKeys(handler, deps) {
  useEffect(() => {
    const on = (e) => { if (!typing(e)) handler(e); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function Flow() {
  const { sid } = useParams();
  const sit = sitById(sid);
  const nav = useNavigate();
  const [st, setSt] = useState(() => draft.load(sid) || blank(sid));
  useEffect(() => { setSt(draft.load(sid) || blank(sid)); }, [sid]);
  useEffect(() => { if (sit) draft.save(st); }, [st, sit]);
  useEffect(() => { window.scrollTo(0, 0); }, [st.step]);
  if (!sit) return <main className="page"><div className="sheet"><p>없는 상황입니다. <Link to="/">처음으로</Link></p></div></main>;
  // 연달아 누를 때 이전 값이 덮이지 않게, 함수로도 받는다.
  const up = (patch) => setSt((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  const si = STEPS.findIndex(([k]) => k === st.step);
  const total = questionsFor(sid).length + 1;
  const pct = st.step === 'test' ? 75 + (25 * Math.min(st.qi, total)) / total : si * 25;

  return (
    <main className="page"><div className="sheet">
      <div className="progress" aria-hidden><i style={{ width: `${pct}%` }} /></div>
      <KitHead kicker={sit.title} bold={STEPS[si][1]} light={`${si + 1} / 4`} small />
      <ol className="stepbar">
        {STEPS.map(([k, label], i) => <li key={k} className={i === si ? 'on' : i < si ? 'done' : ''}><span>STEP {i + 1}</span>{label}</li>)}
      </ol>
      {st.step === 'micro' && <Micro sit={sit} st={st} up={up} />}
      {st.step === 'write' && <Write sit={sit} st={st} up={up} />}
      {st.step === 'read' && <Read sit={sit} st={st} up={up} />}
      {st.step === 'test' && <Test sit={sit} st={st} up={up} done={(rec) => { draft.clear(); nav(`/r/${rec.id}`); }} />}
      <PageFoot title={sit.title} page={`0${si + 1} / 04`} />
    </div></main>
  );
}

function Micro({ sit, st, up }) {
  const toggle = (id) => up((s) => ({ micro: s.micro.includes(id) ? s.micro.filter((x) => x !== id) : [...s.micro, id].slice(-2) }));
  useKeys((e) => {
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= sit.micro.length) toggle(sit.micro[n - 1].id);
    if (e.key === 'Enter' && st.micro.length) up({ step: 'write' });
  }, [st.micro]);
  return (
    <div className="stage">
      <blockquote className="lead q"><Lines t={sit.ask} /></blockquote>
      <Sec n="01" title="세부 장면" hint="두 개까지 · 먼저 고른 쪽을 더 무겁게 봅니다">
        <table className="ktbl pick">
          <thead><tr><th className="c-no">#</th><th>장면</th><th className="c-chk">✓</th></tr></thead>
          <tbody>
            {sit.micro.map((m, i) => {
              const k = st.micro.indexOf(m.id);
              return (
                <tr key={m.id} className={k >= 0 ? 'on' : ''} onClick={() => toggle(m.id)} tabIndex={0} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle(m.id); } }} aria-pressed={k >= 0} role="button">
                  <td className="c-no">{nn(i)}</td>
                  <td><Lines t={m.t} /></td>
                  <td className="c-chk">{k >= 0 ? <b>{k + 1}</b> : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Note>숫자 키 1-{sit.micro.length}로도 고를 수 있습니다. 고른 순서가 오른쪽에 표시됩니다.</Note>
      </Sec>
      <div className="bar">
        <Link className="btn ghost" to="/">다른 상황</Link>
        <button className="btn" type="button" disabled={!st.micro.length} onClick={() => up({ step: 'write' })}>다음 →</button>
      </div>
    </div>
  );
}

function Write({ sit, st, up }) {
  const n = st.what.trim().length;
  const ok = n >= 20 && st.thought.trim().length >= 4;
  const fill = () => up({ ...sit.sample, emo: [...sit.sample.emo] });
  const tg = (e) => up((s) => ({ emo: s.emo.includes(e) ? s.emo.filter((x) => x !== e) : [...s.emo, e] }));
  return (
    <div className="stage">
      <blockquote className="lead">잘 쓸 필요 없습니다. <b>다듬지 않은 문장</b>에 습관이 더 잘 보입니다. 숫자, 사람, 들은 말을 최대한 그대로 넣어 주세요. 쓴 내용은 이 기기에만 남습니다.</blockquote>
      <Sec n="02" title="있었던 일" hint={`${n}자${n < 20 ? ` · ${20 - n}자 더` : ''}`}>
        <p className="fq"><Lines t={sit.write.what} /></p>
        <textarea className="lined" rows={6} value={st.what} placeholder={sit.write.ph} onChange={(e) => up({ what: e.target.value })} />
      </Sec>
      <Sec n="03" title="처음 든 생각" hint="혼잣말 그대로">
        <p className="fq">그 순간 머릿속에 제일 먼저 떠오른 문장.</p>
        <textarea className="lined" rows={2} value={st.thought} placeholder='예) "이 정도 했으면 알아서 챙겨줘야 하는 거 아닌가."' onChange={(e) => up({ thought: e.target.value })} />
      </Sec>
      <Sec n="04" title="감정과 세기" hint="해당하는 건 전부">
        <div className="chips-row">{EMOTIONS.map((e) => <button key={e} type="button" className={'pill' + (st.emo.includes(e) ? ' on' : '')} onClick={() => tg(e)} aria-pressed={st.emo.includes(e)}>{e}</button>)}</div>
        <table className="ktbl scale10">
          <thead><tr><th>세기 (10 잔잔함 · 100 잠 못 잘 정도)</th></tr></thead>
          <tbody><tr><td><div className="cellrow ten">{Array.from({ length: 10 }, (_, i) => (i + 1) * 10).map((v) => <button key={v} type="button" className={st.level === v ? 'on' : st.level > v ? 'under' : ''} onClick={() => up({ level: v })}>{v}</button>)}</div></td></tr></tbody>
        </table>
      </Sec>
      <Sec n="05" title="듣고 싶은 한 마디" hint="누가 하는 말인지까지">
        <p className="fq">솔직히, 누가 뭐라고 말해주면 풀릴 것 같아?</p>
        <textarea className="lined" rows={2} value={st.wish} placeholder='예) 대표님이 회의에서 "이번 건 ○○ 덕분이다"라고 한 마디만.' onChange={(e) => up({ wish: e.target.value })} />
      </Sec>
      <div className="bar">
        <button className="btn ghost" type="button" onClick={() => up({ step: 'micro' })}>← 이전</button>
        <span className="grow" />
        <button className="btn ghost" type="button" onClick={fill}>예시로 채우기</button>
        <button className="btn" type="button" disabled={!ok} onClick={() => up({ step: 'read', marks: {}, ai: null })}>문장 읽기 →</button>
      </div>
    </div>
  );
}

const MARK = [['y', '맞아'], ['h', '반쯤'], ['n', '아니야']];

export function habitLines(h) {
  const out = [];
  if (h.self >= 3 && h.self > h.we * 2) out.push(`'나, 제가'가 ${h.self}번, '우리, 같이'가 ${h.we}번 나옵니다. 이야기에 거의 혼자 등장하시지요. 이 성과를 같이 지지해 줄 사람이, 문장 안에는 없습니다.`);
  else if (h.we > h.self) out.push(`'우리, 같이'가 ${h.we}번으로, '나'(${h.self}번)보다 많습니다. 공을 나누는 습관은 있으신 거예요. 내 몫까지 지워지지는 않았는지만 보시면 됩니다.`);
  if (h.num > 0) out.push(`숫자가 ${h.num}번 나옵니다. 근거를 대는 습관은 있으신 거지요. 남은 건, 그 숫자가 상대도 보는 숫자인지입니다.`);
  else out.push('숫자가 한 번도 나오지 않습니다. 감정은 분명한데, 상대가 확인할 수 있는 근거는 아직 문장 밖에 있어요.');
  if (h.other >= 2) out.push(`'회사, 상사'가 주어인 문장이 ${h.other}번입니다. 상대가 한 행동은 자세한데, 왜 그랬는지는 비어 있지요.`);
  if (h.feel >= 2) out.push(`'~것 같다'가 ${h.feel}번 나옵니다. 확인한 사실보다 짐작이 조금 더 많은 문장이에요.`);
  if (h.org > 0) out.push(`'메인, 방향, 목표' 같은 상대 쪽 단어가 ${h.org}번 나옵니다. 상대의 기준을 알고는 계신 거예요. 그걸 반박할 때 쓰는지, 설득할 때 쓰는지가 갈립니다.`);
  return out;
}

function Read({ sit, st, up }) {
  const a = useMemo(() => analyze(st), [st.what, st.thought, st.wish, st.emo, st.level, st.micro]);
  const cards = useMemo(() => readings(a, sit.id), [a, sit.id]);
  const marked = cards.filter((c) => st.marks[c.key]).length;
  const mark = (k, v) => up((s) => ({ marks: { ...s.marks, [k]: s.marks[k] === v ? undefined : v } }));
  return (
    <div className="stage">
      <blockquote className="lead">점을 치려는 게 아닙니다. 문장에 남은 <b>말버릇</b>을 보고, 그 말버릇이 보통 어떤 장면을 반복해서 만드는지 거꾸로 짚었습니다. 맞는지는 직접 골라 주세요. 고른 대로 결과지가 바뀝니다.</blockquote>

      <Sec n="01" title="문장에서 먼저 보인 생각의 함정" hint={`${a.top.length}개`}>
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">함정</th><th>내 문장에서</th><th className="c-w2">점검 질문</th></tr></thead>
          <tbody>
            {a.top.map((d, i) => {
              const D = DISTORTIONS[d.id];
              return (
                <tr key={d.id}>
                  <td className="c-no">{nn(i)}</td>
                  <td><b>{D.name}</b><small className="sub">{D.gloss}</small></td>
                  <td>{d.hits.length ? d.hits.slice(0, 2).map((h, j) => <q key={j} className="hq"><Mark s={h.s} hit={h.hit} /></q>) : <span className="mute">문장에 직접 보이진 않았습니다. 고른 장면과 감정에서 짚었습니다.</span>}</td>
                  <td className="blue">{D.check}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="knote list">{habitLines(a.habits).map((l, i) => <p key={i}>{l}</p>)}</div>
      </Sec>

      <Sec n="02" title="그래서, 이런 장면이 반복됐을지도" hint={`${marked} / ${cards.length} 표시`}>
        <table className="ktbl marks">
          <thead><tr><th className="c-no">#</th><th>장면</th><th className="c-m">맞는지</th></tr></thead>
          <tbody>
            {cards.map((c, i) => (
              <tr key={c.key} className={st.marks[c.key] ? `m-${st.marks[c.key]}` : ''}>
                <td className="c-no">{nn(i)}</td>
                <td><small className="kind">{c.kind}{c.d ? ` · ${DISTORTIONS[c.d].name}` : ''}</small>{c.t}</td>
                <td><div className="cellrow">{MARK.map(([v, l]) => <button key={v} type="button" className={st.marks[c.key] === v ? 'on' : ''} aria-pressed={st.marks[c.key] === v} onClick={() => mark(c.key, v)}>{l}</button>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Sec>

      <Sec n="03" title="인정의 주소" hint="듣고 싶은 말이 향하는 곳">
        <InfoRow items={[['듣고 싶은 말', st.wish || '비워둠'], ['향하는 곳', `${a.wish.name} · ${a.wish.line}`], ['조심할 것', a.wish.risk]]} />
      </Sec>

      <AiBlock n="04" st={st} ruleTop={a.top.map((d) => DISTORTIONS[d.id].name)} saved={st.ai} onSaved={(ai) => up({ ai })} />

      <div className="navy single">
        <div>
          <h3>여기까지가 과거와 지금입니다</h3>
          <p>이제 선택지로 한 번 더 확인합니다. 둘 중 하나 고르는 질문 {questionsFor(sit.id).length}개, 1-5 척도 {LIKERT.length}개.</p>
        </div>
        <div className="navy-btns">
          <button className="btn inv ghost" type="button" onClick={() => up({ step: 'write' })}>문장 고치기</button>
          <button className="btn inv" type="button" onClick={() => up({ step: 'test', qi: 0 })}>선택형 시작 →</button>
        </div>
      </div>
    </div>
  );
}

function Test({ sit, st, up, done }) {
  const qs = useMemo(() => questionsFor(sit.id), [sit.id]);
  const i = Math.min(st.qi, qs.length);
  const isBin = i < qs.length;
  const q = isBin ? qs[i] : null;
  useEffect(() => { window.scrollTo(0, 0); }, [i]);
  const back = () => (i === 0 ? up({ step: 'read' }) : up({ qi: i - 1 }));
  const pickBin = (k) => up((s) => ({ picks: { ...s.picks, [q.id]: k }, qi: i + 1 }));
  const pickLik = (id, v) => up((s) => ({ likert: { ...s.likert, [id]: v } }));
  const allLik = LIKERT.every((k) => st.likert[k.id]);
  const finish = () => {
    const score = scoreTest(sit.id, st.picks, st.likert);
    const rec = results.add({ sid: sit.id, micro: st.micro, what: st.what, thought: st.thought, wish: st.wish, emo: st.emo, level: st.level, marks: st.marks, picks: st.picks, likert: st.likert, score, ai: st.ai || null });
    done(rec);
  };
  useKeys((e) => {
    const k = e.key.toLowerCase();
    if (k === 'backspace' || k === 'arrowleft') { e.preventDefault(); back(); return; }
    if (isBin) { if (k === 'a' || k === '1') pickBin('a'); if (k === 'b' || k === '2') pickBin('b'); }
  }, [i, isBin]);

  if (isBin) {
    return (
      <div className="stage" key={q.id}>
        <Sec n={`Q${nn(i)}`} title="둘 중 하나" hint={`${i + 1} / ${qs.length} · A · B 키`}>
          <blockquote className="lead q"><Lines t={q.q} /></blockquote>
          <table className="ktbl pick ab">
            <tbody>
              {['a', 'b'].map((k) => (
                <tr key={k} className={st.picks[q.id] === k ? 'on' : ''} onClick={() => pickBin(k)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pickBin(k); } }}>
                  <td className="c-no"><span className="ab-k">{k.toUpperCase()}</span></td>
                  <td><Lines t={q[k][0]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sec>
        <div className="bar"><button className="btn ghost sm" type="button" onClick={back}>← 이전</button></div>
      </div>
    );
  }
  return (
    <div className="stage">
      <Sec n={`Q${qs.length + 1}`} title="지금의 나 그대로" hint="1 전혀 아니야 · 5 완전 나야">
        <table className="ktbl likert">
          <thead><tr><th className="c-no">#</th><th>항목</th><th className="c-scale">지금 상태 (1 전혀 아니야 · 5 완전 나야)</th></tr></thead>
          <tbody>
            {LIKERT.map((k, j) => (
              <tr key={k.id}>
                <td className="c-no">{nn(j)}</td>
                <td><Lines t={k.q} /></td>
                <td><div className="cellrow">{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" title={LIKERT_LABELS[v - 1]} className={st.likert[k.id] === v ? 'on' : ''} onClick={() => pickLik(k.id, v)}>{v}</button>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Note>{allLik ? '다 골랐습니다. 결과지를 열 수 있습니다.' : `${LIKERT.filter((k) => st.likert[k.id]).length} / ${LIKERT.length} 고름. 전부 골라야 결과지가 열립니다.`}</Note>
      </Sec>
      <div className="bar">
        <button className="btn ghost" type="button" onClick={back}>← 이전</button>
        <button className="btn" type="button" disabled={!allLik} onClick={finish}>결과지 보기 →</button>
      </div>
    </div>
  );
}
