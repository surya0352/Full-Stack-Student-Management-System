import { Download, GraduationCap, Plus, RefreshCw } from 'lucide-react';

export default function Navbar({
  dbStatus,
  onAddStudent,
  onRefresh,
  exportUrl,
  isLoading
}) {
  const statusClass =
    dbStatus === 'connected'
      ? 'status-dot--ok'
      : dbStatus === 'checking'
        ? 'status-dot--warn'
        : 'status-dot--err';

  const statusLabel =
    dbStatus === 'connected'
      ? 'MySQL Connected'
      : dbStatus === 'checking'
        ? 'Checking DB...'
        : 'DB Disconnected';

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="brand">
          <div className="brand__icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="brand__title">CampusCore</h1>
            <p className="brand__subtitle">Student Management System</p>
          </div>
        </div>

        <div className="topbar__actions">
          <div className="db-pill" title="Backend & MySQL health status">
            <span className={`status-dot ${statusClass}`} />
            <span>{statusLabel}</span>
          </div>

          <button
            type="button"
            className="btn btn--ghost"
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh data"
          >
            <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
            <span className="hide-sm">Refresh</span>
          </button>

          <a
            href={exportUrl}
            className="btn btn--secondary"
            download="students-export.csv"
            title="Export current filtered results to CSV"
          >
            <Download size={16} />
            <span className="hide-sm">Export CSV</span>
          </a>

          <button type="button" className="btn btn--primary" onClick={onAddStudent}>
            <Plus size={17} />
            <span>Add Student</span>
          </button>
        </div>
      </div>
    </header>
  );
}
