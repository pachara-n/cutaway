import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTreesStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '11. Data Structures / บทที่ 4 จาก 4',
    titleTh: 'BST, B+Tree และ Trie: ทำไม DB กับค้นหาคำใช้ต้นไม้คนละแบบ',
    subtitleTh: 'เข้าใจความสูงของต้นไม้ 1 ล้านแถว, High Fan-out ของ B+Tree และ Prefix Search ของ Trie',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'BST หลัก',
    'เอียง',
    'สมดุล',
    'ดิสก์ช้า',
    'B+Tree',
    'ใบเชื่อม',
    'Trie คำ',
    'LIKE พัง',
    'เลือกใช้',
    'สรุป',
  ],
  legend: [
    { label: 'B+Tree (3 ชั้น)', color: '#2dd4bf' },
    { label: 'Trie (O(L))', color: '#a78bfa' },
    { label: 'BST เอียง / ช้า', color: '#fb7185' },
  ],
  objectives: [
    { id: 'bst', labelTh: 'รู้ว่าทำไม BST ธรรมดาเอียงเป็น O(n) และต้องปรับสมดุล', unlockStep: 2 },
    { id: 'btree-fanout', labelTh: 'อธิบาย High Fan-out ของ B+Tree ที่ย่อ 20 ชั้นเหลือ 3 ชั้น', unlockStep: 4 },
    { id: 'linked-leaves', labelTh: 'รู้ประโยชน์ของ Linked Leaves สำหรับ BETWEEN / ORDER BY', unlockStep: 5 },
    { id: 'trie', labelTh: 'เข้าใจ Trie O(L) และหลีกเลี่ยง LIKE "%keyword%"', unlockStep: 7 },
  ],
  renderStep: renderTreesStoryStep,
};

export default function TreesStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
