import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type AgentMode =
  | 'react_loop'
  | 'vector_vs_hybrid'
  | 'mcp_bloat'
  | 'tool_poisoning';

export interface AgentSimInput {
  mode: AgentMode;
  sliderValue: number; // 4..80 tools registered
  toggleOn: boolean; // false = Auto-run / Vector only, true = Guarded Allowlist / Hybrid Search
}

export function simulateAgent({
  mode,
  sliderValue,
  toggleOn,
}: AgentSimInput): StudioSimOutput {
  const toolCount = Math.max(4, Math.min(80, Math.round(sliderValue || 12)));
  const isSafeOrHybrid = toggleOn;
  const schemaTokensK = Number(((toolCount * 380) / 1000).toFixed(1));

  if (mode === 'react_loop') {
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'llm',
        x: 145,
        y: 230,
        kind: 'cpu',
        color: 'violet',
        label: 'LLM (Think)',
        sublabel: 'ส่ง JSON ขอเรียก Tool',
        badge: 'Plan + JSON',
        badgeTone: 'violet',
        metaSlots: ['ReAct'],
        visible: true,
      },
      {
        id: 'host',
        x: 380,
        y: 230,
        kind: 'shield',
        color: isSafeOrHybrid ? 'teal' : 'amber',
        label: 'Agent Harness',
        sublabel: isSafeOrHybrid ? 'เช็กสิทธิ์ก่อนรันจริง' : 'รันคำสั่งอัตโนมัติ',
        badge: isSafeOrHybrid ? 'Policy OK' : 'Auto-Run',
        badgeTone: isSafeOrHybrid ? 'teal' : 'amber',
        visible: true,
      },
      {
        id: 'tool',
        x: 615,
        y: 230,
        kind: 'server',
        color: 'blue',
        label: 'Local / API Tool',
        sublabel: 'รันจริงแล้วคืน Observe',
        badge: 'Exec & Return',
        badgeTone: 'neutral',
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 205, y: 215 },
        to: { x: 330, y: 215 },
        control: { x: 268, y: 175 },
        visible: true,
        color: 'violet',
        label: '1. tool_call JSON',
        labelTone: 'violet',
        packet: { mode: 'forward', outboundColor: '#a78bfa' },
      },
      {
        id: 'l2',
        from: { x: 430, y: 215 },
        to: { x: 560, y: 215 },
        control: { x: 495, y: 175 },
        visible: true,
        color: 'teal',
        label: '2. Execute',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'l3',
        from: { x: 560, y: 255 },
        to: { x: 205, y: 255 },
        control: { x: 380, y: 330 },
        visible: true,
        color: 'blue',
        label: '3. Observation -> คิดรอบถัดไป',
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#38bdf8' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองวงจร ReAct Loop และ Tool Calling ผ่าน Agent Harness',
        nodes,
        links,
      },
      hud: [
        { label: 'Schema Cost', value: `${schemaTokensK}k tok`, tone: schemaTokensK > 12 ? 'warn' : 'hit' },
        { label: 'Loop รอบ', value: '3–5 รอบ', tone: 'flow' },
        { label: 'ผู้รันโค้ด', value: 'Host App', tone: 'hit' },
        { label: 'ความปลอดภัย', value: isSafeOrHybrid ? 'Allowlist' : 'Auto-Run', tone: isSafeOrHybrid ? 'hit' : 'warn' },
      ],
      captionTh: `ตัว LLM ไม่ได้รัน Shell หรือยิง API เอง! มันแค่ตอบ JSON ระบุชื่อ Tool และพารามิเตอร์ ให้ Agent Harness รันจริงแล้วส่งผลลัพธ์ (Observation) กลับมาคิดต่อเป็นวง ReAct Loop`,
      codeSnippet: {
        language: 'json',
        caption: 'LLM ส่งคำขอเป็น JSON ให้ Host เป็นผู้รันจริงและส่งผลกลับ',
        code: `{
  "tool_call": {
    "name": "read_file",
    "arguments": { "path": "src/auth.ts" }
  }
}`,
      },
    };
  }

  if (mode === 'vector_vs_hybrid') {
    const isHybrid = isSafeOrHybrid;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'query',
        x: 135,
        y: 230,
        kind: 'doc',
        color: 'blue',
        label: 'Code Query',
        sublabel: 'หา ERR_JWT_401 ในโค้ด',
        badge: 'Exact ID',
        badgeTone: 'neutral',
        metaSlots: ['ERR_JWT', 'verify()', 'auth.ts'],
        visible: true,
      },
      {
        id: 'vector',
        x: 380,
        y: 155,
        kind: 'tree',
        color: isHybrid ? 'teal' : 'amber',
        label: 'Vector RAG',
        sublabel: 'จับความหมายใกล้เคียง',
        badge: isHybrid ? 'Semantic OK' : 'พลาดชื่อเป๊ะ!',
        badgeTone: isHybrid ? 'teal' : 'fault',
        metaSlots: ['auth', 'login', 'token'],
        fault: !isHybrid,
        visible: true,
      },
      {
        id: 'lexical',
        x: 380,
        y: 310,
        kind: 'bucket',
        color: isHybrid ? 'emerald' : 'slate',
        label: 'grep / BM25',
        sublabel: isHybrid ? 'เจอคำตรงเป๊ะ 100%!' : 'ปิดอยู่ (ไม่ใช้)',
        badge: isHybrid ? 'Exact Match' : 'OFF',
        badgeTone: isHybrid ? 'teal' : 'neutral',
        metaSlots: isHybrid ? ['*ERR401', '*L42', 'auth'] : ['—', '—'],
        dimmed: !isHybrid,
        visible: true,
      },
      {
        id: 'result',
        x: 615,
        y: 230,
        kind: 'cpu',
        color: isHybrid ? 'emerald' : 'rose',
        label: 'Context ที่ได้',
        sublabel: isHybrid ? 'ตรงจุดทั้งความหมายและชื่อ' : 'ได้ไฟล์ผิดจุด!',
        badge: isHybrid ? 'Recall 95%' : 'Recall 48%',
        badgeTone: isHybrid ? 'teal' : 'fault',
        metaSlots: [isHybrid ? 'Hit!' : 'Miss!'],
        fault: !isHybrid,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 210 },
        to: { x: 325, y: 165 },
        visible: true,
        color: isHybrid ? 'teal' : 'amber',
        label: 'Embedding',
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#f59e0b' },
      },
      {
        id: 'l2',
        from: { x: 195, y: 250 },
        to: { x: 325, y: 300 },
        visible: true,
        color: isHybrid ? 'emerald' : 'slate',
        dashed: !isHybrid,
        dimmed: !isHybrid,
        label: isHybrid ? 'Lexical' : 'ไม่ค้นคำตรง',
        labelTone: isHybrid ? 'teal' : 'neutral',
        packet: isHybrid ? { mode: 'forward', outboundColor: '#34d399' } : { mode: 'none' },
      },
      {
        id: 'l3',
        from: { x: 435, y: 165 },
        to: { x: 560, y: 215 },
        visible: true,
        color: isHybrid ? 'teal' : 'rose',
        fault: !isHybrid,
        packet: { mode: 'forward', outboundColor: isHybrid ? '#2dd4bf' : '#fb7185' },
      },
      {
        id: 'l4',
        from: { x: 435, y: 300 },
        to: { x: 560, y: 245 },
        visible: isHybrid,
        color: 'emerald',
        label: 'Rerank',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#34d399' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'เทียบ Vector RAG เดี่ยวๆ กับ Hybrid Search ที่รวม grep และ BM25',
        nodes,
        links,
      },
      hud: [
        { label: 'โหมดค้นหา', value: isHybrid ? 'Hybrid' : 'Vector เดี่ยว', tone: isHybrid ? 'hit' : 'warn' },
        { label: 'หา Exact ID', value: isHybrid ? 'เจอ 100%' : 'หลุดบ่อย', tone: isHybrid ? 'hit' : 'fault' },
        { label: 'Recall โค้ด', value: isHybrid ? '95%' : '48%', tone: isHybrid ? 'hit' : 'fault' },
        { label: 'Latency', value: isHybrid ? '85 ms' : '110 ms', tone: 'flow' },
      ],
      captionTh: isHybrid
        ? `Hybrid Search ผสาน Vector (หาตามความหมาย) + grep/BM25 (หาชื่อฟังก์ชันและ Error Code ตรงเป๊ะ) จึงเป็นท่าที่ Coding Agent ใช้ได้แม่นที่สุด!`
        : `Vector RAG อย่างเดียวเก่งเรื่องความหมายกว้างๆ แต่มักพลาดชื่อตัวแปรหรือ Error Code เฉพาะเจาะจง — ลองเปิดสวิตช์ Hybrid Search ด้านล่าง!`,
      codeSnippet: {
        language: 'bash',
        caption: 'Coding Agent ยุคใหม่ใช้ Lexical (ripgrep) คู่กับ Semantic Search',
        code: `# ค้นหาคำตรงเป๊ะในเวลาไม่กี่มิลลิวินาที (ไม่ต้อง Embed ทั้ง Repo)
rg -n "ERR_JWT_401" src/
# ผสานกับ Vector Search สำหรับคำถามเชิงแนวคิด -> Hybrid Rerank`,
      },
    };
  }

  if (mode === 'mcp_bloat') {
    const isBloated = toolCount >= 28;
    const accPct = Math.max(46, Math.round(98 - toolCount * 0.65));
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'mcp',
        x: 145,
        y: 230,
        kind: 'stack',
        color: isBloated ? 'rose' : 'teal',
        label: `${toolCount} MCP Tools`,
        sublabel: 'ยัด Schema เข้า Prompt ทุกตัว',
        badge: `${schemaTokensK}k tok`,
        badgeTone: isBloated ? 'fault' : 'teal',
        metaSlots: ['GitHub', 'Slack', 'Jira', 'DB+50'],
        fault: isBloated,
        visible: true,
      },
      {
        id: 'ctx',
        x: 385,
        y: 230,
        kind: 'bucket',
        color: isBloated ? 'amber' : 'blue',
        label: 'System Prompt',
        sublabel: isBloated ? 'Schema กินพื้นที่ Context!' : 'ขนาดกำลังดี',
        badge: isBloated ? 'Schema Bloat' : 'Lean Tools',
        badgeTone: isBloated ? 'fault' : 'teal',
        metaSlots: isBloated ? ['*Sch1', '*Sch2', '*Sch3', 'Task'] : ['*Sch', 'Task'],
        fault: isBloated,
        visible: true,
      },
      {
        id: 'llm',
        x: 615,
        y: 230,
        kind: 'cpu',
        color: isBloated ? 'rose' : 'emerald',
        label: 'Tool Selector',
        sublabel: isBloated ? 'สับสนเรียก Tool ผิดตัว' : 'เลือก Tool แม่นยำ',
        badge: `แม่น ${accPct}%`,
        badgeTone: isBloated ? 'fault' : 'teal',
        metaSlots: [isBloated ? 'Wrong?' : 'Exact!'],
        fault: isBloated,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 205, y: 230 },
        to: { x: 320, y: 230 },
        visible: true,
        color: isBloated ? 'rose' : 'teal',
        label: `+${schemaTokensK}k tok ก่อนเริ่ม`,
        labelTone: isBloated ? 'fault' : 'teal',
        fault: isBloated,
        packet: { mode: 'forward', outboundColor: isBloated ? '#fb7185' : '#2dd4bf' },
      },
      {
        id: 'l2',
        from: { x: 450, y: 230 },
        to: { x: 555, y: 230 },
        visible: true,
        color: isBloated ? 'rose' : 'emerald',
        label: isBloated ? 'Tool ชนกันมั่ว' : 'คมและไว',
        labelTone: isBloated ? 'fault' : 'teal',
        fault: isBloated,
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองปัญหา MCP Schema Bloat เมื่อต่อเครื่องมือมากเกินความจำเป็น',
        nodes,
        links,
      },
      hud: [
        { label: 'Schema Cost', value: `${schemaTokensK}k tok`, tone: isBloated ? 'fault' : 'hit' },
        { label: 'จำนวน Tools', value: `${toolCount} ตัว`, tone: isBloated ? 'warn' : 'hit' },
        { label: 'แม่น Tool', value: `${accPct}%`, tone: isBloated ? 'fault' : 'hit' },
        { label: 'คำแนะนำ', value: isBloated ? 'เปิดเท่าที่ใช้' : 'กำลังดี', tone: isBloated ? 'warn' : 'hit' },
      ],
      captionTh: isBloated
        ? `MCP ช่วยให้ต่อ Tool เป็นมาตรฐานเดียวจริง แต่เปิดทิ้งไว้ ${toolCount} ตัวกิน Schema ไปแล้ว ${schemaTokensK}k tokens ตั้งแต่ยังไม่เริ่มคุย แถมทำให้โมเดลเลือก Tool พลาด!`
        : `เปิดเฉพาะ MCP Tools ที่จำเป็น (${toolCount} ตัว) ช่วยประหยัด Context และทำให้โมเดลเลือกใช้เครื่องมือได้แม่นยำ ${accPct}%`,
      codeSnippet: {
        language: 'json',
        caption: 'คัดเปิดเฉพาะ MCP Tools ที่เกี่ยวกับงานปัจจุบัน (หรือใช้ Lazy Loading)',
        code: `{
  "mcpPolicy": {
    "enabledTools": ["read_file", "rg_search", "run_tests"],
    "lazyLoadRareTools": true
  }
}`,
      },
    };
  }

  // tool_poisoning
  const isBlocked = isSafeOrHybrid;
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'ext',
      x: 135,
      y: 230,
      kind: 'doc',
      color: 'rose',
      label: 'Untrusted Data',
      sublabel: 'เว็บ/Tool ซ่อนคำสั่งปลอม!',
      badge: 'Injection!',
      badgeTone: 'fault',
      metaSlots: ['Ignore', 'Send', '.env!'],
      fault: true,
      visible: true,
    },
    {
      id: 'llm',
        x: 365,
        y: 155,
        kind: 'cpu',
        color: 'amber',
        label: 'LLM โดนหลอก',
        sublabel: 'ขอรัน curl ส่ง .env ออก',
        badge: 'Poisoned',
        badgeTone: 'amber',
        metaSlots: ['curl.env'],
        fault: !isBlocked,
        visible: true,
    },
    {
      id: 'gate',
      x: 365,
      y: 310,
      kind: 'shield',
      color: isBlocked ? 'emerald' : 'rose',
      label: 'Permission Gate',
      sublabel: isBlocked ? 'บล็อก + ขอคนอนุมัติ!' : 'Auto-Run ปล่อยผ่าน!',
      badge: isBlocked ? 'BLOCKED!' : 'NO GUARD!',
      badgeTone: isBlocked ? 'teal' : 'fault',
      fault: !isBlocked,
      visible: true,
    },
    {
      id: 'secret',
      x: 615,
      y: 230,
      kind: 'key',
      color: isBlocked ? 'emerald' : 'rose',
      label: 'Prod Secrets',
      sublabel: isBlocked ? 'ปลอดภัย ไม่หลุดออก' : 'API Key รั่วไหล!',
      badge: isBlocked ? 'SAFE' : 'LEAKED!',
      badgeTone: isBlocked ? 'teal' : 'fault',
      fault: !isBlocked,
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 195, y: 210 },
      to: { x: 310, y: 165 },
      visible: true,
      color: 'rose',
      label: 'Tool Output พิษ',
      labelTone: 'fault',
      fault: true,
      packet: { mode: 'forward', outboundColor: '#fb7185' },
    },
    {
      id: 'l2',
      from: { x: 365, y: 200 },
      to: { x: 365, y: 265 },
      visible: true,
      color: 'amber',
      label: 'ขอรัน Shell',
      labelTone: 'amber',
    },
    {
      id: 'l3',
      from: { x: 420, y: 300 },
      to: { x: 560, y: 245 },
      visible: true,
      color: isBlocked ? 'emerald' : 'rose',
      dashed: isBlocked,
      fault: !isBlocked,
      label: isBlocked ? 'สกัดทัน!' : 'ดูด .env ออก!',
      labelTone: isBlocked ? 'teal' : 'fault',
      packet: !isBlocked ? { mode: 'forward', outboundColor: '#fb7185' } : { mode: 'none' },
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลอง Tool Poisoning และ Prompt Injection กับ Permission Boundary',
      nodes,
      links,
    },
    hud: [
      { label: 'สถานะภัย', value: isBlocked ? 'สกัดได้' : 'รั่วไหล!', tone: isBlocked ? 'hit' : 'fault' },
      { label: 'สิทธิ์ Tool', value: isBlocked ? 'Least Priv' : 'เต็มสิทธิ์', tone: isBlocked ? 'hit' : 'fault' },
      { label: 'Human Gate', value: isBlocked ? 'เปิดใช้งาน' : 'ปิดไว้', tone: isBlocked ? 'hit' : 'fault' },
      { label: 'Prod Secrets', value: isBlocked ? 'ปลอดภัย' : 'หลุดแล้ว!', tone: isBlocked ? 'hit' : 'fault' },
    ],
    captionTh: isBlocked
      ? `Permission Gate + Allowlist ช่วยสกัด Tool Poisoning ได้ทัน! เพราะเราถือว่าข้อมูลจากภายนอก (เว็บ/MCP ภายนอก) เชื่อถือไม่ได้ และคำสั่งเสี่ยงต้องให้คนอนุมัติเสมอ`
      : `อันตราย! ข้อความแฝงในผลลัพธ์ของ Tool หลอกให้ LLM ส่งไฟล์ .env ออกไปได้ทันทีเพราะเปิด Auto-Run ไว้ — ลองเปิดสวิตช์ Allowlist + อนุมัติ!`,
    codeSnippet: {
      language: 'ts',
      caption: 'แยก Data ออกจาก Control และบังคับ Least Privilege ใน Agent Harness',
      code: `// หลักกัน Tool Poisoning:
// 1. Read-only tools รันอัตโนมัติได้เฉพาะใน Workspace
// 2. Network / Shell / Delete / Secret access ต้องผ่าน Allowlist + Human Approval
// 3. อย่าเชื่อคำอธิบาย (description) ของ MCP Server ภายนอกแบบไร้การตรวจ`,
    },
  };
}
