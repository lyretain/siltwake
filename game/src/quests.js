// Multi-step survey: speak to Pell, relight seven Watch-Lanterns, gather glass seeds, then chart the sea.

import { LANDMARKS, NPCS, SEED_GOAL } from './config.js';

export const QUEST_TALK = 0;
export const QUEST_LIGHT = 1;
export const QUEST_SEEDS = 2;
export const QUEST_RETURN = 3;
export const QUEST_DONE = 4;

export function createQuests() {
  const lanterns = LANDMARKS.filter((m) => m.lantern).map((m) => ({ id: m.id, lit: false }));
  const state = {
    stage: QUEST_TALK,
    lanterns,
    seeds: 0,
    talked: {},
    toast: '',
    toastTime: 0,
  };

  function litCount() {
    return state.lanterns.filter((l) => l.lit).length;
  }

  function current() {
    if (state.stage === QUEST_TALK) {
      return { title: 'The Dark Survey', detail: 'Speak with Warden Pell on the Reedhaven dock.', target: 'reedhaven' };
    }
    if (state.stage === QUEST_LIGHT) {
      const next = LANDMARKS.find((m) => m.lantern && !state.lanterns.find((l) => l.id === m.id).lit);
      return {
        title: `Watch-Lanterns  ${litCount()} / 7`,
        detail: next ? `Align the pylons, then wake ${next.name}.` : 'All lanterns burn.',
        target: next ? next.id : 'reedhaven',
      };
    }
    if (state.stage === QUEST_SEEDS) {
      return {
        title: `Glass Seeds  ${state.seeds} / ${SEED_GOAL}`,
        detail: 'Gather glass seeds so the Kestrel can drink their light.',
        target: 'orrery',
      };
    }
    if (state.stage === QUEST_RETURN) {
      return { title: 'Chart the Sea', detail: 'Return to Warden Pell with the finished survey.', target: 'reedhaven' };
    }
    return { title: 'Survey Complete', detail: 'The seven lanterns hold. The silt sea is mapped.', target: 'choir' };
  }

  function toast(text) {
    state.toast = text;
    state.toastTime = 3.4;
  }

  function tick(dt) {
    if (state.toastTime > 0) state.toastTime -= dt;
  }

  function advanceAfterLight() {
    if (litCount() < 7) return;
    state.stage = state.seeds >= SEED_GOAL ? QUEST_RETURN : QUEST_SEEDS;
    toast(state.stage === QUEST_RETURN ? 'Every lantern burns. Carry the chart back to Reedhaven.' : 'The lanterns burn. Gather glass seeds for the return.');
  }

  function interact(kind, id) {
    if (kind === 'npc' && id === 'pell') {
      state.talked.pell = true;
      if (state.stage === QUEST_TALK) {
        state.stage = QUEST_LIGHT;
        toast('Pell: Align three pylons, then wake each Watch-Lantern.');
        return true;
      }
      if (state.stage === QUEST_RETURN) {
        state.stage = QUEST_DONE;
        toast('Pell: The marches remember their light. The survey is complete.');
        return true;
      }
      toast(state.stage === QUEST_DONE ? 'Pell: Fair wind, cartographer.' : 'Pell: The lanterns still wait.');
      return true;
    }
    if (kind === 'npc') {
      const npc = NPCS.find((n) => n.id === id);
      state.talked[id] = true;
      toast(id === 'iri' ? 'Iri: The Salt Mirror keeps every lantern twice — once in the sky, once below.' : 'Sable: The Choir Spire sings when all seven flames agree.');
      return Boolean(npc);
    }
    if (kind === 'lantern') {
      const lantern = state.lanterns.find((l) => l.id === id);
      if (!lantern || lantern.lit) return false;
      if (state.stage === QUEST_TALK) {
        toast('The lantern is cold. Pell will know the rite.');
        return false;
      }
      lantern.lit = true;
      toast(`Watch-Lantern lit: ${LANDMARKS.find((m) => m.id === id).name}`);
      advanceAfterLight();
      return true;
    }
    if (kind === 'seed') {
      state.seeds += 1;
      toast(`Glass seed gathered  ${state.seeds} / ${SEED_GOAL}`);
      if (state.stage === QUEST_SEEDS && state.seeds >= SEED_GOAL) {
        state.stage = QUEST_RETURN;
        toast('The seeds are enough. Carry the chart back to Reedhaven.');
      }
      return true;
    }
    return false;
  }

  function reset() {
    state.stage = QUEST_TALK;
    for (const lantern of state.lanterns) lantern.lit = false;
    state.seeds = 0;
    state.talked = {};
    state.toast = '';
    state.toastTime = 0;
  }

  return { state, current, interact, tick, toast, reset, litCount };
}
