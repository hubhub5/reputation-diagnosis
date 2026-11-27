// 선택형 채점. 축 점수는 -1(숨김·내 언어)에서 +1(드러냄·상대 언어) 사이 평균. 척도는 0에서 100.
import { questionsFor, LIKERT } from '../data/questions.js';
import { typeOf } from '../data/types.js';

export function scoreTest(sid, picks, likert) {
  const qs = questionsFor(sid);
  const ax = { V: [], L: [] };
  const extraD = [];
  for (const q of qs) {
    const p = picks[q.id];
    if (!p) continue;
    const val = q[p][1];
    if (q.ax === 'D') extraD.push(...val);
    else ax[q.ax].push(val);
  }
  const avg = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
  // 동점이면 그 축의 마지막 응답 방향을 따른다.
  const tie = (xs) => (xs.length ? xs[xs.length - 1] : -1);
  const V = avg(ax.V), L = avg(ax.L);
  const type = typeOf(V === 0 ? tie(ax.V) : V, L === 0 ? tie(ax.L) : L);

  const sc = { R: [], K: [], E: [] };
  for (const k of LIKERT) if (likert[k.id]) sc[k.sc].push(likert[k.id]);
  const pct = (xs) => (xs.length ? Math.round(((avg(xs) - 1) / 4) * 100) : null);
  return { V, L, type, n: { V: ax.V.length, L: ax.L.length }, scales: { R: pct(sc.R), K: pct(sc.K), E: pct(sc.E) }, extraD };
}

export const band = (v) => (v == null ? '자료 부족' : v >= 70 ? '높음' : v >= 40 ? '중간' : '낮음');
