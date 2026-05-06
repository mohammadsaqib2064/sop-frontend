import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DepartmentCard from '../components/DepartmentCard.jsx';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getAllDepartments } from '../api/department.service.js';
import { getAllSOPs } from '../api/sop.service.js';

export default function Departments() {
  const navigate = useNavigate();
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
        console.error('Departments fetch error:', error);
        setError('Failed to load departments');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate department counts
  const view = useMemo(() => {
    return departments.map((d) => ({
      ...d,
      total: sops.filter((s) => s.departmentId?._id === d._id).length,
    }));
  }, [departments, sops]);

  if (loading) {
    return <LoadingSkeleton rows={5} />;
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
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-primary">Departments</h2>
        <p className="text-sm text-gray-600">Browse all departments and their SOPs.</p>
      </div>
      {view.length === 0 ? (
        <EmptyState title="No departments found" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {view.map((d) => (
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
  );
}

