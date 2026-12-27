export type TransportMode = 'tcp_healthy' | 'tcp_packet_loss' | 'udp_realtime' | 'udp_quic';

export interface TransportMetrics {
  mode: TransportMode;
  handshakeRtts: number;
  effectiveLatencyMs: number;
  deliveryGuaranteed: boolean;
  holBlocked: boolean;
  captionTh: string;
}

export function simulateTransport(mode: TransportMode, baseRttMs = 30): TransportMetrics {
  const rtt = Math.max(10, Math.min(200, baseRttMs));
  switch (mode) {
    case 'tcp_healthy':
      return {
        mode,
        handshakeRtts: 1,
        effectiveLatencyMs: Math.round(rtt * 1.5),
        deliveryGuaranteed: true,
        holBlocked: false,
        captionTh: 'TCP 3-Way Handshake (SYN → SYN-ACK → ACK): ต่อสายชัวร์ เรียงลำดับครบ 100% เหมาะกับเว็บ โอนเงิน ดาวน์โหลดไฟล์',
      };
    case 'tcp_packet_loss':
      return {
        mode,
        handshakeRtts: 1,
        effectiveLatencyMs: Math.round(rtt * 4.5),
        deliveryGuaranteed: true,
        holBlocked: true,
        captionTh: 'Head-of-Line Blocking: แพ็กเก็ต #2 หายไปอันเดียว แพ็กเก็ต #3, #4 ที่มาถึงแล้วต้องหยุดรอส่งซ้ำทั้งหมด!',
      };
    case 'udp_realtime':
      return {
        mode,
        handshakeRtts: 0,
        effectiveLatencyMs: Math.round(rtt * 0.5),
        deliveryGuaranteed: false,
        holBlocked: false,
        captionTh: 'UDP: ไม่ต้องทักทาย ยิงตรงทันที (0 RTT) หายก็ปล่อยข้าม เหมาะกับเกมออนไลน์และวิดีโอคอลที่ต้องการความสด!',
      };
    case 'udp_quic':
      return {
        mode,
        handshakeRtts: 1,
        effectiveLatencyMs: Math.round(rtt * 1.2),
        deliveryGuaranteed: true,
        holBlocked: false,
        captionTh: 'QUIC (HTTP/3 บน UDP): แยกหลายสายย่อยอิสระ สายหนึ่งหายไม่บล็อกสายอื่น ได้ทั้งชัวร์และไว!',
      };
  }
}
