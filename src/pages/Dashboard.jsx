import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, FileText, Clock, XCircle } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import DepartmentCard from '../components/DepartmentCard.jsx';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { canViewPendingSOPs, getWorkerDepartmentId, isWorkerRole } from '../utils/permissions.js';
import { getAllDepartments } from '../api/department.service.js';
import { getAllSOPs } from '../api/sop.service.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;
  const canViewPending = canViewPendingSOPs(role);
  const workerDeptId = isWorkerRole(role) ? getWorkerDepartmentId(user) : null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [sops, setSOPs] = useState([]);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch departments and SOPs in parallel
        const [departmentsRes, sopsRes] = await Promise.all([
          getAllDepartments(),
          getAllSOPs()
        ]);

        if (departmentsRes.success) {
          setDepartments(departmentsRes.data);
        }

        if (sopsRes.success) {
          setSOPs(sopsRes.data);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate stats from real data
  const { totals, byDepartment, workerNoDepartment } = useMemo(() => {
    const totalDepartments = departments.length;
    
    // Check if employee has no department assigned
    if (role === 'worker' && !user?.department) {
      return {
        totals: { totalDepartments: 0, activeSOPs: 0, pendingApprovals: 0, rejectedSOPs: 0 },
        byDepartment: [],
        workerNoDepartment: true
      };
    }
    
    // Filter SOPs based on user role
    let visibleSOPs = sops;
    if (!['admin', 'gm', 'boss1', 'boss2'].includes(role)) {
      // Employees can only see active SOPs from their department
      const userDept = departments.find(d => d.name === user?.department);
      visibleSOPs = sops.filter(sop => 
        sop.status === 'active' && 
        sop.departmentId?._id === userDept?._id
      );
    }

    const activeSOPs = visibleSOPs.filter(sop => sop.status === 'active').length;
    const pendingSOPsCount = visibleSOPs.filter(sop => sop.status === 'pending').length;
    const rejectedSOPsCount = visibleSOPs.filter(sop => sop.status === 'rejected').length;
    const pendingApprovals = canViewPending ? pendingSOPsCount : 0;

    // Calculate department counts
    const counts = departments.map(dept => {
      const deptSOPs = canViewPending
        ? sops.filter(sop => sop.departmentId?._id === dept._id)
        : sops.filter(sop => sop.departmentId?._id === dept._id && sop.status === 'active');
      
      return {
        ...dept,
        total: deptSOPs.length
      };
    });

    return {
      totals: { 
        totalDepartments, 
        activeSOPs, 
        pendingApprovals,
        rejectedSOPs: role === 'admin' ? rejectedSOPsCount : 0
      },
      byDepartment: counts,
      workerNoDepartment: false
    };
  }, [departments, sops, role, user?.department, canViewPending]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);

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

  if (workerNoDepartment) {
    return (
      <div className="text-center py-12">
        <EmptyState 
          title="No department assigned" 
          description="Your account is not linked to a department yet. Contact an administrator." 
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-primary">
          SOP Management
        </h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard title="Total Departments" value={totals.totalDepartments} icon={Building2} accent="#1e3a5f" />
        <StatCard title="Active SOPs" value={totals.activeSOPs} icon={FileText} accent="#3b82f6" />
        <StatCard title="Pending Approvals" value={totals.pendingApprovals} icon={Clock} accent="#f59e0b" />
        {role === 'admin' && totals.rejectedSOPs > 0 && (
          <StatCard title="Rejected SOPs" value={totals.rejectedSOPs} icon={XCircle} accent="#dc2626" />
        )}
      </div>

      {/* Departments Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Departments Overview</h3>
        </div>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : byDepartment.length === 0 ? (
          <EmptyState title="No departments" description="Departments will appear here." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {byDepartment.map((d) => (
              <DepartmentCard
                key={d._id}
                name={d.name}
                icon={d.icon}
                total={d.total}
                onClick={() => navigate(`/sops?department=${encodeURIComponent(d._id)}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

