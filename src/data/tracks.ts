export type TrackId = 'web-e2e' | 'db-backend' | 'prod-debugging' | 'interview-core' | 'ai-native';

export interface LearningTrack {
  id: TrackId;
  titleTh: string;
  taglineTh: string;
  v1Slugs: string[];
  v2Slugs: string[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'web-e2e',
    titleTh: 'ไล่ระบบเว็บทั้งเส้น',
    taglineTh: 'ตั้งแต่กด URL ใน Browser ยัน Database และตอบกลับหน้าจอ',
    v1Slugs: [
      'p04-request-lifecycle-e2e', 'p00-client-server-api-db', 'p00-napkin-math-junior',
      'p04-tcp-vs-udp', 'p10-hashing-encryption-encoding',
      'p04-tls-https-handshake', 'p04-http-evolution', 'p04-cors-cookies-sessions-tokens',
      'p05-browser-rendering-pipeline', 'p05-browser-event-loop-microtasks', 'p05-rendering-modes-hydration',
      'p06-indexing-deep-dive', 'p07-api-design-idempotency', 'p07-authn-authz-oauth-jwt',
      'p07-caching-strategies-pitfalls', 'p07-load-balancing-scaling', 'p08-systematic-bug-triage',
    ],
    v2Slugs: [],
  },
  {
    id: 'db-backend',
    titleTh: 'ฐานข้อมูล & หลังบ้านแน่น',
    taglineTh: 'เจาะ B+Tree, EXPLAIN, Isolation, Pooling, Cache และคิว',
    v1Slugs: [
      'p02-hash-tables-collisions', 'p02-trees-bst-btree-trie', 'p06-db-paradigms-storage',
      'p06-sql-semantics-joins-windows', 'p06-indexing-deep-dive', 'p06-query-plans-explain',
      'p06-acid-isolation-levels', 'p06-n-plus-one-and-pooling', 'p07-caching-strategies-pitfalls',
      'p07-message-queues-async-workers',
    ],
    v2Slugs: [
      'p06-locks-deadlocks-concurrency', 'p06-zero-downtime-migrations', 'p06-replication-lag-consistency',
      'p07-rate-limiting-algorithms', 'p07-system-design-url-shortener', 'p07-system-design-notification-feed',
    ],
  },
  {
    id: 'prod-debugging',
    titleTh: 'สายไล่บั๊ก Production',
    taglineTh: 'สืบปัญหาเป็นระบบจากอาการ, Trace, Log, Metrics จนถึง Postmortem',
    v1Slugs: [
      'p01-concurrency-race-conditions', 'p06-n-plus-one-and-pooling', 'p08-systematic-bug-triage',
      'p08-reading-stack-traces-waterfalls', 'p08-three-pillars-observability', 'p08-incident-response-mitigation',
      'p09-resilience-timeouts-retries', 'p11-linux-processes-signals-ports',
    ],
    v2Slugs: [
      'p01-garbage-collection', 'p08-memory-leaks-cpu-slow-queries', 'p08-flaky-and-heisenbugs',
      'p08-rca-and-blameless-postmortem', 'p11-pipes-logs-shell-diagnostics',
    ],
  },
  {
    id: 'interview-core',
    titleTh: 'เตรียมสัมภาษณ์ Junior → Mid',
    taglineTh: '20 บทแก่นที่เจอบ่อยที่สุดในห้องสัมภาษณ์เทคนิค',
    v1Slugs: [
      'p01-data-representation-utf8-floats', 'p01-process-vs-thread', 'p01-concurrency-race-conditions',
      'p01-event-loop-vs-thread-pool', 'p02-big-o-intuition', 'p02-hash-tables-collisions',
      'p03-two-pointers', 'p03-sliding-window', 'p04-request-lifecycle-e2e', 'p04-tls-https-handshake',
      'p04-cors-cookies-sessions-tokens', 'p05-browser-event-loop-microtasks', 'p06-sql-semantics-joins-windows',
      'p06-indexing-deep-dive', 'p06-acid-isolation-levels', 'p07-authn-authz-oauth-jwt',
      'p07-caching-strategies-pitfalls', 'p08-systematic-bug-triage', 'p10-injection-sql-nosql-command',
      'p12-auditing-ai-generated-code',
    ],
    v2Slugs: [],
  },
  {
    id: 'ai-native',
    titleTh: 'วิศวกรยุค Agentic AI',
    taglineTh: 'คุม AI ให้ทำงานแม่น ตรวจโค้ดเป็น และวาง Guardrails กันพัง',
    v1Slugs: [
      'p08-systematic-bug-triage', 'p09-modularity-coupling-cohesion', 'p09-state-machines-domain-modeling',
      'p09-testing-strategy-pyramid', 'p10-injection-sql-nosql-command', 'p10-broken-access-control-idor',
      'p12-how-llms-tokens-context-work', 'p12-agent-loop-tool-calling-mcp',
      'p12-auditing-ai-generated-code', 'p12-deterministic-guardrails',
    ],
    v2Slugs: [
      'p12-context-and-spec-engineering', 'p12-evals-and-nondeterministic-testing',
      'p12-human-in-the-loop-and-career-moat',
    ],
  },
];
