import { ChevronRight } from 'lucide-react';
import type { CategoryBreakdown, FileCategory } from '@/shared/types/file-system';
import { CATEGORY_META, formatBytes } from '@/shared/lib/format';

interface CategoryBreakdownListProps {
  categories: CategoryBreakdown[];
  activeCategory: FileCategory | null;
  onSelectCategory: (category: FileCategory | null) => void;
}

export function CategoryBreakdownList({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoryBreakdownListProps) {
  if (categories.length === 0) {
    return (
      <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        Esta carpeta no contiene archivos para distribuir.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {categories.map((item) => {
        const color = CATEGORY_META[item.category].color;
        const isSelected = activeCategory === item.category;
        const extSummary = item.topExtensions
          .slice(0, 3)
          .map((e) => e.extension)
          .join(', ');

        return (
          <button
            key={item.category}
            type="button"
            onClick={() => onSelectCategory(isSelected ? null : item.category)}
            className="ferrum-btn ferrum-hoverable w-full rounded-lg border p-2.5 text-left"
            style={{
              borderColor: isSelected ? color : 'var(--border-subtle)',
              backgroundColor: isSelected ? 'var(--surface-selected)' : 'var(--surface-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span
                  className="truncate text-xs font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.label}
                </span>
                {extSummary ? (
                  <span
                    className="hidden truncate font-mono text-2xs sm:inline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {extSummary}
                  </span>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                  {item.fileCount.toLocaleString('es')} arch.
                </span>
                <span
                  className="tabular-nums text-xs font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {formatBytes(item.bytes)}
                </span>
                <span
                  className="tabular-nums w-12 text-right text-2xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.percentage.toFixed(1)}%
                </span>
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                  aria-hidden="true"
                />
              </div>
            </div>

            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--surface-hover)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(item.percentage, 1)}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
