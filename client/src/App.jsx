import { useCallback, useEffect, useMemo, useState } from 'react';
import { Database, GraduationCap, Plus } from 'lucide-react';
import DeleteConfirmModal from './components/DeleteConfirmModal.jsx';
import FilterBar from './components/FilterBar.jsx';
import Navbar from './components/Navbar.jsx';
import Pagination from './components/Pagination.jsx';
import StatsCards from './components/StatsCards.jsx';
import StudentDetailModal from './components/StudentDetailModal.jsx';
import StudentFormModal from './components/StudentFormModal.jsx';
import StudentGrid from './components/StudentGrid.jsx';
import StudentTable from './components/StudentTable.jsx';
import Toast from './components/Toast.jsx';
import { studentApi } from './services/api.js';

const DEFAULT_FILTERS = {
  search: '',
  department: 'All',
  status: 'All',
  semester: 'All',
  sortBy: 'created_at',
  sortOrder: 'desc',
  page: 1,
  limit: 10
};

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [stats, setStats] = useState(null);

  const [dbStatus, setDbStatus] = useState('checking');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch,
      department: filters.department,
      status: filters.status,
      semester: filters.semester,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page: filters.page,
      limit: filters.limit
    }),
    [
      debouncedSearch,
      filters.department,
      filters.status,
      filters.semester,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit
    ]
  );

  const checkHealth = useCallback(async () => {
    try {
      const res = await studentApi.health();
      setDbStatus(res.database?.connected ? 'connected' : 'disconnected');
    } catch {
      setDbStatus('disconnected');
    }
  }, []);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await studentApi.stats();
      setStats(res.data);
    } catch {
      // Handled by main fetch banner
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await studentApi.list(queryParams);
      setStudents(res.data || []);
      setPagination(res.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
      setDbStatus('connected');
    } catch (err) {
      setApiError(err.message || 'Unable to fetch students.');
      if (err.status === 503 || !err.status) {
        setDbStatus('disconnected');
      }
    } finally {
      setLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    checkHealth();
    loadStats();
  }, [checkHealth, loadStats]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleRefresh = () => {
    checkHealth();
    loadStats();
    loadStudents();
  };

  const handleFilterChange = (key, value) => {
    if (key === 'sort') {
      setFilters((prev) => ({
        ...prev,
        sortBy: value.sortBy,
        sortOrder: value.sortOrder,
        page: 1
      }));
      return;
    }
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1
    }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormOpen(true);
  };

  const openEditModal = (student) => {
    setViewingStudent(null);
    setEditingStudent(student);
    setFormOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    setSubmitting(true);
    try {
      if (editingStudent) {
        await studentApi.update(editingStudent.id, payload);
        showToast(`${payload.first_name} ${payload.last_name} updated.`);
      } else {
        await studentApi.create(payload);
        showToast(`${payload.first_name} ${payload.last_name} enrolled.`);
      }
      setFormOpen(false);
      setEditingStudent(null);
      await Promise.all([loadStudents(), loadStats()]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setDeleting(true);
    try {
      await studentApi.remove(deletingStudent.id);
      showToast(`${deletingStudent.first_name} ${deletingStudent.last_name} deleted.`);
      setDeletingStudent(null);
      setViewingStudent(null);
      await Promise.all([loadStudents(), loadStats()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete student.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        dbStatus={dbStatus}
        onAddStudent={openAddModal}
        onRefresh={handleRefresh}
        exportUrl={studentApi.getExportUrl(queryParams)}
        isLoading={loading}
      />

      <main className="main-container">
        {apiError && (
          <div className="connection-banner" role="alert">
            <Database size={18} />
            <div>
              <strong>Backend / MySQL Connection Issue:</strong> {apiError}. Ensure MySQL is running,
              configured in <code>server/.env</code>, and the Express server is started.
            </div>
          </div>
        )}

        <StatsCards stats={stats} loading={statsLoading} />

        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          totalResults={pagination.total}
        />

        {loading ? (
          <div className="table-card loading-card">
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">
              <GraduationCap size={32} />
            </div>
            <h3>No students found</h3>
            <p>
              {filters.search || filters.department !== 'All' || filters.status !== 'All' || filters.semester !== 'All'
                ? 'Try clearing or adjusting your search and filter criteria.'
                : 'Get started by enrolling your first student record into MySQL.'}
            </p>
            <div className="empty-state__actions">
              {(filters.search || filters.department !== 'All' || filters.status !== 'All' || filters.semester !== 'All') && (
                <button type="button" className="btn btn--secondary" onClick={handleResetFilters}>
                  Clear Filters
                </button>
              )}
              <button type="button" className="btn btn--primary" onClick={openAddModal}>
                <Plus size={16} />
                <span>Enroll Student</span>
              </button>
            </div>
          </div>
        ) : viewMode === 'table' ? (
          <StudentTable
            students={students}
            onView={setViewingStudent}
            onEdit={openEditModal}
            onDelete={setDeletingStudent}
          />
        ) : (
          <StudentGrid
            students={students}
            onView={setViewingStudent}
            onEdit={openEditModal}
            onDelete={setDeletingStudent}
          />
        )}

        <Pagination
          pagination={pagination}
          onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          onLimitChange={(nextLimit) =>
            setFilters((prev) => ({ ...prev, limit: nextLimit, page: 1 }))
          }
        />
      </main>

      <StudentFormModal
        isOpen={formOpen}
        student={editingStudent}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        onSubmit={handleSaveStudent}
        isSubmitting={submitting}
      />

      <StudentDetailModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={openEditModal}
        onDelete={(student) => {
          setViewingStudent(null);
          setDeletingStudent(student);
        }}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
