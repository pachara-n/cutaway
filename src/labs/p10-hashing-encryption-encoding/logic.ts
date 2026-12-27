export type CryptoMode = 'base64_encode' | 'aes_encrypt' | 'sha256_unsalted' | 'argon2_salted';

export interface CryptoSimResult {
  mode: CryptoMode;
  reversible: boolean;
  needsSecretKey: boolean;
  crackTimeLabel: string;
  safeForPassword: boolean;
  outputPreview: string;
  captionTh: string;
}

export function simulateCrypto(mode: CryptoMode): CryptoSimResult {
  switch (mode) {
    case 'base64_encode':
      return {
        mode,
        reversible: true,
        needsSecretKey: false,
        crackTimeLabel: '0 วินาที (ถอดได้ทันที)',
        safeForPassword: false,
        outputPreview: 'cGFzc3dvcmQxMjM=',
        captionTh: 'Encoding (Base64): แค่เปลี่ยนหน้าตาให้ส่งผ่านข้อความได้ ไม่ใช่ความปลอดภัย ใครก็กด decode กลับได้ใน 0 วินาที!',
      };
    case 'aes_encrypt':
      return {
        mode,
        reversible: true,
        needsSecretKey: true,
        crackTimeLabel: 'ปลอดภัย (ถ้าเก็บ Key ดี)',
        safeForPassword: false,
        outputPreview: 'aes256:9f82a1c4...',
        captionTh: 'Encryption (AES/RSA): ล็อกไว้เพื่อเปิดอ่านกลับได้ด้วย Secret Key เหมาะกับเลขบัตร/ข้อมูลส่วนตัว แต่ไม่ควรใช้เก็บรหัสผ่าน',
      };
    case 'sha256_unsalted':
      return {
        mode,
        reversible: false,
        needsSecretKey: false,
        crackTimeLabel: '~2 นาที (GPU Brute-Force)',
        safeForPassword: false,
        outputPreview: 'ef92b778bafe771e...',
        captionTh: 'SHA-256 ไม่ใส่ Salt: รหัสเหมือนกันได้ Hash เหมือนกัน แถมคำนวณไวเกินไปจน GPU เดาได้หลายพันล้านครั้งต่อวินาที!',
      };
    case 'argon2_salted':
      return {
        mode,
        reversible: false,
        needsSecretKey: false,
        crackTimeLabel: 'หลายร้อยปี (กัน GPU)',
        safeForPassword: true,
        outputPreview: '$argon2id$salt=x9K$...',
        captionTh: 'Argon2id / bcrypt + Unique Salt: ใส่เกลือสุ่มเฉพาะคนกัน Rainbow Table และตั้งใจหน่วงให้ช้าพอที่จะต้าน GPU Brute-Force!',
      };
  }
}
