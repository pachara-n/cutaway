import { describe, expect, it } from 'vitest';
import { simulateXssCsrf } from './logic';

describe('p10-xss-and-csrf logic', () => {
  it('distinguishes XSS (tricking user browser) from CSRF (tricking our server)', () => {
    const xss = simulateXssCsrf({ mode: 'xss_attack', sliderValue: 0, toggleOn: false });
    expect(xss.hud.find((h) => h.label === 'ฝั่งถูกหลอก')?.value).toBe('เบราว์เซอร์เหยื่อ');
    expect(xss.hud.find((h) => h.label === 'Token/Cookie')?.tone).toBe('fault');

    const csrf = simulateXssCsrf({ mode: 'csrf_attack', sliderValue: 0, toggleOn: true });
    expect(csrf.hud.find((h) => h.label === 'ฝั่งถูกหลอก')?.value).toBe('เซิร์ฟเวอร์เรา');
    expect(csrf.hud.find((h) => h.label === 'HttpOnly')?.value).toBe('กันไม่ได้!');
  });

  it('blocks XSS and CSRF when defense-in-depth controls are enabled', () => {
    const xssDef = simulateXssCsrf({ mode: 'xss_defense', sliderValue: 0, toggleOn: true });
    expect(xssDef.hud.find((h) => h.label === 'กัน XSS')?.tone).toBe('hit');

    const csrfDef = simulateXssCsrf({ mode: 'csrf_defense', sliderValue: 0, toggleOn: true });
    expect(csrfDef.hud.find((h) => h.label === 'คำขอปลอม')?.value).toBe('โดน 403!');
    expect(csrfDef.scene.nodes.every((n) => !n.fault)).toBe(true);
  });
});
