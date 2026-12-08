import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange, onLimitChange }) {
  const { page = 1, limit = 10, total = 0, totalPages = 1 } = pagination;
  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="pagination">
      <div className="pagination__info">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of <strong>{total}</strong> students
      </div>

      <div className="pagination__controls">
        <label className="limit-select">
          <span>Rows:</span>
          <select value={limit} onChange={(e) => onLimitChange(Number(e.target.value))}>
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="page-buttons">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          {pages.map((item, idx) =>
            item === '...' ? (
              <span key={`dots-${idx}`} className="page-dots">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`page-btn ${item === page ? 'is-active' : ''}`}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
