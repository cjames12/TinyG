import { create } from 'zustand';
import type { ShapeId } from './shapeCatalog';
import type { MatchResult, ShapeRound } from './shapeMatching';
import { createRound, selectShape, attemptMatch, isRoundComplete } from './shapeMatching';
import { calculateDifficulty, type DifficultyLevel } from './difficulty';

export type GameState =
  | 'idle'
  | 'selecting'
  | 'feedback'
  | 'animating'
  | 'roundComplete';

export type StoreMatchResult = MatchResult | 'ignored';

export interface StateTransition {
  from: GameState;
  to: GameState;
  action: string;
}

export const STATE_LOG_LIMIT = 50;

// Taps stay responsive while feedback plays; per-shape guards prevent re-entry.
const INTERACTIVE_STATES: readonly GameState[] = ['selecting', 'feedback', 'animating'];

interface GameStore {
  // State
  state: GameState;
  stateLog: StateTransition[];
  roundNumber: number; // 1-based round count
  difficulty: DifficultyLevel; // Current difficulty based on round number
  round: ShapeRound;
  feedbackAnnouncement: string | null;
  animatingShapes: Set<ShapeId>;
  shakingTargets: Set<ShapeId>;
  isMuted: boolean;
  showSettings: boolean;

  // Actions
  initializeRound: () => void;
  advanceToNextRound: () => void;
  selectShape: (shapeId: ShapeId) => void;
  attemptMatch: (targetId: ShapeId) => StoreMatchResult;
  setFeedbackAnnouncement: (announcement: string | null) => void;
  addAnimatingShape: (shapeId: ShapeId) => void;
  removeAnimatingShape: (shapeId: ShapeId) => void;
  addShakingTarget: (shapeId: ShapeId) => void;
  removeShakingTarget: (shapeId: ShapeId) => void;
  toggleMute: () => void;
  toggleSettings: () => void;

  // State machine
  transitionTo: (nextState: GameState, action: string) => boolean;
  canTransitionTo: (nextState: GameState) => boolean;
  canProcessTap: (shapeId: ShapeId) => boolean;
}

// Every state may reset to 'selecting' because a new round can start from anywhere.
const VALID_TRANSITIONS: Record<GameState, readonly GameState[]> = {
  idle: ['selecting'],
  selecting: ['feedback', 'roundComplete'],
  feedback: ['animating', 'selecting', 'roundComplete'],
  animating: ['selecting', 'roundComplete'],
  roundComplete: ['selecting', 'idle'],
};

function isValidTransition(from: GameState, to: GameState): boolean {
  return to === 'selecting' || VALID_TRANSITIONS[from].includes(to);
}

type TransitionPatch = Partial<Pick<GameStore, 'state' | 'stateLog'>>;

// Returns the store patch for a move: empty for a same-state move or a refused invalid one.
function transitionPatch(
  current: Pick<GameStore, 'state' | 'stateLog'>,
  to: GameState,
  action: string,
): TransitionPatch {
  const from = current.state;
  if (from === to) {
    return {};
  }
  if (!isValidTransition(from, to)) {
    console.warn(`Invalid transition: ${from} -> ${to}`);
    return {};
  }
  return {
    state: to,
    stateLog: [...current.stateLog, { from, to, action }].slice(-STATE_LOG_LIMIT),
  };
}

const RETURNS_TO_SELECTING: readonly GameState[] = ['feedback', 'animating'];

const initialDifficulty = calculateDifficulty(1);
const initialRound = createRound([], Math.random, initialDifficulty.shapeCount);
if (!initialRound) {
  throw new Error('Failed to create initial round for game store');
}

