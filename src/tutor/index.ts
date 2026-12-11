import { ruleTutor } from './ruleTutor';
import type { TutorBrain } from './types';

export { buildPlan } from './ruleTutor';
export type { Correction, CorrectionKind, Turn, TutorBrain, TutorReply } from './types';

/**
 * Swap the tutor here. An LLM tutor implements the same `TutorBrain`
 * interface and needs no change in the UI.
 */
export function createTutor(): TutorBrain {
  return ruleTutor;
}
