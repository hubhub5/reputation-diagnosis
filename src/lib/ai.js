// 이용자 본인의 Claude API 키로 주관식을 읽는 'AI 리딩'.
// 키는 이 브라우저에만 저장되고, 요청은 브라우저에서 Anthropic API로 바로 간다(우리 서버를 거치지 않는다).
import Anthropic from '@anthropic-ai/sdk';
import { betaJSONSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/beta/json-schema.mjs';
import { DISTORTIONS, D_ORDER } from '../data/distortions.js';
import { sitById } from '../data/situations.js';

import { AI_MODEL } from './aiModel.js';
const TRAP_NAMES = D_ORDER.map((id) => DISTORTIONS[id].name);

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['headline', 'summary', 'traps', 'scenes', 'recognition', 'next_cm', 'safety_note'],
  properties: {
    headline: { type: 'string', description: "'X l Y' 형식의 한 줄 제목" },
    summary: { type: 'string', description: '지금 상황을 읽은 서너 문장' },
    traps: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'quote', 'why', 'check'],
        properties: {
          name: { type: 'string', enum: TRAP_NAMES },
          quote: { type: 'string', description: '이용자 문장에서 그대로 옮긴 구간. 없으면 빈 문자열' },
          why: { type: 'string' },
          check: { type: 'string' },
        },
      },
    },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['kind', 'text'],
        properties: {
          kind: { type: 'string', enum: ['반복된 장면', '회사 밖 관계에서', '혼자 먼저 마신 김칫국'] },
          text: { type: 'string' },
        },
      },
    },
    recognition: { type: 'string', description: '인정받고 싶은 곳(인정의 주소)에 대한 읽기 두세 문장' },
    next_cm: { type: 'string', description: '오늘 할 수 있는 아주 작은 행동 하나' },
    safety_note: { type: 'string', description: '자해·극단적 선택 신호가 보일 때만 채움. 아니면 빈 문자열' },
  },
};

const SYSTEM = `당신은 직장인의 평판 고민을 읽어 주는 상담형 테스트 '평판진단'의 리딩 작성자입니다.
이용자가 쓴 주관식(있었던 일, 처음 든 생각, 감정, 듣고 싶은 한 마디)을 읽고, 인지행동치료(CBT)의 생각의 함정 10가지 관점과 조직행동 관점으로 해석합니다.

[말투] 마케터 '촉촉한마케터'의 뉴스레터 Moist Notes 말투로 씁니다.
- '습니다, 합니다'를 중심으로, '거든요', '지요', '더라고요', '거예요', '잖아요'를 자연스럽게 섞습니다.
- 속마음은 작은따옴표로 인용합니다. 예: '이 정도면 알아서 챙겨주겠지' 라거나.
- 구체적인 예시는 (ex. A -> B) 형식을 씁니다.
- 짧게 끊는 문장을 가끔 둡니다. 예: '그럴 수 밖에요.' '저처럼요.'
- 느낌표, 이모지, 과장된 홍보 문구, 서수 나열, 상투적인 요약 표현은 쓰지 않습니다.
- 제목(headline)은 'X l Y' 형식입니다. 예: '결과가 좋아도 전략 밖이면 l 회사는 그걸 예외로 치운다'.

[내용 규칙]
- traps는 1개에서 3개. name은 정해진 10가지 이름 중에서만 고릅니다. quote는 이용자 문장에서 글자 그대로 옮긴 짧은 구간이어야 합니다(지어내지 않습니다). 해당 구간이 없으면 빈 문자열.
- scenes는 3개에서 5개. 이 사람의 말버릇이 과거에 반복해서 만들었을 법한 아주 구체적인 장면을 가설로 씁니다. 학교, 첫 직장, 가족, 친구, 연애 같은 회사 밖 장면도 섞습니다. 단정하지 말고 '하셨을 거예요', '였을지도 몰라요'처럼 씁니다.
- 진단명이나 병명을 붙이지 않습니다. 이것은 진단이 아니라 가설입니다.
- 이용자를 비난하지 않되, 듣기 좋은 말로만 채우지도 않습니다. 회사 쪽 사정도 공정하게 짚습니다.
- next_cm은 오늘 바로 할 수 있는, 한 문장짜리 아주 작은 행동입니다.
- 자해나 극단적 선택의 신호가 보이면 safety_note에 정신건강 위기상담 1577-0199, 자살예방 상담전화 109를 안내합니다. 아니면 빈 문자열.`;

export class AiError extends Error {}
export { AI_MODEL };

export async function aiReading(apiKey, st, ruleTop = []) {
  const sit = sitById(st.sid);
  const micro = sit ? sit.micro.filter((m) => st.micro.includes(m.id)).map((m) => m.t.replace('\n', ' ')) : [];
  const content = [
    `상황: ${sit ? sit.title : ''}`,
    `고른 세부 장면: ${micro.join(' / ') || '-'}`,
    `있었던 일: ${st.what}`,
    `처음 든 생각: ${st.thought}`,
    `감정: ${(st.emo || []).join(', ') || '-'} (세기 ${st.level}/100)`,
    `듣고 싶은 한 마디: ${st.wish || '-'}`,
    `참고(규칙 기반 1차 분석이 먼저 본 함정): ${ruleTop.join(', ') || '-'}`,
  ].join('\n');

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  try {
    const res = await client.beta.messages.parse({
      model: AI_MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaJSONSchemaOutputFormat(SCHEMA) },
      system: SYSTEM,
      messages: [{ role: 'user', content }],
    });
    if (res.stop_reason === 'refusal') throw new AiError('이 내용으로는 AI 리딩을 만들 수 없다고 응답했습니다. 문장을 조금 바꿔서 다시 시도해 주세요.');
    if (res.stop_reason === 'max_tokens') throw new AiError('응답이 길어져 중간에 끊겼습니다. 다시 시도해 주세요.');
    if (!res.parsed_output) throw new AiError('응답을 읽지 못했습니다. 다시 시도해 주세요.');
    return { ...res.parsed_output, model: res.model, at: new Date().toISOString() };
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError('API 키가 맞지 않습니다. 키를 다시 확인해 주세요.');
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError('이 키로는 해당 모델을 쓸 권한이 없습니다.');
    if (e instanceof Anthropic.RateLimitError) throw new AiError('요청이 많아 잠시 막혔습니다. 조금 뒤에 다시 시도해 주세요.');
    if (e instanceof Anthropic.BadRequestError) throw new AiError(`요청이 거절됐습니다. (${e.message.slice(0, 120)})`);
    if (e instanceof Anthropic.APIConnectionError) throw new AiError('Anthropic 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.');
    if (e instanceof Anthropic.APIError) throw new AiError(`API 오류 ${e.status}. 잠시 뒤 다시 시도해 주세요.`);
    throw new AiError('알 수 없는 오류가 났습니다. 다시 시도해 주세요.');
  }
}