export const useGameStore = create<GameStore>()(
  (set, get) => ({
      state: 'selecting' as GameState,
      stateLog: [],
      roundNumber: 1,
      difficulty: initialDifficulty,
      round: initialRound,
      feedbackAnnouncement: null,
      animatingShapes: new Set(),
      shakingTargets: new Set(),
      isMuted: false,
      showSettings: false,

      transitionTo: (nextState: GameState, action: string): boolean => {
        const patch = transitionPatch(get(), nextState, action);
        if (patch.state === undefined) {
          return false;
        }
        set(patch);
        return true;
      },

      canTransitionTo: (nextState: GameState) => {
        const current = get().state;
        return current !== nextState && isValidTransition(current, nextState);
      },

      canProcessTap: (shapeId: ShapeId): boolean => {
        const store = get();
        
        // Cannot tap if animating or shaking
        if (store.animatingShapes.has(shapeId) || store.shakingTargets.has(shapeId)) {
          return false;
        }

        // Cannot tap if already matched
        if (store.round.matchedShapes.includes(shapeId)) {
          return false;
        }

        return true;
      },

      initializeRound: () => {
        const store = get();
        const newDifficulty = calculateDifficulty(store.roundNumber);
        set(
          (state) => ({
            ...transitionPatch(state, 'selecting', 'initializeRound'),
            difficulty: newDifficulty,
            round: createRound([], Math.random, newDifficulty.shapeCount),
            feedbackAnnouncement: null,
            animatingShapes: new Set(),
            shakingTargets: new Set(),
          }),
        );
      },

      advanceToNextRound: () => {
        const store = get();
        const nextRoundNumber = store.roundNumber + 1;
        const newDifficulty = calculateDifficulty(nextRoundNumber);
        set(
          (state) => ({
            ...transitionPatch(state, 'selecting', 'advanceToNextRound'),
            roundNumber: nextRoundNumber,
            difficulty: newDifficulty,
            round: createRound([], Math.random, newDifficulty.shapeCount),
            feedbackAnnouncement: null,
            animatingShapes: new Set(),
            shakingTargets: new Set(),
          }),
        );
      },

      selectShape: (shapeId: ShapeId) => {
        set((state) => {
          if (!INTERACTIVE_STATES.includes(state.state)) {
            console.warn(
              `Cannot select shape in ${state.state} state`,
            );
            return state;
          }

          // Guard: prevent selecting already-matched shapes
          if (state.round.matchedShapes.includes(shapeId)) {
            return state;
          }

          const newRound = selectShape(state.round, shapeId);
          
          return { 
            round: newRound,
          };
        });
      },

      attemptMatch: (targetId: ShapeId): StoreMatchResult => {
        const current = get();
        if (!INTERACTIVE_STATES.includes(current.state)) {
          console.warn(
            `Cannot attempt match in ${current.state} state`,
          );
          return 'ignored';
        }

        const attempt = attemptMatch(current.round, targetId);
        if (attempt.result !== 'matched' && attempt.result !== 'mismatch') {
          return attempt.result;
        }

        set((state) => {
          const next: GameState =
            attempt.result === 'matched' && isRoundComplete(attempt.round)
              ? 'roundComplete'
              : state.state === 'selecting'
                ? 'feedback'
                : state.state;
          return {
            ...transitionPatch(state, next, 'attemptMatch'),
            round: attempt.round,
          };
        });
        return attempt.result;
      },

      setFeedbackAnnouncement: (announcement: string | null) => {
        set(() => ({
          feedbackAnnouncement: announcement,
        }));
      },

      addAnimatingShape: (shapeId: ShapeId) => {
        set((state) => {
          const newSet = new Set(state.animatingShapes);
          newSet.add(shapeId);
          return {
            ...(state.state === 'feedback'
              ? transitionPatch(state, 'animating', 'addAnimatingShape')
              : {}),
            animatingShapes: newSet,
          };
        });
      },

      removeAnimatingShape: (shapeId: ShapeId) => {
        set((state) => {
          const newSet = new Set(state.animatingShapes);
          newSet.delete(shapeId);
          const settled = newSet.size === 0 && state.shakingTargets.size === 0;
          return {
            ...(settled && RETURNS_TO_SELECTING.includes(state.state)
              ? transitionPatch(state, 'selecting', 'removeAnimatingShape')
              : {}),
            animatingShapes: newSet,
          };
        });
      },

      addShakingTarget: (shapeId: ShapeId) => {
        set((state) => {
          const newSet = new Set(state.shakingTargets);
          newSet.add(shapeId);
          return {
            ...(state.state === 'feedback'
              ? transitionPatch(state, 'animating', 'addShakingTarget')
              : {}),
            shakingTargets: newSet,
          };
        });
      },

      removeShakingTarget: (shapeId: ShapeId) => {
        set((state) => {
          const newSet = new Set(state.shakingTargets);
          newSet.delete(shapeId);
          const settled = newSet.size === 0 && state.animatingShapes.size === 0;
          return {
            ...(settled && RETURNS_TO_SELECTING.includes(state.state)
              ? transitionPatch(state, 'selecting', 'removeShakingTarget')
              : {}),
            shakingTargets: newSet,
          };
        });
      },

      toggleMute: () => {
        set((state) => ({
          isMuted: !state.isMuted,
        }));
      },

      toggleSettings: () => {
        set((state) => ({
          showSettings: !state.showSettings,
        }));
      },
    }),
);
