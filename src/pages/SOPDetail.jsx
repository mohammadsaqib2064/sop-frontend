import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Pencil, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { canManageSOPs, canViewSOP } from '../utils/permissions.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmationModal from '../components/ConfirmationModal.jsx';
import { getSOPById } from '../api/sop.service.js';
import { getApprovals, approveSOP } from '../api/approval.service.js';

export default function SOPDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const role = user?.role;
  const manage = canManageSOPs(role);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sop, setSOP] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    action: null,
    role: null
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        const sopRes = await getSOPById(id);
        if (sopRes.success) {
          setSOP(sopRes.data);
        }

        if (sopRes.data?.status === 'pending') {
          const approvalsRes = await getApprovals(id);
          if (approvalsRes.success) {
            setApprovals(approvalsRes.data);
          }
        }
      } catch (error) {
        console.error('SOPDetail fetch error:', error);
        setError('Failed to load SOP details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    if (sop) {
      const refreshApprovals = async () => {
        try {
          const approvalsRes = await getApprovals(id);
          if (approvalsRes.success) {
            setApprovals(approvalsRes.data);
          }
        } catch (error) {
          console.error('Refresh approvals error:', error);
        }
      };
      refreshApprovals();
    }
  }, [sop?.status, id]);

  const hasUserApproved = (userRole) => {
    return approvals.some(approval => 
      approval.role === userRole && 
      (approval.status === 'approved' || approval.status === 'rejected')
    );
  };

  const handleApproval = async (status, comment) => {
    try {
      setApprovalLoading(true);
      
      const result = await approveSOP(id, status, comment);
      
      if (result.success) {
        const approvalsRes = await getApprovals(id);
        if (approvalsRes.success) {
          setApprovals(approvalsRes.data);
        }
        
        if (result.data.sopStatus !== sop.status) {
          setSOP(prev => ({ ...prev, status: result.data.sopStatus }));
        }
        
        const actionText = status === 'approved' ? 'approved' : 'rejected';
        showToast(`SOP ${actionText}.`, status === 'approved' ? 'success' : 'error');
      }
    } catch (error) {
      console.error('Approval error:', error);
      alert(error.message || 'Failed to submit approval');
    } finally {
      setApprovalLoading(false);
      setConfirmationModal({ isOpen: false, action: null, role: null });
    }
  };

  const showApprovalConfirmation = (action, userRole) => {
    setConfirmationModal({
      isOpen: true,
      action,
      role: userRole
    });
  };

  const confirmApproval = () => {
    handleApproval(confirmationModal.action, '');
  };

  if (loading) {
    return <LoadingSkeleton rows={8} />;
  }

  if (error || !sop) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error || 'SOP not found'}</div>
      </div>
    );
  }

  if (!canViewSOP(sop, user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
              SOP ID: {sop.sopNumber || sop._id}
            </span>
            <StatusBadge status={sop.status} />
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-primary">{sop.title}</h1>
          <p className="text-sm text-gray-600">{sop.description}</p>
        </div>
        <div className="flex items-center gap-3">
          {manage && (
            <button
              onClick={() => navigate(`/sops/${id}/edit`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-sm font-medium transition-all duration-200"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          )}
        </div>
      </div>

      {/* SOP Details */}
      <div className="bg-white rounded-xl shadow-card p-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Steps */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Procedure Steps</h3>
              <div className="space-y-3">
                {sop.steps?.map((step, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-medium">
                      {idx + 1}
                    </div>
                    <div className="text-sm text-gray-700">{step}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Department</h3>
              <div className="text-sm text-gray-700">{sop.departmentId?.name || 'Unknown'}</div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Status</h3>
              <StatusBadge status={sop.status} />
            </div>
          </div>
        </div>
      </div>

      {/* Management Approval */}
      {(sop.status === 'pending' || (sop.status === 'rejected' && role === 'admin') || (sop.status === 'active' && role === 'admin')) && (role === 'admin' || role === 'gm' || role === 'boss1' || role === 'boss2') && (
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="text-lg font-semibold mb-4 text-primary">Management Approval</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* GM Approval */}
            <div className="p-4 rounded-md border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-medium">General Manager</div>
                  <div className="text-xs text-gray-500">GM</div>
                </div>
                <div className="flex items-center gap-2 text-sm shrink-0">
                  {approvals.find(a => a.role === 'gm')?.status === 'approved' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <div className="text-left">
                        <span className="text-green-700 font-medium">Approved</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'gm')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : approvals.find(a => a.role === 'gm')?.status === 'rejected' ? (
                    <>
                      <ThumbsDown className="h-4 w-4 text-red-600" />
                      <div className="text-left">
                        <span className="text-red-700 font-medium">Rejected</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'gm')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span className="text-yellow-700">Pending</span>
                    </>
                  )}
                </div>
              </div>
              {role === 'gm' && !hasUserApproved('gm') && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('approved', 'gm')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('rejected', 'gm')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>

            {/* Boss1 Approval */}
            <div className="p-4 rounded-md border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-medium">Boss One</div>
                  <div className="text-xs text-gray-500">Boss1</div>
                </div>
                <div className="flex items-center gap-2 text-sm shrink-0">
                  {approvals.find(a => a.role === 'boss1')?.status === 'approved' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <div className="text-left">
                        <span className="text-green-700 font-medium">Approved</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'boss1')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : approvals.find(a => a.role === 'boss1')?.status === 'rejected' ? (
                    <>
                      <ThumbsDown className="h-4 w-4 text-red-600" />
                      <div className="text-left">
                        <span className="text-red-700 font-medium">Rejected</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'boss1')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span className="text-yellow-700">Pending</span>
                    </>
                  )}
                </div>
              </div>
              {role === 'boss1' && !hasUserApproved('boss1') && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('approved', 'boss1')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('rejected', 'boss1')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>

            {/* Boss2 Approval */}
            <div className="p-4 rounded-md border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-medium">Boss Two</div>
                  <div className="text-xs text-gray-500">Boss2</div>
                </div>
                <div className="flex items-center gap-2 text-sm shrink-0">
                  {approvals.find(a => a.role === 'boss2')?.status === 'approved' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <div className="text-left">
                        <span className="text-green-700 font-medium">Approved</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'boss2')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : approvals.find(a => a.role === 'boss2')?.status === 'rejected' ? (
                    <>
                      <ThumbsDown className="h-4 w-4 text-red-600" />
                      <div className="text-left">
                        <span className="text-red-700 font-medium">Rejected</span>
                        <div className="text-xs text-gray-500">
                          By: {approvals.find(a => a.role === 'boss2')?.approvedBy?.name || 'Unknown'}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span className="text-yellow-700">Pending</span>
                    </>
                  )}
                </div>
              </div>
              {role === 'boss2' && !hasUserApproved('boss2') && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('approved', 'boss2')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => showApprovalConfirmation('rejected', 'boss2')}
                    disabled={approvalLoading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Status Messages */}
      {sop.status === 'active' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            <div>
              <h3 className="text-lg font-semibold text-green-800">All Approved</h3>
              <p className="text-green-700">This SOP has been approved by all management members and is now active.</p>
            </div>
          </div>
        </div>
      )}

      {sop.status === 'rejected' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <ThumbsDown className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-800">Rejected</h3>
              <p className="text-red-700">This SOP was rejected and is not active.</p>
            </div>
          </div>
        </div>
      )}

      {/* Approval Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal({ isOpen: false, action: null, role: null })}
        onConfirm={confirmApproval}
        title={confirmationModal.action === 'approved' ? 'Approve SOP' : 'Reject SOP'}
        message={`Are you sure you want to ${confirmationModal.action === 'approved' ? 'approve' : 'reject'} this Standard Operating Procedure? This action will be recorded and cannot be undone.`}
        confirmText={confirmationModal.action === 'approved' ? 'Approve' : 'Reject'}
        cancelText="Cancel"
        type={confirmationModal.action === 'approved' ? 'approve' : 'reject'}
        loading={approvalLoading}
      />
    </div>
  );
}