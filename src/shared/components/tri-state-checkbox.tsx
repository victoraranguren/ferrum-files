import { useEffect, useRef } from 'react';
import type { SelectionState } from '@/shared/lib/bulk-selection';

interface TriStateCheckboxProps {
  state: SelectionState;
  onChange: () => void;
  ariaLabel: string;
  className?: string;
}

export function TriStateCheckbox({
  state,
  onChange,
  ariaLabel,
  className,
}: TriStateCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = state === 'some';
    }
  }, [state]);

  return (
    <input
      ref={inputRef}
      type="checkbox"
      checked={state === 'all'}
      onChange={onChange}
      aria-label={ariaLabel}
      className={className}
    />
  );
}
