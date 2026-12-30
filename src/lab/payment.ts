/** Paying over a line that drops. The customer sees the same error wherever it broke, and the retry decides whether they pay twice. */
export type Cut = 'none' | 'going' | 'coming';
export const PRICE = 390;

export const CUTS: Record<Cut, { nameTh: string }> = {
  none: { nameTh: 'ไม่หลุด' },
  going: { nameTh: 'หลุดขาไป' },
  coming: { nameTh: 'หลุดขากลับ' },
};

export interface State { charges: number; tries: number; paid: boolean; savedKey: boolean }
export const fresh = (): State => ({ charges: 0, tries: 0, paid: false, savedKey: false });

export type Stop = 'cut-going' | 'cut-coming' | 'answered';
export interface Trip { state: State; stop: Stop; charged: boolean; replayed: boolean }

/** One press of the pay button. The line only drops on the first press */
export function pay(s: State, cut: Cut, withKey: boolean): Trip {
  const now = s.tries === 0 ? cut : 'none';
  const tries = s.tries + 1;
  if (now === 'going') return { state: { ...s, tries }, stop: 'cut-going', charged: false, replayed: false };
  const replayed = withKey && s.savedKey;
  const charged = !replayed;
  const paid = now !== 'coming';
  return {
    state: { charges: s.charges + (charged ? 1 : 0), tries, paid, savedKey: s.savedKey || withKey },
    stop: paid ? 'answered' : 'cut-coming', charged, replayed,
  };
}

export function explain(t: Trip): { textTh: string; mood: '' | 'good' | 'bad' } {
  const { charges } = t.state;
  if (t.stop === 'cut-going') return { textTh: 'คำขอไปไม่ถึงร้าน เงินยังอยู่ครบ แต่ลูกค้าเห็นแค่ว่าไม่สำเร็จ และจะกดอีกครั้ง', mood: '' };
  if (t.stop === 'cut-coming') return { textTh: 'ร้านตัดเงินแล้ว แต่คำตอบกลับมาไม่ถึง ลูกค้าเห็นข้อความเดียวกับตอนที่ยังไม่ถูกตัด และจะกดอีกครั้ง', mood: '' };
  if (charges > 1) return { textTh: `ลูกค้าถูกตัดเงิน ${charges} รอบ เพราะร้านแยกไม่ออกว่านี่คือการกดซ้ำหรือการซื้อครั้งใหม่`, mood: 'bad' };
  if (t.replayed) return { textTh: 'ร้านเห็นเลขเดิม รู้ว่าทำไปแล้ว จึงส่งคำตอบเดิมกลับไปโดยไม่ตัดเงินอีก', mood: 'good' };
  return { textTh: t.state.tries > 1 ? 'รอบแรกไปไม่ถึงร้าน รอบนี้จึงเป็นการตัดเงินครั้งแรก ถูกต้องแล้ว' : 'จ่ายผ่านในครั้งเดียว ลองเลือกให้เน็ตหลุดดู', mood: 'good' };
}
