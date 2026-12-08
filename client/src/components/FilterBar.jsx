import { LayoutGrid, List, RotateCcw, Search, X } from 'lucide-react';
import {
  DEPARTMENTS,
  ENROLLMENT_STATUSES,
  SEMESTERS,
  SORT_OPTIONS
} from '../constants/options.js';

export default function FilterBar({
  filters,
  onFilterChange,
  onReset,
  viewMode,
  onViewModeChange,
  totalResults
}) {
  const hasActiveFilters =
    filters.search ||
    filters.department !== 'All' ||
    filters.status !== 'All' ||
    filters.semester !== 'All' ||
    `${filters.sortBy}:${filters.sortOrder}` !== 'created_at:desc';

  return (
    <section className="filter-bar">
      <div className="filter-bar__search-row">
        <div className="search-input-wrap">
          <Search size={17} className="search-input-wrap__icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, roll number, email, course, or department..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            aria-label="Search students"
          />
          {filters.search && (
            <button
              type="button"
              className="search-input-wrap__clear"
              onClick={() => onFilterChange('search', '')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-toggle__btn ${viewMode === 'table' ? 'is-active' : ''}`}
            onClick={() => onViewModeChange('table')}
            title="Table view"
          >
            <List size={16} />
            <span>Table</span>
          </button>
          <button
            type="button"
            className={`view-toggle__btn ${viewMode === 'grid' ? 'is-active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            title="Card grid view"
          >
            <LayoutGrid size={16} />
            <span>Cards</span>
          </button>
        </div>
      </div>

      <div className="filter-bar__controls">
        <div className="filter-group">
          <label className="filter-select-wrap">
            <span>Department</span>
            <select
              value={filters.department}
              onChange={(e) => onFilterChange('department', e.target.value)}
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-select-wrap">
            <span>Status</span>
            <select
              value={filters.status}
              onChange={(e) => onFilterChange('status', e.target.value)}
            >
              <option value="All">All Statuses</option>
              {ENROLLMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-select-wrap">
            <span>Semester</span>
            <select
              value={filters.semester}
              onChange={(e) => onFilterChange('semester', e.target.value)}
            >
              <option value="All">All Semesters</option>
              {SEMESTERS.map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-select-wrap">
            <span>Sort By</span>
            <select
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(':');
                onFilterChange('sort', { sortBy, sortOrder });
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="filter-bar__meta">
          <span className="result-count">
            {totalResults} {totalResults === 1 ? 'student' : 'students'} found
          </span>
          {hasActiveFilters && (
            <button type="button" className="btn btn--text" onClick={onReset}>
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
