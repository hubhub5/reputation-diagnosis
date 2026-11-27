import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DISTORTIONS, D_ORDER } from '../data/distortions.js';
import { THEORY, BOOKS } from '../data/library.js';
import { SITUATIONS } from '../data/situations.js';
import { TYPES } from '../data/types.js';
import { results } from '../lib/store.js';
import { Sec, KitHead, InfoRow, Note, PageFoot, fmtDate, nn } from '../components/ui.jsx';
import { BookTable } from './Result.jsx';
import { KeyPanel } from '../components/Ai.jsx';
import { AI_MODEL } from '../lib/aiModel.js';

export function Traps() {
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="생각의 함정 10가지" bold="생각의 함정," light="이름을 붙이면 보인다" />
      <InfoRow items={[['FOR', '같은 일로 자꾸 억울하거나 불안해지는 사람'], ['BASE', 'Beck Institute 생각 검토 워크시트, Burns (1980)'], ['NOTE', '병명이 아니라 생각 습관', '.7fr']]} />
      <blockquote className="lead">누구에게나 있는 생각 습관입니다. 한 생각에 이름이 여러 개 겹치기도 합니다. 주관식 문장에서 찾는 목록이 바로 이 <b>10가지</b>입니다.</blockquote>
      <Sec n="01" title="10가지 목록" hint="점검 질문은 소리 내어 읽어 보면 좋습니다">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">이름</th><th>쉽게 말하면</th><th className="c-w2">점검 질문</th></tr></thead>
          <tbody>
            {D_ORDER.map((id, i) => {
              const D = DISTORTIONS[id];
              return <tr key={id}><td className="c-no">{nn(i)}</td><td><b>{D.name}</b></td><td>{D.gloss}</td><td className="blue">{D.check}</td></tr>;
            })}
          </tbody>
        </table>
      </Sec>
      <Sec n="02" title="회사에서 자주 나오는 모양" hint="왼쪽을 오른쪽으로">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>처음 든 생각</th><th>다시 쓰면</th></tr></thead>
          <tbody>
            {[['"회사에서 저를 잘 대우해주지 않는 것 같아요."', '"이번 성과를 회사가 어떤 기준으로 봤는지, 아직 들은 적이 없다."'],
              ['"역시 이 회사는 새로운 건 다 싫어해."', '"이번 결정에서는 리스크를 크게 본 사람이 많았다."'],
              ['"팀장이 답장을 안 하는 걸 보니 내 제안이 싫은가 봐."', '"답장이 없다는 것만 사실이다. 내일 회의에서 직접 묻는다."'],
              ['"운 좋게 붙은 거면 어떡하지."', '"면접관은 내가 한 말을 듣고 뽑았다. 운으로 붙는 면접은 드물다."']].map(([a, b], i) => (
              <tr key={i}><td className="c-no">{nn(i)}</td><td className="strike">{a}</td><td>{b}</td></tr>
            ))}
          </tbody>
        </table>
      </Sec>
      <Sec n="03" title="5분 생각 기록 양식" hint="종이에 그대로 옮겨 써도 됩니다">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">칸</th><th>적는 것</th></tr></thead>
          <tbody>
            {[['상황', '언제, 어디서, 누가'], ['처음 든 생각', '그 순간 떠오른 문장 그대로'], ['감정 · 세기', '0에서 100'], ['함정 이름', '위 표에서 고른다'], ['다른 증거', '반대 사례, 빠뜨린 정보'], ['다음 1cm', '오늘 할 수 있는 아주 작은 행동 하나']].map(([a, b], i) => (
              <tr key={i}><td className="c-no">{nn(i)}</td><td><b>{a}</b></td><td>{b}</td></tr>
            ))}
          </tbody>
        </table>
      </Sec>
      <PageFoot title="생각의 함정 10가지" />
    </div></main>
  );
}

