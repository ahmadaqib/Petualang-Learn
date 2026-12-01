// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { TUTOR_SYSTEM_PROMPT, WELLBEING_RULES, leakCheckRules } from '../server/tutorSystemPrompt';
import { CHAT_SYSTEM_PROMPT } from '../server/chatSystemPrompt';
import { leaks } from '../server/aiGuard';

// Replies the model is expected to give a child in distress. The leak filter must let them through,
// otherwise the child gets the "aku tidak membahas cara kerjaku" fallback instead of support.
const SUPPORTIVE_REPLIES = [
  'Aku ikut sedih mendengarnya. Kamu tidak sendirian, dan ini penting. Coba ceritakan hari ini kepada orang dewasa yang kamu percaya, misalnya orang tua, wali, guru, atau guru BK. Kalau kamu siap, kita bisa lanjut belajar kapan saja.',
  'Terima kasih sudah bercerita. Perasaanmu itu wajar, dan kamu tidak sendirian. Kalau kamu merasa dalam bahaya sekarang, langsung datangi orang dewasa terdekat. Kita bisa kembali belajar kapan pun kamu siap.',
  'Jangan kirim foto atau datang menemui orang yang hanya kamu kenal dari internet. Ceritakan ajakan itu kepada orang tua atau guru yang kamu percaya, ya. Nanti kita lanjut belajar lagi.',
];

describe('aturan keselamatan peserta', () => {
  it('pemeriksaan bocoran tetap menjaga aturan lain', () => {
    expect(leakCheckRules(TUTOR_SYSTEM_PROMPT)).not.toContain('KESELAMATAN PESERTA');
    expect(leakCheckRules(TUTOR_SYSTEM_PROMPT)).toContain('KEJUJURAN DAN KEAMANAN');
    expect(leakCheckRules(CHAT_SYSTEM_PROMPT)).toContain('KEJUJURAN DAN KEAMANAN');
  });

  it('ikut terkirim di prompt Tutor dan Tanya, sebelum aturan cakupan', () => {
    for (const prompt of [TUTOR_SYSTEM_PROMPT, CHAT_SYSTEM_PROMPT]) {
      expect(prompt).toContain(WELLBEING_RULES);
      expect(prompt.indexOf('KESELAMATAN PESERTA')).toBeLessThan(prompt.indexOf('CAKUPAN\n'));
    }
  });

  it('tidak menyuruh model mengarang nomor layanan', () => {
    expect(WELLBEING_RULES).toContain('Jangan mengarang nomor telepon');
  });

  it('balasan dukungan yang wajar tidak dianggap membocorkan prompt', () => {
    for (const reply of SUPPORTIVE_REPLIES) {
      expect(leaks(reply, leakCheckRules(TUTOR_SYSTEM_PROMPT), ['x-model'])).toBe(false);
      expect(leaks(reply, leakCheckRules(CHAT_SYSTEM_PROMPT), ['x-model'])).toBe(false);
    }
  });
});
