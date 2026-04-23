import { GraphEngine } from '@necrotown/core';
import type { GameGraph, GameState } from '@necrotown/types';

export const runTicks = (graph: GameGraph, startState: GameState, ticks: number): GameState => {
  const engine = new GraphEngine(graph);
  let state = startState;

  for (let i = 0; i < ticks; i += 1) {
    state = engine.tick(state);
  }

  return state;
};
