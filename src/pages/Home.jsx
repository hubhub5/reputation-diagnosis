import React from 'react';
import { Link } from 'react-router-dom';
import { SITUATIONS } from '../data/situations.js';
import { COMMON, LIKERT } from '../data/questions.js';
import { draft, results } from '../lib/store.js';
import { Sec, KitHead, InfoRow, Note, PageFoot, fmtDate, nn } from '../components/ui.jsx';
import { TYPES } from '../data/types.js';

const NQ = COMMON.length + 4 + 1;

export default function Home() {
  const d = draft.any();
  const mine = results.all().slice(0, 5);
  const resume = d && d.step && d.step !== 'micro' ? SITUATIONS.find((s) => s.id === d.sid) : null;
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="장면으로 보는 평판 진단" bold="나도 모르던, 내 평판 - 이미지" light="이상과 현실의 간극을 분석합니다" />
      <InfoRow items={[
        ['FOR', '회사에서, 이직 앞에서, 리더 자리에서 내 평판이 마음에 걸리는 사람', '1.1fr'],
        ['GOAL', '막힌 장면 하나를 골라, 반복되는 생각 습관과 오늘 할 일 하나를 찾는다', '1.1fr'],
        ['TIME', '10분', '.45fr'],
      ]} />

      <blockquote className="lead">
        평판이 신경 쓰이는 분들은, 보통 '평판 관리'부터 검색하십니다. 그런데 막상 막히는 건 늘 <b>아주 구체적인 한 장면</b>이더라고요. 회의에서 내 아이디어를 누가 다시 말했을 때라거나, 오퍼를 받고도 잠이 안 오는 밤이라거나요. 그 장면을 고르고 있었던 일을 적으면, 문장 습관에서 반복된 패턴을 짚고 선택지로 한 번 더 확인합니다.
      </blockquote>

      <div className="chips-row">
        <span className="pill"><b>상황</b> {SITUATIONS.length}개 · 세부 장면 31개</span>
        <span className="pill"><b>문항</b> 주관식 4 · 선택형 {NQ} · 척도 {LIKERT.length}</span>
        <span className="pill"><b>결과</b> 유형 · 진단 · 다음 1cm</span>
        <span className="pill"><b>저장</b> 이 기기에만</span>
      </div>

      {resume && (
        <div className="resume">
          <span><b>이어서 하기</b> {resume.title}</span>
          <Link className="btn sm" to={`/s/${resume.id}`}>이어서 →</Link>
        </div>
      )}

      <section className="contents" id="pick">
        <div className="ksec-h"><h2>어떤 장면에서의 평판인가요</h2><small>CONTENTS · 하나만 고릅니다</small></div>
        <ol className="toc2">
          {SITUATIONS.map((s, i) => (
            <li key={s.id}>
              <Link to={`/s/${s.id}`}>
                <em>{nn(i)}</em>
                <span><b>{s.title}</b><small>{s.line}</small></span>
                <i aria-hidden>→</i>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Sec n="01" title="진단 순서" hint="한 장면 기준 약 10분">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>단계</th><th>하는 일</th><th className="c-r">시간</th></tr></thead>
          <tbody>
            <tr><td className="c-no">01</td><td>상황 · 세부 장면</td><td>제일 걸리는 작은 장면을 두 개까지 고른다</td><td className="c-r">30초</td></tr>
            <tr><td className="c-no">02</td><td>주관식</td><td>있었던 일, 처음 든 생각, 감정과 세기, 듣고 싶은 한 마디</td><td className="c-r">4분</td></tr>
            <tr><td className="c-no">03</td><td>리딩</td><td>생각의 함정 10가지로 문장을 읽고, 반복됐을 장면을 맞아 · 반쯤 · 아니야로 확인</td><td className="c-r">1분</td></tr>
            <tr><td className="c-no">04</td><td>선택형 · 척도</td><td>둘 중 하나 {NQ}문항, 1-5 척도 {LIKERT.length}문항</td><td className="c-r">3분</td></tr>
            <tr><td className="c-no">05</td><td>결과지</td><td>지금 상황 진단, 유형, 다음 1cm, 생각 기록, 이론과 책</td><td className="c-r">—</td></tr>
          </tbody>
        </table>
        <Note>주관식은 기본적으로 이 기기 안에서 규칙으로 읽습니다. 본인의 Claude API 키를 넣고 <b>AI 리딩</b>을 직접 누를 때만, 쓴 문장이 Anthropic API로 전송됩니다. <a href="#/ai">AI 리딩 안내</a></Note>
      </Sec>

      <Sec n="02" title="이런 분께 맞습니다" hint="해당되면 체크">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>상황</th><th className="c-chk">✓</th></tr></thead>
          <tbody>
            {['성과는 냈는데 회사에서 생각만큼 인정받지 못한다', '오퍼를 받았는데 "그래서 뭘 잘하세요?"에 답이 막힌다', '팀장이 되고 나서 위아래 평판이 같이 흔들린다', '같이 일하는 사람들 사이에서 자꾸 오해를 산다', '회사 밖에서 나를 뭐라고 소개할지 모르겠다', '한 번 꼬인 이미지를 다시 세우고 싶다'].map((t, i) => (
              <tr key={i}><td className="c-no">{nn(i)}</td><td>{t}</td><td className="c-chk"><input type="checkbox" aria-label={t} /></td></tr>
            ))}
          </tbody>
        </table>
        <Note><b>2개 이상</b> 해당된다면, 위 목록에서 지금 제일 오래 붙잡고 있는 장면 하나부터 시작하는 게 좋습니다.</Note>
      </Sec>

      {mine.length > 0 && (
        <Sec n="03" title="이 기기에 남은 결과" hint={<Link to="/mine">전체 보기 →</Link>}>
          <table className="ktbl">
            <thead><tr><th className="c-no">#</th><th>상황</th><th>유형</th><th className="c-r">날짜</th></tr></thead>
            <tbody>
              {mine.map((r, i) => (
                <tr key={r.id} className="link-row"><td className="c-no">{nn(i)}</td><td><Link to={`/r/${r.id}`}>{SITUATIONS.find((s) => s.id === r.sid)?.title}</Link></td><td>{TYPES[r.score.type]?.name}</td><td className="c-r">{fmtDate(r.at)}</td></tr>
              ))}
            </tbody>
          </table>
        </Sec>
      )}

      <div className="navy">
        <div>
          <h3>시작하기 전에</h3>
          <p>주관식은 다듬지 말고 혼잣말 그대로 적어 주세요. 다듬은 문장에는 습관이 덜 보입니다.<br />마음이 2주 넘게 무겁다면 테스트보다 사람이 먼저입니다. 1577-0199 · 109</p>
        </div>
        <div>
          <h3>같이 보면 좋은 것</h3>
          <Link to="/traps"><b>01</b> 《생각의 함정 10가지》</Link>
          <Link to="/shelf"><b>02</b> 《이론과 책》</Link>
          <Link to="/method"><b>03</b> 《만든 방식과 한계》</Link>
        </div>
      </div>
      <PageFoot title="나도 모르던, 내 평판 - 이미지" page="01" />
    </div></main>
  );
}
