export type TlsStageMode = 'http_plain' | 'ca_verify' | 'ecdhe_pfs' | 'aes_stream' | 'mitm_fake_cert';

export interface TlsMetrics {
  mode: TlsStageMode;
  handshakeRtts: number;
  encrypted: boolean;
  forwardSecrecy: boolean;
  trusted: boolean;
  captionTh: string;
}

export function simulateTlsStage(mode: TlsStageMode): TlsMetrics {
  switch (mode) {
    case 'http_plain':
      return {
        mode,
        handshakeRtts: 0,
        encrypted: false,
        forwardSecrecy: false,
        trusted: false,
        captionTh: 'HTTP ธรรมดา: รหัสผ่านและคุกกี้วิ่งเป็นข้อความเปล่า ใครเกาะ Wi-Fi วงเดียวกันแอบดักอ่านได้ทันที!',
      };
    case 'ca_verify':
      return {
        mode,
        handshakeRtts: 1,
        encrypted: false,
        forwardSecrecy: false,
        trusted: true,
        captionTh: 'Certificate Authority (CA): เบราว์เซอร์ตรวจลายเซ็นใบรับรองยืนยันว่านี่คือ shop.example ตัวจริง ไม่ใช่เว็บปลอม',
      };
    case 'ecdhe_pfs':
      return {
        mode,
        handshakeRtts: 1,
        encrypted: true,
        forwardSecrecy: true,
        trusted: true,
        captionTh: 'TLS 1.3 ECDHE (1-RTT): ทั้งสองฝั่งสร้างกุญแจลับชั่วคราวร่วมกันได้โดยไม่ต้องส่งกุญแจผ่านเน็ต และได้ Forward Secrecy!',
      };
    case 'aes_stream':
      return {
        mode,
        handshakeRtts: 1,
        encrypted: true,
        forwardSecrecy: true,
        trusted: true,
        captionTh: 'Symmetric AES-GCM: หลังแลกกุญแจเสร็จ ใช้กุญแจเดียวกันเข้ารหัสข้อมูลจริงเพราะเร็วกว่า Asymmetric นับพันเท่า',
      };
    case 'mitm_fake_cert':
      return {
        mode,
        handshakeRtts: 1,
        encrypted: false,
        forwardSecrecy: false,
        trusted: false,
        captionTh: 'ใบรับรองปลอมหรือหมดอายุ! เบราว์เซอร์ตรวจลายเซ็น CA ไม่ผ่านจึงสั่งตัดการเชื่อมต่อและขึ้นหน้าเตือนสีแดงทันที',
      };
  }
}
