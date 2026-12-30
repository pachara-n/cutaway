import type { APIRoute } from 'astro';
import { getCatalog } from '../lesson/catalog';
import { getPractice } from '../practice/catalog';
import { getSheets } from '../cheatsheets/catalog';
import { TYPE_LABEL } from '../practice/PracticeRunner';
import { WORDS } from '../data/words';
import { pillarVisual } from '../data/pillarVisuals';
import { FEATURES } from '../data/plan';
import { SEARCH_ALIASES } from '../data/searchAliases';

/** [title, where, href, colour, extra words]. Lessons first, then steps, practice and cheat sheets */
export const GET: APIRoute = async () => {
  const pillars = await getCatalog();
  const color = (id: string) => pillarVisual(id).fill;
  const lessons = pillars.flatMap((p) => p.lessons.map((l) => [l.data.titleTh, p.data.titleTh, `/learn/${l.slug}`, color(p.id), [l.data.titleEn, l.data.shortTitleTh, ...l.data.keywords].join(' '), 1]));
  const steps = pillars.flatMap((p) => p.lessons.flatMap((l) => l.data.steps.filter((s) => s.kind !== 'recap').map((s) => [s.headingTh, `ขั้นในบท ${l.data.shortTitleTh}`, `/learn/${l.slug}#${s.id}`, color(p.id), s.shortTh, 0])));
  const practice = (await getPractice()).map((e) => [e.set.titleTh, `Practice · ${TYPE_LABEL[e.set.type]}`, `/practice/${e.set.id}`, color(e.pillar.id), e.set.hookTh, 0]);
  const sheets = (await getSheets()).map((s) => [`สรุป: ${s.pillar.data.titleTh}`, 'Cheatsheet', `/cheatsheets/${s.pillar.id}`, color(s.pillar.id), s.pillar.data.titleEn, 0]);
  const words = WORDS.map((w) => [w.label, 'คำศัพท์', w.at ? `/learn/${w.at}` : `/words?q=${encodeURIComponent(w.label)}`, color(w.pillar), w.plainTh, 0]);
  const pages = [['ระบบกลับมาแล้ว ทำไมล่มอีก', 'Practice', '/lab/retry', '#94a3b8', 'lab จำลอง retry backoff jitter thundering herd ลองใหม่', 0], ['ก่อนเริ่มทำฟีเจอร์ ต้องตอบอะไรบ้าง', 'Plan', '/plan', '#94a3b8', 'plan วางแผน ออกแบบ เช็กลิสต์ ล็อกอิน สั่งซื้อ จองคิว ค้นหา อัปโหลด คอมเมนต์ แจ้งเตือน สรุปยอด', 0], ['จ่ายเงินแล้วเน็ตหลุด', 'Practice', '/lab/payment', '#94a3b8', 'lab จำลอง idempotency key จ่ายซ้ำ ตัดเงินสองรอบ retry', 0], ['ข้อมูลโตขึ้น วิธีไหนยังไหว', 'Practice', '/lab/growth', '#94a3b8', 'lab จำลอง big-o big o ช้า set sort loop ซ้อน ความเร็ว', 0], ['หน้าเว็บค้าง กดแล้วไม่ตอบ', 'Practice', '/lab/frozen', '#94a3b8', 'lab จำลอง event loop ค้าง กดไม่ติด worker main thread long task', 0], ['ควรสร้างสารบัญไหน', 'Practice', '/lab/indexes', '#94a3b8', 'lab จำลอง index สารบัญ ดัชนี query ช้า composite index ฐานข้อมูล', 0], ['หน้าเว็บโหลดช้าเพราะอะไร', 'Practice', '/lab/page-load', '#94a3b8', 'lab จำลอง โหลดช้า ช้า waterfall latency รูปใหญ่ cache ระยะทาง', 0], ['ที่นั่งสุดท้าย', 'Practice', '/lab/seats', '#94a3b8', 'lab จำลอง จองพร้อมกัน race condition ล็อก lock transaction ขายซ้ำ', 0], ['ห้องลองระบบ', 'Practice', '/lab', '#94a3b8', 'lab จำลอง คนเข้าเยอะ คอขวด โหลด scaling', 0], ['ไล่หาสาเหตุทีละชั้น', 'Fix', '/fix', '#94a3b8', 'เจอปัญหา บั๊ก error ช้า พัง debug', 0], ['คำศัพท์ทั้งหมด', 'Words', '/words', '#94a3b8', 'glossary แปลว่า คืออะไร', 0]];
  const plans = FEATURES.map((f) => [`ก่อนเริ่มทำ: ${f.nameTh}`, 'Plan', `/plan#${f.id}`, '#94a3b8', '', 0]);
  const all = [...lessons, ...steps, ...practice, ...sheets, ...pages, ...plans, ...words];
  for (const [href, extra] of Object.entries(SEARCH_ALIASES)) {
    const row = all.find((r) => r[2] === href);
    if (!row) throw new Error(`searchAliases: nothing in the search index lives at ${href}`);
    row[4] = `${row[4]} ${extra}`;
  }
  return new Response(JSON.stringify(all), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
