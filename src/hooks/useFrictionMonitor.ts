import { track } from '../monitor';
import { useRef, useState } from 'react';

const HESITATION_TIME_MS = 10000;
const ERROR_THRESHOLD = 2;

export interface FrictionEvent {
  field: string;
  reason: 'hesitation' | 'repeated-error';
  timeSpent: number;
}

export function useFrictionMonitor() {
  const startTimes = useRef<Record<string, number>>({});
  const errors = useRef<Record<string, number>>({});
  const [frictionLog, setFrictionLog] = useState<FrictionEvent[]>([]);
  const [focusMode, setFocusMode] = useState(false);

  const focused = useRef(false);
  function activate() {
    if (!focused.current) track('focus');
    focused.current = true;
    setFocusMode(true);
  }
  const startField = (field: string) => {
    startTimes.current[field] = Date.now();
  };

  const endField = (field: string) => {
    const start = startTimes.current[field];
    if (!start) return;

    const duration = Date.now() - start;

    if (duration >= HESITATION_TIME_MS) {
      track('hesitation');
      setFrictionLog((prev) => [
        ...prev,
        {
          field,
          reason: 'hesitation',
          timeSpent: Math.round(duration / 1000),
        },
      ]);

      activate();
    }

    delete startTimes.current[field];
  };

  const recordFieldError = (field: string) => {
    const count = (errors.current[field] ?? 0) + 1;
    errors.current[field] = count;
    if (count === ERROR_THRESHOLD) {
      track('error');
      setFrictionLog(logs => [...logs, {field, reason:'repeated-error', timeSpent:0}]);
      activate();
    }
  };

  return {
    frictionLog,
    focusMode,
    startField,
    endField,
    recordFieldError,
  };
}