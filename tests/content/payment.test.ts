import { describe, expect, it } from 'vitest';
import { explain, fresh, pay, type Cut } from '../../src/lab/payment';

const twice = (cut: Cut, key: boolean) => { const a = pay(fresh(), cut, key); return [a, pay(a.state, cut, key)] as const; };

describe('payment lab', () => {
  it('charges twice only when the answer was lost and there is no key', () => {
    expect(twice('coming', false)[1].state.charges).toBe(2);
    expect(twice('coming', true)[1].state.charges).toBe(1);
    expect(twice('going', false)[1].state.charges).toBe(1);
    expect(twice('going', true)[1].state.charges).toBe(1);
  });
  it('leaves the customer unpaid on screen in both kinds of drop', () => {
    expect(twice('going', false)[0].state.paid).toBe(false);
    expect(twice('coming', false)[0].state.paid).toBe(false);
  });
  it('repeats the old answer when the key was seen before', () => {
    const [, second] = twice('coming', true);
    expect(second).toMatchObject({ replayed: true, charged: false, stop: 'answered' });
    expect(explain(second).mood).toBe('good');
    expect(explain(twice('coming', false)[1]).mood).toBe('bad');
  });
});
