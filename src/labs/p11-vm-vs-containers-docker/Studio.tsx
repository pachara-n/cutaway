import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateDocker, type DockerMode } from './logic';

const CONFIG: InteractiveDioramaConfig<DockerMode> = {
  meta: {
    breadcrumb: 'P11 · Linux, Containers & Delivery',
    titleTh: 'VM กับ Container ต่างกันยังไง และ Docker Image Layers',
    subtitleTh: 'เทียบ Hypervisor กับ Linux Kernel ร่วม พร้อมจัด Layer Cache และ Multi-Stage Build',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'VM หนักยังไง',
    'แชร์ Kernel',
    'Cache พัง',
    'Multi-Stage',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ปลอดภัย / เร็ว', color: '#2dd4bf' },
    { label: 'ทรัพยากร / เตือน', color: '#f59e0b' },
    { label: 'คอขวด / พลาด', color: '#fb7185' },
  ],
  modes: [
    { id: 'vm_heavy', label: '1. VM แยก OS' },
    { id: 'container_shared', label: '2. Container' },
    { id: 'layer_cache_miss', label: '3. Cache พัง' },
    { id: 'multistage_slim', label: '4. Multi-Stage' },
  ],
  defaultMode: 'vm_heavy',
  presetToMode: {
    vm_heavy: { mode: 'vm_heavy', slider: 3, toggle: false },
    container_shared: { mode: 'container_shared', slider: 3, toggle: true },
    layer_cache_miss: { mode: 'layer_cache_miss', slider: 3, toggle: false },
    multistage_slim: { mode: 'multistage_slim', slider: 3, toggle: true },
    scenario: { mode: 'layer_cache_miss', slider: 4, toggle: false },
    rubric: { mode: 'multistage_slim', slider: 4, toggle: true },
    mastery: { mode: 'multistage_slim', slider: 3, toggle: true },
  },
  slider: {
    labelPrefix: 'จำนวน App:',
    unit: 'ตัว',
    min: 1,
    max: 6,
    step: 1,
    defaultValue: 3,
  },
  toggle: {
    labelOff: 'รันสิทธิ์ root',
    labelOn: 'Non-root USER',
    defaultOn: true,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateDocker({ mode, sliderValue, toggleOn }),
};

export default function DockerLayersStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
