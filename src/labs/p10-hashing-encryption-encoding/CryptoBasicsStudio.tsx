import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderCryptoStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '05. Security / บทที่ 1 จาก 4',
    titleTh: 'Encoding, Hashing และ Encryption: 3 คำที่ห้ามจำสลับกัน',
    subtitleTh: 'แยก Base64, AES และ Password Hash ให้ขาด พร้อมเข้าใจว่าทำไมต้องใช้ Salt + Argon2id',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'รหัสหลุด',
    'Base64',
    'ถอดได้',
    'AES',
    'Hash',
    'SHA เร็ว',
    'Hash ซ้ำ',
    'Salt',
    'Argon2',
    'สรุป',
  ],
  legend: [
    { label: 'Encoding (ไม่ลับ)', color: '#f59e0b' },
    { label: 'Encryption (มี Key)', color: '#8b5cf6' },
    { label: 'ทางเดียวปลอดภัย', color: '#2dd4bf' },
    { label: 'เสี่ยงโดนแกะ', color: '#fb7185' },
  ],
  objectives: [
    { id: 'encoding', labelTh: 'รู้ว่า Base64 คือ Encoding ไม่ใช่ความปลอดภัย', unlockStep: 2 },
    { id: 'encryption', labelTh: 'แยก Encryption (2 ทางด้วย Key) ออกจาก Hashing (ทางเดียว)', unlockStep: 4 },
    { id: 'sha-fast', labelTh: 'เข้าใจว่าทำไม SHA-256 เปล่าถึงไม่ปลอดภัยสำหรับรหัสผ่าน', unlockStep: 6 },
    { id: 'salt', labelTh: 'อธิบายหน้าที่ของ Unique Salt กัน Rainbow Table ได้', unlockStep: 7 },
    { id: 'argon2', labelTh: 'เลือก Argon2id / bcrypt ที่หน่วงเวลาและกิน RAM ต้าน GPU', unlockStep: 8 },
  ],
  renderStep: renderCryptoStoryStep,
};

export default function CryptoBasicsStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
