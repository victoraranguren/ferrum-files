import { useMemo } from 'react';
import type { CategoryBreakdown, FileCategory } from '@/shared/types/file-system';
import { CATEGORY_META, formatBytes } from '@/shared/lib/format';

interface WeightDonutChartProps {
  totalBytes: number;
  totalFiles: number;
  categories: CategoryBreakdown[];
  activeCategory: FileCategory | null;
  onSelectCategory: (category: FileCategory | null) => void;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function WeightDonutChart({
  totalBytes,
  totalFiles,
  categories,
  activeCategory,
  onSelectCategory,
}: WeightDonutChartProps) {
  const segments = useMemo(() => {
    if (totalBytes <= 0) return [];
    let accumulated = 0;
    return categories
      .filter((item) => item.bytes > 0)
      .map((item) => {
        const ratio = item.bytes / totalBytes;
        const arcLength = Math.max(ratio * CIRCUMFERENCE, 2.2);
        const offset = accumulated;
        accumulated += ratio * CIRCUMFERENCE;
        return {
          ...item,
          color: CATEGORY_META[item.category].color,
          arcLength,
          offset,
          widthPercent: Math.max(ratio * 100, 1.2),
        };
      });
  }, [categories, totalBytes]);

  const activeItem = activeCategory
    ? categories.find((c) => c.category === activeCategory) ?? null
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:items-center sm:justify-start sm:gap-5">
        <div className="relative h-36 w-36 shrink-0">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Distribución de espacio total: ${formatBytes(totalBytes)}`}
          >
            <circle
              cx="70"
              cy="70"
              r={RADIUS}
              fill="none"
              stroke="var(--surface-hover)"
              strokeWidth="16"
            />
            {segments.map((seg) => {
              const isSelected = activeCategory === seg.category;
              const isDimmed = activeCategory !== null && !isSelected;
              return (
                <circle
                  key={seg.category}
                  cx="70"
                  cy="70"
                  r={RADIUS}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isSelected ? '19' : '16'}
                  strokeDasharray={`${seg.arcLength} ${CIRCUMFERENCE}`}
                  strokeDashoffset={-seg.offset}
                  opacity={isDimmed ? 0.3 : 1}
                  className="cursor-pointer transition-opacity duration-150"
                  onClick={() =>
                    onSelectCategory(isSelected ? null : seg.category)
                  }
                >
                  <title>{`${seg.label}: ${formatBytes(seg.bytes)} (${seg.percentage}%)`}</title>
                </circle>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="tabular-nums font-bold tracking-tight"
              style={{
                color: 'var(--text-primary)',
                fontSize: 'clamp(13px, calc(var(--app-font-size) * 1.05), 17px)',
              }}
            >
              {formatBytes(activeItem ? activeItem.bytes : totalBytes)}
            </span>
            <span
              className="max-w-[92px] truncate"
              style={{
                color: 'var(--text-secondary)',
                fontSize: 'clamp(10px, calc(var(--app-font-size) * 0.78), 13px)',
              }}
            >
              {activeItem
                ? `${activeItem.label} (${activeItem.percentage}%)`
                : `${totalFiles.toLocaleString('es')} archivos`}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Distribución por tipo de archivo
            </p>
            <p className="mt-0.5 text-2xs" style={{ color: 'var(--text-muted)' }}>
              Haz clic en un color o categoría para ver los archivos que más pesan de ese tipo.
            </p>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--surface-hover)' }}
          >
            {segments.map((seg) => {
              const isSelected = activeCategory === seg.category;
              const isDimmed = activeCategory !== null && !isSelected;
              return (
                <button
                  key={seg.category}
                  type="button"
                  title={`${seg.label}: ${formatBytes(seg.bytes)} (${seg.percentage}%)`}
                  aria-label={`Filtrar por ${seg.label}: ${formatBytes(seg.bytes)}`}
                  onClick={() => onSelectCategory(isSelected ? null : seg.category)}
                  style={{
                    width: `${seg.widthPercent}%`,
                    backgroundColor: seg.color,
                    opacity: isDimmed ? 0.28 : 1,
                  }}
                  className="h-full cursor-pointer border-r border-black/20 last:border-r-0 transition-opacity duration-150"
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
