import { box } from './trial.js';
// 이 기기에서만 쓰는 저장소. 진행 중인 응답(draft)과 끝난 결과(results).
const get = (k, d) => { try { const v = box.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const set = (k, v) => { try { box.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } };
const del = (k) => { try { box.removeItem(k); } catch (e) { /* 무시 */ } };

const DRAFT = 'rp5.draft';
const RES = 'rp5.results';

export const draft = {
  load: (sid) => { const d = get(DRAFT, null); return d && d.sid === sid ? d : null; },
  any: () => get(DRAFT, null),
  save: (d) => set(DRAFT, d),
  clear: () => del(DRAFT),
};

export const results = {
  all: () => get(RES, []),
  get: (id) => get(RES, []).find((r) => r.id === id) || null,
  add: (r) => {
    const list = get(RES, []);
    // 지운 결과가 있어도 번호가 겹치지 않게, 지금까지의 가장 큰 번호 다음으로 매긴다.
    const max = list.reduce((m, x) => Math.max(m, parseInt(String(x.id).slice(2), 10) || 1000), 1000);
    const id = `R-${max + 1}`;
    const rec = { ...r, id, at: new Date().toISOString() };
    set(RES, [rec, ...list].slice(0, 30));
    return rec;
  },
  patch: (id, p) => {
    const list = get(RES, []);
    let out = null;
    set(RES, list.map((r) => (r.id === id ? (out = { ...r, ...p }) : r)));
    return out;
  },
  remove: (id) => set(RES, get(RES, []).filter((r) => r.id !== id)),
};

// 이용자 본인의 Claude API 키. '이 기기에 기억'을 고르면 localStorage, 아니면 이 탭(sessionStorage)에만.
const KEY = 'rp5.apikey';
export const apiKey = {
  get: () => { try { return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ''; } catch (e) { return ''; } },
  remembered: () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } },
  set: (k, remember) => {
    try {
      sessionStorage.removeItem(KEY); localStorage.removeItem(KEY);
      if (k) (remember ? localStorage : sessionStorage).setItem(KEY, k.trim());
    } catch (e) { /* 저장 불가 */ }
  },
  clear: () => { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) { /* 무시 */ } },
};
