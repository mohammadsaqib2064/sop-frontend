import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, UserCheck, Trash2, UserPen, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';
import { getAllUsers, approveUser, deleteUser } from '../api/user.service.js';
import { getAllDepartments } from '../api/department.service.js';
import { roleLabel } from '../utils/permissions.js';

export default function UserManagement() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [actionLoading, setActionLoading] = useState({});
  const [departments, setDepartments] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    password: '',
    role: 'worker',
    department: ''
  });
  const [createFormError, setCreateFormError] = useState('');
  const [approveModal, setApproveModal] = useState({
    isOpen: false,
    userId: null,
    userName: ''
  });
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    userId: null,
    userName: ''
  });

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Access Denied</div>
        <p className="text-gray-600 mb-4">Only administrators can access user management.</p>
        <button 
          onClick={() => navigate('/dashboard')} 
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-[#162d4a]"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  // Fetch users and departments
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        const [usersRes, departmentsRes] = await Promise.all([
          getAllUsers(),
          getAllDepartments()
        ]);
        
        if (usersRes.success) {
          // Sort users: management roles first, then others
          const sortedUsers = usersRes.data.sort((a, b) => {
            const managementRoles = ['admin', 'gm', 'boss1', 'boss2'];
            const aIsManagement = managementRoles.includes(a.role);
            const bIsManagement = managementRoles.includes(b.role);
            
            if (aIsManagement && !bIsManagement) return -1;
            if (!aIsManagement && bIsManagement) return 1;
            
            // If both are management or both are not, sort by role then name
            if (a.role !== b.role) return a.role.localeCompare(b.role);
            return a.name.localeCompare(b.name);
          });
          setUsers(sortedUsers);
        }
        
        if (departmentsRes.success) {
          setDepartments(departmentsRes.data);
        }
      } catch (error) {
        console.error('UserManagement fetch error:', error);
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle user approval
  const handleApproveUser = (userId, userName) => {
    setApproveModal({
      isOpen: true,
      userId,
      userName
    });
  };

  const confirmApproveUser = async () => {
    try {
      setActionLoading(prev => ({ ...prev, [approveModal.userId]: true }));
      
      const response = await approveUser(approveModal.userId);
      if (response.success) {
        // Update user in local state
        setUsers(prev => prev.map(u => 
          u._id === approveModal.userId ? { ...u, isApproved: true } : u
        ));
        setApproveModal({ isOpen: false, userId: null, userName: '' });
        showToast(`User "${approveModal.userName}" has been approved successfully`, 'success');
      }
    } catch (error) {
      console.error('Approve user error:', error);
      alert(error.message || 'Failed to approve user');
    } finally {
      setActionLoading(prev => ({ ...prev, [approveModal.userId]: false }));
    }
  };

  // Handle user deletion
  const handleDeleteUser = (userId, userName) => {
    setDeleteModal({
      isOpen: true,
      userId,
      userName
    });
  };

  const confirmDeleteUser = async () => {
    try {
      setActionLoading(prev => ({ ...prev, [deleteModal.userId]: true }));
      
      const response = await deleteUser(deleteModal.userId);
      if (response.success) {
        // Remove user from local state
        setUsers(prev => prev.filter(u => u._id !== deleteModal.userId));
        setDeleteModal({ isOpen: false, userId: null, userName: '' });
        showToast(`User "${deleteModal.userName}" has been deleted successfully`, 'success');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      alert(error.message || 'Failed to delete user');
    } finally {
      setActionLoading(prev => ({ ...prev, [deleteModal.userId]: false }));
    }
  };

  // Handle create user
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateFormError('');

    // Validation
    if (!createForm.name || !createForm.password) {
      setCreateFormError('All fields are required');
      return;
    }

    if (createForm.role === 'worker' && !createForm.department) {
      setCreateFormError('Department is required for employees');
      return;
    }

    if (createForm.password.length < 6) {
      setCreateFormError('Password must be at least 6 characters');
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, create: true }));

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sop_web_application_user'))?.data?.token}`
        },
        body: JSON.stringify(createForm)
      });

      const data = await response.json();

      if (data.success) {
        // Refresh users list
        const usersRes = await getAllUsers();
        if (usersRes.success) {
          setUsers(usersRes.data);
        }
        // Reset form
        setCreateForm({ name: '', password: '', role: 'worker', department: '' });
        setShowCreateForm(false);
        setCreateFormError('');
        showToast(`User "${createForm.name}" has been created successfully`, 'success');
      } else {
        setCreateFormError(data.message || 'Failed to create user');
      }
    } catch (error) {
      console.error('Create user error:', error);
      setCreateFormError('Failed to create user');
    } finally {
      setActionLoading(prev => ({ ...prev, create: false }));
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={8} />;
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
    <>
      <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-primary">User Management</h2>
          <p className="text-sm text-gray-600">Manage user accounts and permissions.</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-[#162d4a] min-h-11"
        >
          <Plus className="h-4 w-4" />
          {showCreateForm ? 'Cancel' : 'Add User'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-xl shadow-card p-6">
          <h3 className="text-lg font-semibold mb-4">Create New User</h3>
          <form onSubmit={handleCreateUser} className="space-y-4">
            {createFormError && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg">
                {createFormError}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g. Ali Ahmed"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({...createForm, role: e.target.value, department: ''})}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="worker">Employee</option>
                </select>
              </div>
              
              {createForm.role === 'worker' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select
                    value={createForm.department}
                    onChange={(e) => setCreateForm({...createForm, department: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept._id} value={dept.name}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setCreateForm({ name: '', password: '', role: 'worker', department: '' });
                  setCreateFormError('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading.create}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-[#162d4a] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading.create ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-card overflow-hidden">
        {users.length === 0 ? (
          <EmptyState title="No users found" description="User accounts will appear here." />
        ) : (
          <>
          <div className="grid grid-cols-1 gap-3 p-4 md:hidden">
            {users.map((userItem) => (
              <div key={userItem._id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium text-gray-900">{userItem.name}</div>
                  {userItem.isApproved ? (
                    <div className="inline-flex items-center gap-1 text-green-700 text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="font-medium">Approved</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 text-yellow-700 text-sm">
                      <XCircle className="h-4 w-4" />
                      <span className="font-medium">Pending</span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">Role</div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      userItem.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      userItem.role === 'gm' ? 'bg-blue-100 text-blue-700' :
                      userItem.role === 'boss1' || userItem.role === 'boss2' ? 'bg-orange-100 text-orange-700' :
                      userItem.role === 'worker' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {roleLabel(userItem.role).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Department</div>
                    <div>{userItem.department || '-'}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {!userItem.isApproved && userItem._id !== user._id && (
                    <button
                      onClick={() => handleApproveUser(userItem._id, userItem.name)}
                      disabled={actionLoading[userItem._id]}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <UserCheck className="h-4 w-4" />
                      {actionLoading[userItem._id] ? 'Approving...' : 'Approve'}
                    </button>
                  )}
                  {userItem._id !== user._id ? (
                    <button
                      onClick={() => handleDeleteUser(userItem._id, userItem.name)}
                      disabled={actionLoading[userItem._id]}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="h-4 w-4" />
                      {actionLoading[userItem._id] ? 'Deleting...' : 'Delete'}
                    </button>
                  ) : (
                    <span className="text-sm text-gray-500 italic py-2">You</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 bg-gray-50">
                  <th className="py-3 px-4 font-medium">Name</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Department</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userItem) => (
                  <tr key={userItem._id} className="border-t border-gray-200">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <UserCheck className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{userItem.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        userItem.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        userItem.role === 'gm' ? 'bg-blue-100 text-blue-700' :
                        userItem.role === 'boss1' || userItem.role === 'boss2' ? 'bg-orange-100 text-orange-700' :
                        userItem.role === 'worker' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {roleLabel(userItem.role).toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-gray-900">{userItem.department || '-'}</div>
                    </td>
                    <td className="py-3 px-4">
                      {userItem.isApproved ? (
                        <div className="inline-flex items-center gap-1 text-green-700">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="font-medium">Approved</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-yellow-700">
                          <XCircle className="h-4 w-4" />
                          <span className="font-medium">Pending</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {!userItem.isApproved && userItem._id !== user._id && (
                          <button
                            onClick={() => handleApproveUser(userItem._id, userItem.name)}
                            disabled={actionLoading[userItem._id]}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium transition-all duration-200 min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <UserCheck className="h-4 w-4" />
                            {actionLoading[userItem._id] ? 'Approving...' : 'Approve'}
                          </button>
                        )}
                        {userItem._id !== user._id && (
                          <button
                            onClick={() => handleDeleteUser(userItem._id, userItem.name)}
                            disabled={actionLoading[userItem._id]}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-all duration-200 min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="h-4 w-4" />
                            {actionLoading[userItem._id] ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                        {userItem._id === user._id && (
                          <span className="text-xs text-gray-500 italic">You</span>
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
    </div>

    {/* Approve User Confirmation Modal */}
    <ConfirmationModal
      isOpen={approveModal.isOpen}
      onClose={() => setApproveModal({ isOpen: false, userId: null, userName: '' })}
      onConfirm={confirmApproveUser}
      title="Approve User"
      message={`Approve account for "${approveModal.userName}"?`}
      confirmText="Approve"
      cancelText="Cancel"
      type="approve"
      loading={actionLoading[approveModal.userId]}
    />

    {/* Delete User Confirmation Modal */}
    <ConfirmationModal
      isOpen={deleteModal.isOpen}
      onClose={() => setDeleteModal({ isOpen: false, userId: null, userName: '' })}
      onConfirm={confirmDeleteUser}
      title="Delete User"
      message={`Delete account "${deleteModal.userName}"? This cannot be undone.`}
      confirmText="Delete"
      cancelText="Cancel"
      type="delete"
      loading={actionLoading[deleteModal.userId]}
    />
    </>
  );
}
