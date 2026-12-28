import { useEffect, useState } from 'react';
import { Explorer } from '@/features/explorer';
import { FilePicker, getStartupContext } from '@/features/file-picker';
import type { StartupContext } from '@/shared/types/file-system';

export function App() {
  const [context, setContext] = useState<StartupContext | null>(null);
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    void getStartupContext()
      .then((ctx) => setContext(ctx))
      .catch(() => setContext(null))
      .finally(() => setResolved(true));
  }, []);

  if (!resolved) {
    return (
      <div
        className="h-screen w-screen"
        style={{ backgroundColor: 'var(--surface-canvas)' }}
      />
    );
  }

  if (context?.mode === 'picker' && context.pickerRequest) {
    return <FilePicker request={context.pickerRequest} />;
  }

  return <Explorer initialContext={context ?? undefined} />;
}
