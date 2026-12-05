export type AudienceLens = 'students' | 'colleges' | 'brands' | 'community';

export type StudioRoute = '/' | '/speak-booth' | '/immersion' | '/partners' | '/arena';

export type ThemeMode = 'light' | 'dark';

export interface MotionStore {
  scrollProgress: number;
  scrollVelocity: number;
  pointerNdcX: number;
  pointerNdcY: number;
  activeRoute: StudioRoute;
  activeAudience: AudienceLens;
  voiceEnergy: number;
  pulseImpulse: number;
  selectedNodeId: string | null;
  inspect3d: boolean;
  theme: ThemeMode;
  reducedMotion: boolean;
}

/**
 * Zero-re-render mutable store consumed by Three.js useFrame & Lenis at 60fps.
 * React UI mutates fields directly without triggering component tree updates.
 */
export const motionStore: MotionStore = {
  scrollProgress: 0,
  scrollVelocity: 0,
  pointerNdcX: 0,
  pointerNdcY: 0,
  activeRoute: '/',
  activeAudience: 'students',
  voiceEnergy: 0,
  pulseImpulse: 0,
  selectedNodeId: null,
  inspect3d: false,
  theme: 'light',
  reducedMotion: false,
};
