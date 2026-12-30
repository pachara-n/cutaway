import { defineSheet } from './types';

const linux = 'p11-linux-processes-signals-ports';
const docker = 'p11-vm-vs-containers-docker';
const secrets = 'p11-config-and-secrets';
const release = 'p11-cicd-and-release-strategies';

export default defineSheet({
  introTh: 'คำสั่งและทางเลือกที่ใช้บ่อยเมื่อพาแอปขึ้นเครื่องจริง ตั้งแต่หาว่าใครจองพอร์ต จนถึงปล่อยเวอร์ชันใหม่โดยเว็บไม่ดับ',
  picks: [
    { whenTh: 'ขึ้นว่าพอร์ตถูกใช้อยู่', useTh: 'หา PID แล้วสั่งปิด: Linux ใช้ ss -ltnp, macOS ใช้ lsof -i :3000, Windows ใช้ netstat -ano', link: { lesson: linux, step: 'find-owner' } },
    { whenTh: 'แอปหยุดเองพร้อมเลข 137', useTh: 'ดูหน่วยความจำ และเวลาที่ใช้ปิดตัว', link: { lesson: linux, step: 'exit-code' } },
    { whenTh: 'แอปในคอนเทนเนอร์รันอยู่ แต่เข้าไม่ได้', useTh: 'ให้แอปฟังที่ 0.0.0.0', link: { lesson: linux, step: 'localhost' } },
    { whenTh: 'แก้โค้ดนิดเดียวแต่สร้างอิมเมจนาน', useTh: 'ย้ายการติดตั้งไลบรารีไว้ก่อน COPY โค้ด', link: { lesson: docker, step: 'cache-order' } },
    { whenTh: 'อิมเมจใหญ่เพราะมีเครื่องมือตอนสร้าง', useTh: 'แบ่ง Dockerfile เป็นสองขั้น', link: { lesson: docker, step: 'two-stage' } },
    { whenTh: 'คีย์หลุดไปกับโค้ด', useTh: 'ยกเลิกคีย์เก่าก่อน แล้วค่อยออกคีย์ใหม่', link: { lesson: secrets, step: 'revoke' } },
    { whenTh: 'ต้องเปลี่ยนชื่อคอลัมน์ที่ใช้อยู่', useTh: 'เพิ่มใหม่ เขียนทั้งคู่ แล้วลบของเก่า', link: { lesson: release, step: 'expand' } },
    { whenTh: 'โค้ดใหม่เสี่ยง อยากให้คนเจอบั๊กน้อย', useTh: 'Canary เริ่มจากลูกค้าส่วนน้อย', link: { lesson: release, step: 'canary' } },
  ],
  flow: {
    titleTh: 'เปลี่ยนชื่อคอลัมน์โดยเว็บไม่พัง',
    items: [
      { nameTh: 'เพิ่มคอลัมน์ใหม่', noteTh: 'ปล่อยให้ว่างได้ v1 ยังทำงานเหมือนเดิม' },
      { nameTh: 'ปล่อย v2', noteTh: 'เขียนทั้งสองคอลัมน์ อ่านจากคอลัมน์เดิม' },
      { nameTh: 'เติมแถวเก่า', noteTh: 'ทำหลัง v1 หมดแล้ว จะได้ไม่มีแถวตกหล่น' },
      { nameTh: 'ปล่อย v3', noteTh: 'อ่านและเขียนเฉพาะคอลัมน์ใหม่' },
      { nameTh: 'ลบคอลัมน์เก่า', noteTh: 'เมื่อ v2 หมด และไม่ต้องถอยกลับแล้ว' },
    ],
  },
  tables: [
    {
      titleTh: 'สัญญาณและเลขตอนจบ',
      cols: ['คำสั่ง', 'สัญญาณ', 'โค้ดดักได้ไหม', 'เลขที่มักเห็น'],
      rows: [
        ['Ctrl+C', 'SIGINT (2)', 'ได้', '130'],
        ['kill PID', 'SIGTERM (15)', 'ได้', '143 หรือ 0 ถ้าปิดเรียบร้อย'],
        ['kill -9 PID', 'SIGKILL (9)', 'ไม่ได้', '137'],
      ],
      noteTh: 'docker stop รอ 10 วินาทีก่อนบังคับปิด ส่วน Kubernetes รอ 30 วินาที ทั้งสองค่าเปลี่ยนได้',
    },
    {
      titleTh: 'VM กับคอนเทนเนอร์',
      cols: ['เรื่อง', 'VM', 'คอนเทนเนอร์'],
      rows: [
        ['เคอร์เนล', 'มีของตัวเอง', 'ใช้ร่วมกับเครื่องจริง'],
        ['หน่วยความจำ', 'ใช้มากกว่า', 'ใช้น้อยกว่า'],
        ['เวลาเริ่ม', 'รอเปิดระบบ', 'ใกล้เคียงเปิดโปรแกรม'],
        ['การแยกจากกัน', 'แน่นหนากว่า', 'พึ่งเคอร์เนลเดียวกัน'],
      ],
    },
    {
      titleTh: 'เลือกวิธีปล่อยเวอร์ชัน',
      cols: ['วิธี', 'เครื่องเพิ่ม', 'ถอยกลับ', 'ถ้ามีบั๊ก'],
      rows: [
        ['Rolling', 'น้อย', 'สลับกลับทีละเครื่อง', 'คนเจอเพิ่มเรื่อยๆ'],
        ['Blue-green', '2 เท่าชั่วคราว', 'เร็ว', 'ทุกคนเจอ'],
        ['Canary', 'น้อย', 'เร็ว', 'ส่วนน้อยเจอ'],
      ],
    },
  ],
  cards: [
    {
      titleTh: 'ปิดแอปให้เรียบร้อย',
      points: ['ได้ SIGTERM แล้วหยุดรับงานใหม่', 'รอให้งานที่ค้างเสร็จ', 'ปิดฐานข้อมูล แล้วจบด้วยเลข 0'],
      code: "process.on('SIGTERM', () => {\n  server.close(() => process.exit(0))\n})",
      watchTh: 'อย่าสั่ง process.exit ต่อจาก server.close() ทันที เพราะงานที่ค้างจะถูกตัด',
      link: { lesson: linux, step: 'graceful' },
    },
    {
      titleTh: 'Dockerfile ตั้งต้นของแอป Node',
      points: ['ติดตั้งไลบรารีก่อนคัดลอกโค้ด', 'ขั้นที่สองมีแค่ของที่ใช้ตอนรัน', 'รันด้วยผู้ใช้ธรรมดา'],
      code: 'FROM node:26-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:26-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY --from=build /app/dist ./dist\nUSER node\nCMD ["node", "dist/server.js"]',
      watchTh: 'เลือก Node เวอร์ชันที่ยังเป็น LTS ดูได้จากหน้า Releases ของ nodejs.org',
      link: { lesson: docker, step: 'missing-deps' },
    },
    {
      titleTh: 'มองเห็นอะไร ใช้ได้เท่าไร',
      points: ['namespaces คุมสิ่งที่โปรเซสมองเห็น', 'cgroups คุมหน่วยความจำและ CPU ที่ใช้ได้', 'Docker ไม่ตั้งเพดานให้ ต้องใส่เอง'],
      code: 'docker run --memory 256m --cpus 1 clinic-queue',
      link: { lesson: docker, step: 'quota' },
    },
    {
      titleTh: 'ค่าที่ตั้งและความลับ',
      points: ['โค้ดรู้แค่ชื่อ ค่าจริงอยู่ที่เครื่องที่รัน', 'อะไรที่ส่งถึงเบราว์เซอร์ ไม่ใช่ความลับ', 'ให้สิทธิ์คีย์น้อยที่สุด และตั้งเพดาน'],
      watchTh: 'ลบบรรทัดที่มีคีย์แล้ว คอมมิตเก่ายังมีอยู่',
      link: { lesson: secrets, step: 'outside' },
    },
    {
      titleTh: 'ปล่อยโดยเว็บไม่ดับ',
      points: ['สร้างอิมเมจครั้งเดียว ใช้ทุกที่', 'รอเครื่องใหม่ตอบว่าพร้อม แล้วค่อยส่งลูกค้าไป', 'ตกลงเกณฑ์ถอยกลับไว้ก่อนปล่อย'],
      watchTh: 'ช่วงสลับมีสองเวอร์ชันใช้ฐานข้อมูลเดียวกัน อย่าเพิ่งลบสิ่งที่เวอร์ชันเก่ายังใช้',
      link: { lesson: release, step: 'ready' },
    },
  ],
});
