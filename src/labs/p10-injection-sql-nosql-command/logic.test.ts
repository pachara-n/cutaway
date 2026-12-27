import { describe, expect, it } from 'vitest';
import { simulateInjection } from './logic';

describe('p10-injection-sql-nosql-command logic', () => {
  it('flags SQLi, NoSQLi, and Command Injection when attack payload is sent', () => {
    const sqli = simulateInjection({ mode: 'sqli_concat', sliderValue: 0, toggleOn: true });
    expect(sqli.hud.find((h) => h.label === 'ผลลัพธ์')?.tone).toBe('fault');
    expect(sqli.scene.nodes.some((n) => n.id === 'db' && n.fault)).toBe(true);

    const nosql = simulateInjection({ mode: 'nosql_operator', sliderValue: 0, toggleOn: true });
    expect(nosql.hud.find((h) => h.label === 'ช่องโหว่')?.value).toBe('NoSQLi');
    expect(nosql.scene.nodes.some((n) => n.id === 'mongo' && n.fault)).toBe(true);

    const cmd = simulateInjection({ mode: 'cmd_shell', sliderValue: 0, toggleOn: true });
    expect(cmd.hud.find((h) => h.label === 'ผลลัพธ์')?.value).toBe('ยึดเครื่อง (RCE)');
  });

  it('neutralizes attack payloads when parameterized queries and allowlists are enforced', () => {
    const safe = simulateInjection({ mode: 'parameterized_safe', sliderValue: 0, toggleOn: true });
    expect(safe.hud.find((h) => h.label === 'แยก Data')?.value).toBe('แยกขาด 100%');
    expect(safe.hud.find((h) => h.label === 'ผลโจมตี')?.tone).toBe('hit');
    expect(safe.scene.nodes.every((n) => !n.fault)).toBe(true);
  });
});