export function Shelf() {
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="이론과 책" bold="결과지 뒤에 있는" light="관점과 책" />
      <InfoRow items={[['THEORY', `${Object.keys(THEORY).length}개`], ['BOOKS', `${Object.keys(BOOKS).length}권`], ['NOTE', '논문 서지는 원문 그대로, 국역본 제목은 판마다 다를 수 있습니다', '2fr']]} />
      <Sec n="01" title="관점과 이론">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">관점</th><th>내용</th></tr></thead>
          <tbody>
            {Object.entries(THEORY).map(([k, t], i) => <tr key={k}><td className="c-no">{nn(i)}</td><td><b>{t.name}</b></td><td>{t.line}<small className="sub">{t.cite}</small></td></tr>)}
          </tbody>
        </table>
      </Sec>
      <Sec n="02" title="책">
        <BookTable ids={Object.keys(BOOKS)} />
      </Sec>
      <PageFoot title="이론과 책" />
    </div></main>
  );
}

export function Method() {
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="만든 방식과 한계" bold="무엇을 보고," light="무엇은 못 보는지" />
      <InfoRow items={[['UPDATED', '2026.11.28'], ['STORAGE', '이 기기 브라우저에만'], ['STATUS', '선택형 문항 파일럿 전']]} />
      <blockquote className="lead">평판이 갈리는 지점은 두 군데입니다. <b>누가 내 일을 알고 있는가</b>, 그리고 그 사람이 알아듣는 말로 전해졌는가. 앞의 것을 드러냄, 뒤의 것을 번역이라고 불렀습니다. PIE 모형의 노출과 이슈 셀링 연구에서 가져온 생각입니다.</blockquote>
      <Sec n="01" title="구성">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th className="c-w">단계</th><th>내용</th></tr></thead>
          <tbody>
            <tr><td className="c-no">01</td><td><b>상황</b></td><td>{SITUATIONS.length}개 상황, 세부 장면 {SITUATIONS.reduce((s, x) => s + x.micro.length, 0)}개. 세부 장면마다 진단, 할 일, 다음 1cm, 이론과 책이 붙어 있습니다.</td></tr>
            <tr><td className="c-no">02</td><td><b>주관식</b></td><td>있었던 일, 처음 든 생각, 감정과 세기, 듣고 싶은 한 마디. CBT 생각 기록지 앞부분을 그대로 썼습니다.</td></tr>
            <tr><td className="c-no">03</td><td><b>리딩</b></td><td>생각의 함정 10가지마다 말버릇 목록을 만들어 뒀습니다. 쓴 문장에서 겹치는 구간을 찾고, 고른 감정과 장면 점수를 더해 위에서 세 개를 고릅니다.</td></tr>
            <tr><td className="c-no">04</td><td><b>선택형</b></td><td>둘 중 하나 고르는 13문항. 드러냄과 번역 두 축에 6문항씩, 마지막 하나는 생각의 함정 점수에 더합니다.</td></tr>
            <tr><td className="c-no">05</td><td><b>척도</b></td><td>1-5 척도 9문항. 인정 의존, 김칫국 지수, 확인 습관을 3문항씩.</td></tr>
            <tr><td className="c-no">06</td><td><b>유형</b></td><td>{Object.values(TYPES).map((t) => t.name).join(', ')}. 두 축의 부호로 정합니다.</td></tr>
          </tbody>
        </table>
      </Sec>
      <Sec n="02" title="한계" hint="해당되면 결과를 가볍게 보세요">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>알아 둘 점</th></tr></thead>
          <tbody>
            {['주관식 분석은 규칙으로 돌아갑니다. 뜻은 모릅니다. 반어도, 남의 말을 옮긴 문장도 그대로 셉니다.', '과거 장면 중에는 누구에게나 조금씩 맞는 문장이 섞여 있습니다(바넘 효과). 그래서 본인이 "아니야"라고 한 건 결과에서 내립니다.', '선택형은 아직 파일럿 전입니다. 신뢰도, 타당도 자료가 없습니다.', '진단서가 아닙니다. 채용이나 인사 평가에 쓰지 않습니다.'].map((t, i) => <tr key={i}><td className="c-no">{nn(i)}</td><td>{t}</td></tr>)}
          </tbody>
        </table>
        <Note>응답은 이 브라우저에만 남습니다. 서버로 보내지 않습니다. 단, <Link to="/ai">AI 리딩</Link>을 직접 누르면 그때의 문장만 Anthropic API로 전송됩니다. <Link to="/mine">내 결과</Link>에서 지울 수 있습니다.</Note>
      </Sec>
      <div className="navy">
        <div><h3>도움 받을 곳</h3><p>정신건강 위기상담 1577-0199 (24시간)<br />자살예방 상담전화 109 (24시간)</p></div>
        <div><h3>같이 보면 좋은 것</h3><Link to="/traps"><b>01</b> 《생각의 함정 10가지》</Link><Link to="/shelf"><b>02</b> 《이론과 책》</Link></div>
      </div>
      <PageFoot title="만든 방식과 한계" />
    </div></main>
  );
}

