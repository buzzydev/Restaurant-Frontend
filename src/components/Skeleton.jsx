export function SkeletonCardGrid({ count = 4, columns = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div className={`grid ${columns} gap-5`} aria-busy="true" aria-label="Yuklanmoqda">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden animate-pulse"
        >
          <div className="w-full h-44 bg-light-surface-container" />
          <div className="p-4 flex flex-col gap-3">
            <div className="h-5 w-3/4 rounded bg-light-secondary-container" />
            <div className="h-4 w-1/2 rounded bg-light-secondary-container" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-5 w-24 rounded bg-light-secondary-container" />
              <div className="w-10 h-10 rounded-full bg-light-surface-container" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonList({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true" aria-label="Yuklanmoqda">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant animate-pulse flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-5 w-16 rounded bg-light-secondary-container" />
            <div className="h-6 w-24 rounded-full bg-light-surface-container" />
          </div>
          <div className="h-4 w-36 rounded bg-light-secondary-container" />
          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
            <div className="h-5 w-28 rounded bg-light-secondary-container" />
            <div className="h-4 w-20 rounded bg-light-secondary-container" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonTableRows({ rows = 4, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} className="animate-pulse">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={cIdx} className="px-4 py-4">
              <div className="h-4 w-full max-w-[120px] rounded bg-light-secondary-container" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
