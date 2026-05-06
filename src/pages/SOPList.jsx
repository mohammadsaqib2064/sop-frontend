import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Trash2 } from 'lucide-react';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { canViewSOP, isWorkerRole } from '../utils/permissions.js';
import { getAllDepartments } from '../api/department.service.js';
import { getAllSOPs, deleteSOP } from '../api/sop.service.js';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function SOPList() {
  const navigate = useNavigate();
  const query = useQuery();
  const { user } = useAuth();
  const { showToast } = useToast();
  const role = user?.role;
  const isWorker = isWorkerRole(role);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(query.get('department') || 'all');
  const [searchText, setSearchText] = useState('');
  const [departments, setDepartments] = useState([]);
  const [sops, setSOPs] = useState([]);
  const [actionLoading, setActionLoading] = useState({});
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    sopId: null,
    sopTitle: ''
  });

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        const [departmentsRes, sopsRes] = await Promise.all([
          getAllDepartments(),
          getAllSOPs(isWorker ? undefined : { department: departmentFilter !== 'all' ? departmentFilter : undefined })
        ]);

        if (departmentsRes.success) {
          setDepartments(departmentsRes.data);
        }

        if (sopsRes.success) {
          setSOPs(sopsRes.data);
        }
      } catch (error) {
        console.error('SOPList fetch error:', error);
        setError('Failed to load SOPs');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [departmentFilter]);

  // Handle SOP deletion
  const handleDeleteSOP = async (sopId, sopTitle) => {
    setDeleteModal({
      isOpen: true,
      sopId,
      sopTitle
    });
  };

  const confirmDelete = async () => {
    try {
      setActionLoading(prev => ({ ...prev, [deleteModal.sopId]: true }));
      
      const response = await deleteSOP(deleteModal.sopId);
      if (response.success) {
        // Remove SOP from local state
        setSOPs(prev => prev.filter(s => s._id !== deleteModal.sopId));
        setDeleteModal({ isOpen: false, sopId: null, sopTitle: '' });
        showToast(`SOP "${deleteModal.sopTitle}" has been deleted successfully`, 'success');
      }
    } catch (error) {
      console.error('Delete SOP error:', error);
      alert(error.message || 'Failed to delete SOP');
    } finally {
      setActionLoading(prev => ({ ...prev, [deleteModal.sopId]: false }));
    }
  };

  // Filter SOPs based on user permissions and search
  const filtered = useMemo(() => {
    const visible = sops.filter((s) => canViewSOP(s, user));

    const text = searchText.trim().toLowerCase();
    return text
      ? visible.filter(
          (s) =>
            s.title.toLowerCase().includes(text) ||
            (s.sopNumber && s.sopNumber.toLowerCase().includes(text))
        )
      : visible;
  }, [sops, user, searchText]);

  if (loading) {
    return <LoadingSkeleton rows={6} />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-[#162d4a]"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-primary">SOPs</h2>
          <p className="text-sm text-gray-600">
            {isWorker ? 'View Standard Operating Procedures for your department.' : 'Browse and manage Standard Operating Procedures.'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {!isWorker && role === 'admin' && (
            <button
              onClick={() => navigate('/sops/create')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-white text-sm font-medium hover:bg-[#162d4a]"
            >
              <Plus className="h-4 w-4" />
              Create SOP
            </button>
          )}
          <div className={`relative ${isWorker ? 'flex-1 sm:w-80' : 'flex-1 sm:w-72'}`}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="Search by SOP ID or title"
            />
          </div>
          {!isWorker && (
            <div className="relative sm:w-56">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent appearance-none bg-white"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-card p-5">
        {filtered.length === 0 ? (
          <EmptyState title="No SOPs found" description="Try another department or a different keyword." />
        ) : (
          <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((s) => (
              <div key={s._id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-gray-500">SOP ID</div>
                    <div className="font-medium text-sm">{s.sopNumber || s._id}</div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Title</div>
                  <div className="text-sm font-medium text-gray-900">{s.title}</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">Department</div>
                    <div>{s.departmentId?.name || 'Unknown'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Created</div>
                    <div>{new Date(s.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => navigate(`/sops/${encodeURIComponent(s._id)}`)}
                    className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 font-medium text-sm min-h-11"
                  >
                    View
                  </button>
                  {!isWorker && role === 'admin' && (
                    <>
                      <button
                        onClick={() => navigate(`/sops/${encodeURIComponent(s._id)}/edit`)}
                        className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium text-sm min-h-11"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSOP(s._id, s.title)}
                        disabled={actionLoading[s._id]}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium text-sm min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="h-4 w-4" />
                        {actionLoading[s._id] ? 'Deleting...' : 'Delete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-4">SOP ID</th>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Created Date</th>
                  <th className="py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s._id} className="border-t border-gray-100">
                    <td className="py-3 pr-4 font-medium">{s.sopNumber || s._id}</td>
                    <td className="py-3 pr-4">{s.title}</td>
                    <td className="py-3 pr-4">
                      {s.departmentId?.name || 'Unknown'}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="py-3 pr-4">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/sops/${encodeURIComponent(s._id)}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 font-medium text-sm transition-all duration-200 min-h-11"
                        >
                          View
                        </button>
                        {!isWorker && role === 'admin' && (
                          <>
                            <button
                              onClick={() => navigate(`/sops/${encodeURIComponent(s._id)}/edit`)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium text-sm transition-all duration-200 min-h-11"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteSOP(s._id, s.title)}
                              disabled={actionLoading[s._id]}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium text-sm transition-all duration-200 min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="h-4 w-4" />
                              {actionLoading[s._id] ? 'Deleting...' : 'Delete'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, sopId: null, sopTitle: '' })}
        onConfirm={confirmDelete}
        title="Delete SOP"
        message={`Are you sure you want to delete "${deleteModal.sopTitle}"? This action cannot be undone and will permanently remove this Standard Operating Procedure.`}
        confirmText="Delete SOP"
        cancelText="Cancel"
        type="delete"
        loading={actionLoading[deleteModal.sopId]}
      />
    </div>
  );
}

