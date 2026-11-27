import React, { useState } from 'react';
import { apiKey } from '../lib/store.js';
import { AI_MODEL } from '../lib/aiModel.js';
import { Sec, Note, Mark, nn, fmtDate } from './ui.jsx';

const looksLikeKey = (k) => /^sk-ant-[A-Za-z0-9_-]{20,}$/.test(k.trim());

// 키 입력 칸. 키는 화면에 다시 보여주지 않고, 끝 4자리만 표시한다.
export function KeyPanel({ onChange, compact }) {
  const [has, setHas] = useState(!!apiKey.get());
  const [val, setVal] = useState('');
  const [remember, setRemember] = useState(apiKey.remembered());
  const [msg, setMsg] = useState('');
  const save = () => {
    if (!looksLikeKey(val)) { setMsg('sk-ant- 로 시작하는 키를 그대로 붙여 넣어 주세요.'); return; }
    apiKey.set(val, remember); setVal(''); setHas(true); setMsg('저장했습니다.'); onChange && onChange(true);
  };
  const clear = () => { apiKey.clear(); setHas(false); setMsg('키를 지웠습니다.'); onChange && onChange(false); };
  const tail = has ? apiKey.get().slice(-4) : '';
  return (
    <div className={'keypanel' + (compact ? ' compact' : '')}>
      {has ? (
        <div className="key-row">
          <span><b>키 연결됨</b> · ••••{tail} · {apiKey.remembered() ? '이 기기에 기억' : '이 탭에서만'}</span>
          <button type="button" className="btn ghost sm" onClick={clear}>키 지우기</button>
        </div>
      ) : (
        <>
          <div className="key-row">
            <input type="password" autoComplete="off" spellCheck={false} placeholder="sk-ant-..." value={val} onChange={(e) => setVal(e.target.value)} aria-label="Claude API 키" />
            <button type="button" className="btn sm" onClick={save}>키 저장</button>
          </div>
          <label className="key-remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> 이 기기에 기억하기 (끄면 이 탭을 닫을 때 지워집니다)</label>
        </>
      )}
      {msg && <p className="key-msg">{msg}</p>}
    </div>
  );
}

// AI 리딩 실행 버튼 + 결과
export function AiBlock({ st, ruleTop, saved, onSaved, n = 'AI' }) {
  const [hasKey, setHasKey] = useState(!!apiKey.get());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const run = async () => {
    setBusy(true); setErr('');
    try {
      // SDK는 이 버튼을 누를 때만 불러온다.
      const { aiReading, AiError } = await import('../lib/ai.js');
      try { onSaved(await aiReading(apiKey.get(), st, ruleTop)); } catch (e) { setErr(e instanceof AiError ? e.message : '오류가 났습니다.'); }
    } catch (e) { setErr('AI 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.'); } finally { setBusy(false); }
  };
  return (
    <Sec n={n} title="AI 리딩" hint={saved ? `${saved.model || AI_MODEL} · ${fmtDate(saved.at)}` : '내 Claude API 키로'}>
      {!saved && (
        <>
          <p className="ai-intro">규칙 기반 리딩은 정해 둔 말버릇만 찾습니다. 본인의 Claude API 키를 넣으시면, Claude가 쓴 문장을 직접 읽고 Moist Notes 말투로 해석해 드립니다. 한 번에 몇십 원에서 백몇십 원 정도가 키 주인의 계정에서 나갑니다.</p>
          {!hasKey && <KeyPanel compact onChange={setHasKey} />}
          {hasKey && (
            <div className="bar left">
              <button className="btn" type="button" disabled={busy} onClick={run}>{busy ? 'Claude가 읽는 중… (30초 안팎)' : 'Claude로 다시 읽기 →'}</button>
              <KeyPanel compact onChange={setHasKey} />
            </div>
          )}
          {err && <p className="ai-err">{err}</p>}
          <Note>AI 리딩을 누르면 이 화면에 쓴 문장이 <b>Anthropic API로 전송</b>됩니다. 저희 서버는 거치지 않고, 키는 이 브라우저에만 저장됩니다.</Note>
        </>
      )}
      {saved && <AiView ai={saved} st={st} />}
      {saved && (
        <div className="bar left">
          <button className="btn ghost sm" type="button" disabled={busy || !hasKey} onClick={run}>{busy ? '다시 읽는 중…' : '한 번 더 읽기'}</button>
          {err && <span className="ai-err">{err}</span>}
        </div>
      )}
    </Sec>
  );
}

export function AiView({ ai, st }) {
  const [h1, ...h2] = (ai.headline || '').split(' l ');
  const src = `${st.what || ''} ${st.thought || ''}`;
  return (
    <div className="aiview">
      <p className="ai-head"><b>{h1}</b>{h2.length > 0 && <span> l {h2.join(' l ')}</span>}</p>
      <blockquote className="lead">{ai.summary}</blockquote>
      {ai.traps?.length > 0 && (
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">함정</th><th>내 문장에서 · 왜</th><th className="c-w2">점검 질문</th></tr></thead>
          <tbody>
            {ai.traps.map((t, i) => (
              <tr key={i}>
                <td className="c-no">{nn(i)}</td>
                <td><b>{t.name}</b></td>
                <td>{t.quote && src.includes(t.quote) && <q className="hq"><Mark s={t.quote} hit={t.quote} /></q>}<span className="sub dark">{t.why}</span></td>
                <td className="blue">{t.check}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {ai.scenes?.length > 0 && (
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>반복됐을지도 모르는 장면</th></tr></thead>
          <tbody>{ai.scenes.map((c, i) => <tr key={i}><td className="c-no">{nn(i)}</td><td><small className="kind">{c.kind}</small>{c.text}</td></tr>)}</tbody>
        </table>
      )}
      <div className="knote list"><p><b>인정의 주소</b> {ai.recognition}</p><p><b>다음 1cm</b> {ai.next_cm}</p></div>
      {ai.safety_note && <div className="navy single"><div><h3>마음이 많이 무거울 때</h3><p>{ai.safety_note}</p></div></div>}
    </div>
  );
}