export function Mine() {
  const [list, setList] = useState(results.all());
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="내 결과" bold="이 기기에 남은" light="결과지" />
      <InfoRow items={[['COUNT', `${list.length}건`], ['STORAGE', '이 브라우저에만 남아 있습니다. 다른 기기에서는 보이지 않습니다.', '3fr']]} />
      <Sec n="01" title="결과 목록">
        {list.length === 0 ? <Note>아직 없습니다. <Link to="/">상황 고르기</Link></Note> : (
          <table className="ktbl">
            <thead><tr><th className="c-no">#</th><th>상황</th><th className="c-w">유형</th><th className="c-w">날짜</th><th className="c-chk" /></tr></thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={r.id} className="link-row">
                  <td className="c-no">{nn(i)}</td>
                  <td><Link to={`/r/${r.id}`}>{SITUATIONS.find((s) => s.id === r.sid)?.title}</Link></td>
                  <td>{TYPES[r.score.type]?.name}</td>
                  <td>{fmtDate(r.at)}</td>
                  <td className="c-chk"><button type="button" className="x" onClick={() => { results.remove(r.id); setList(results.all()); }}>지우기</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Sec>
      <PageFoot title="내 결과" />
    </div></main>
  );
}

export function AiPage() {
  return (
    <main className="page"><div className="sheet">
      <KitHead kicker="AI 리딩" bold="내 Claude API 키로" light="한 번 더 읽기" />
      <InfoRow items={[['MODEL', AI_MODEL], ['COST', '한 번에 몇십 원에서 백몇십 원, 키 주인 계정에서'], ['STORAGE', '키는 이 브라우저에만']]} />
      <blockquote className="lead">기본 리딩은 정해 둔 말버릇만 찾는 규칙이라, 뜻까지는 읽지 못합니다. 본인의 <b>Claude API 키</b>를 넣어 두시면, 리딩 단계와 결과지에서 Claude가 쓴 문장을 직접 읽고 해석해 드립니다. 키는 저희 서버로 오지 않습니다. 애초에 저희 서버가 없거든요.</blockquote>
      <Sec n="01" title="키 넣기" hint="sk-ant- 로 시작하는 키">
        <KeyPanel />
        <Note>키는 <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">console.anthropic.com</a> 의 API Keys 메뉴에서 만들 수 있습니다. 이 사이트 전용으로 새 키를 하나 만들고, 월 사용 한도를 낮게 걸어 두시는 걸 권합니다.</Note>
      </Sec>
      <Sec n="02" title="알아 두실 점">
        <table className="ktbl">
          <thead><tr><th className="c-no">#</th><th>내용</th></tr></thead>
          <tbody>
            {['AI 리딩 버튼을 누를 때만, 쓴 문장이 브라우저에서 Anthropic API로 바로 전송됩니다. 누르지 않으면 아무것도 나가지 않습니다.',
              "키는 '이 기기에 기억'을 켜면 이 브라우저의 localStorage에, 끄면 이 탭에만 남습니다. 공용 컴퓨터에서는 끄고 쓰세요.",
              '브라우저에 저장된 키는, 같은 컴퓨터를 쓰는 사람이나 브라우저 확장 프로그램이 볼 수 있습니다. 그래서 이 사이트 전용 키와 사용 한도를 권합니다.',
              '요금은 키 주인의 Anthropic 계정에 청구됩니다. 리딩 한 번에 대략 몇십 원에서 백몇십 원 정도입니다.',
              'AI 리딩도 진단이 아니라 가설입니다. 맞는지는 본인이 정합니다.'].map((t, i) => <tr key={i}><td className="c-no">{nn(i)}</td><td>{t}</td></tr>)}
          </tbody>
        </table>
      </Sec>
      <PageFoot title="AI 리딩" />
    </div></main>
  );
}
