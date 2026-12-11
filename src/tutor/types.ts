export type CorrectionKind = 'grammar' | 'word-choice' | 'pronunciation';

export interface Correction {
  kind: CorrectionKind;
  /** Persian sentence that explains the problem. */
  text: string;
  /** The improved form, when there is one. */
  better?: string;
}

export interface Turn {
  learner: string;
  reply: string;
  correction: Correction | null;
  nextStep: string;
  /** Unix time in milliseconds. */
  at: number;
}

export interface TutorReply {
  reply: string;
  correction: Correction | null;
  nextStep: string;
}

/**
 * The one seam between the app and the tutor.
 * Today `ruleTutor` implements it. An LLM tutor only has to implement
 * this interface: same input, same three outputs, no UI change.
 */
export interface TutorBrain {
  readonly id: string;
  respond(utterance: string, history: readonly Turn[]): Promise<TutorReply>;
}
