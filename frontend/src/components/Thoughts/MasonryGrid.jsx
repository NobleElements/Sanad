import { useState, useEffect, useMemo } from 'react';

export function getMasonryColumnCount(width) {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

export default function MasonryGrid({ items, renderItem, getKey, testId }) {
  const [columnCount, setColumnCount] = useState(() =>
    typeof window !== 'undefined' ? getMasonryColumnCount(window.innerWidth) : 4
  );

  useEffect(() => {
    const handleResize = () => {
      const next = getMasonryColumnCount(window.innerWidth);
      setColumnCount((prev) => (prev === next ? prev : next));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => []);
    items.forEach((item, index) => {
      cols[index % columnCount].push(item);
    });
    return cols;
  }, [items, columnCount]);

  return (
    <div
      data-testid={testId}
      className="grid gap-4 items-start"
      style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
    >
      {columns.map((colItems, colIndex) => (
        <div
          key={colIndex}
          data-testid={testId ? `${testId}-col-${colIndex}` : undefined}
          className="flex flex-col gap-4 min-w-0"
        >
          {colItems.map((item) => (
            <div key={getKey(item)} className="min-w-0">
              {renderItem(item)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
