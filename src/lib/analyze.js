// 주관식 분석. 규칙 기반이다: 말버릇(cues) 일치 + 감정 단어 + 고른 세부 고민의 사전 가중치.
// 결과는 "확정"이 아니라 "확인해볼 가설"로만 보여준다.
import { DISTORTIONS, D_ORDER, EMO_PULL, WISH, WISH_NONE } from '../data/distortions.js';
import { sitById } from '../data/situations.js';

const W = { text: 2, thought: 3, emo: 1, prior: 1 };

export function sentences(text) {
  return (text || '').replace(/[ \t]+/g, ' ').split(/(?<=[.?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
}

function find(text, re) {
  for (const s of sentences(text)) {
    const m = s.match(re);
    if (m) return { s, hit: m[0] };
  }
  return null;
}

function hash(str) { let h = 7; for (const c of str || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

export function analyze({ sid, micro = [], what = '', thought = '', wish = '', emo = [], level = 50, extraD = [] }) {
  const sit = sitById(sid);
  const ms = sit ? sit.micro.filter((m) => micro.includes(m.id)) : [];
  const out = {};
  for (const id of D_ORDER) out[id] = { id, score: 0, hits: [] };

  for (const id of D_ORDER) {
    for (const re of DISTORTIONS[id].cues) {
      // 말버릇마다 점수는 따로 더하고, 같은 문장은 한 번만 인용한다.
      const t = find(thought, re);
      if (t) { out[id].score += W.thought; if (!out[id].hits.some((h) => h.s === t.s)) out[id].hits.push({ ...t, from: '생각' }); }
      const w = find(what, re);
      if (w) { out[id].score += W.text; if (!out[id].hits.some((h) => h.s === w.s)) out[id].hits.push({ ...w, from: '상황' }); }
    }
  }
  const strong = level >= 70 ? 1.5 : 1;
  for (const e of emo) for (const id of EMO_PULL[e] || []) out[id].score += W.emo * strong;
  for (const m of ms) for (const id of m.d) out[id].score += W.prior;
  for (const id of extraD) out[id].score += 1;

  const ranked = D_ORDER.map((id) => out[id]).sort((a, b) => b.score - a.score || b.hits.length - a.hits.length);
  const top = ranked.filter((d) => d.score > 0).slice(0, 3);

  // 문장 습관: 평판에 직접 걸리는 말버릇
  const all = `${what} ${thought}`;
  const count = (re) => (all.match(re) || []).length;
  const habits = {
    self: count(/제가|내가|저를|나를|저는|나는|제 |내 /g),
    we: count(/우리|저희|팀이|팀원|같이|함께|덕분|동료|도와/g),
    num: count(/\d+(\.\d+)?\s*(배|%|퍼센트|억|만|천|명|건|개|년|개월|분기|시간)?|[두세네다섯열]\s?배/g),
    org: count(/메인|전략|방향|목표|우선순위|KPI|고객|회사가 원|사업/g),
    other: count(/회사(에서|는|가)|팀장(이|은|님이)|윗선|상사(가|는)|대표(가|는|님이)/g),
    feel: count(/것 같|느낌|기분/g),
  };

  const wishT = WISH.find((w) => w.re.test(wish)) || WISH_NONE;

  return { top, ranked, habits, wish: wishT, seed: hash(what + thought + wish) };
}

// 리딩 카드: 과거 장면 가설. 상위 함정 두세 개 + 상황 장면에서 고른다.
export function readings(a, sid) {
  const sit = sitById(sid);
  const cards = [];
  const pick = (arr, k) => arr[(a.seed + k) % arr.length];
  const [d1, d2, d3] = a.top;
  if (d1) {
    const D = DISTORTIONS[d1.id];
    cards.push({ key: `${d1.id}.p0`, d: d1.id, kind: '반복된 장면', t: pick(D.past, 0) });
    cards.push({ key: `${d1.id}.p1`, d: d1.id, kind: '반복된 장면', t: pick(D.past, 1) });
  }
  if (d2) cards.push({ key: `${d2.id}.p0`, d: d2.id, kind: '반복된 장면', t: pick(DISTORTIONS[d2.id].past, 2) });
  if (sit) {
    cards.push({ key: `${sid}.s0`, d: null, kind: '이 상황에서 반복된 갈등', t: pick(sit.scenes, 0) });
    cards.push({ key: `${sid}.s1`, d: null, kind: '이 상황에서 반복된 갈등', t: pick(sit.scenes, 1) });
  }
  if (d1) cards.push({ key: `${d1.id}.out`, d: d1.id, kind: '회사 밖 관계에서', t: DISTORTIONS[d1.id].out });
  const kd = d2 || d1;
  if (kd) cards.push({ key: `${kd.id}.kim`, d: kd.id, kind: '혼자 먼저 마신 김칫국', t: DISTORTIONS[kd.id].kimchi });
  if (d3) cards.push({ key: `${d3.id}.out`, d: d3.id, kind: '회사 밖 관계에서', t: DISTORTIONS[d3.id].out });
  const seen = new Set();
  return cards.filter((c) => (seen.has(c.t) ? false : seen.add(c.t)));
}
