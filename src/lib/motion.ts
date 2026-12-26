export const EASE_OUT_QUART: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SPRING_PANEL = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
  mass: 0.95,
};
