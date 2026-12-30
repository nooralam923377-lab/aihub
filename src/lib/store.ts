import { useSyncExternalStore } from 'react';
import type { Plan } from './types';

interface AppState {
  plan: Plan;
  chatHistoryCount: number;
  autoTranslate: boolean;
  notifications: boolean;
  dataSaver: boolean;
}

let state: AppState = {
  plan: 'free',
  chatHistoryCount: 0,
  autoTranslate: true,
  notifications: true,
  dataSaver: false,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function getState(): AppState {
  return state;
}

export function setState(partial: Partial<AppState>) {
  state = { ...state, ...partial };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState);
}
