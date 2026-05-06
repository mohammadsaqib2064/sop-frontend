import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { canManageSOPs } from '../utils/permissions.js';
import { getAllDepartments } from '../api/department.service.js';
import { getSOPById, updateSOP } from '../api/sop.service.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';

export default function EditSOP() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [sop, setSOP] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    departmentId: '',
    description: '',
    steps: ['']
  });

  // Check if user can manage SOPs
  if (!canManageSOPs(user?.role)) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Access Denied</div>
        <p className="text-gray-600 mb-4">Only administrators can edit SOPs.</p>
      </div>
    );
  }

  // Fetch SOP and departments
  useEffect(() => {
    const fetchData = async () => {
      try {
        setFetchLoading(true);
        setError('');
        
        const [sopRes, deptRes] = await Promise.all([
          getSOPById(id),
          getAllDepartments()
        ]);
        
        if (sopRes.success) {
          const sopData = sopRes.data;
          setSOP(sopData);
          setFormData({
            title: sopData.title || '',
            departmentId: sopData.departmentId?._id || '',
            description: sopData.description || '',
            steps: sopData.steps && sopData.steps.length > 0 ? sopData.steps : ['']
          });
        }
        
        if (deptRes.success) {
          setDepartments(deptRes.data);
        }
      } catch (error) {
        console.error('EditSOP fetch error:', error);
        setError('Failed to load SOP data');
      } finally {
        setFetchLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStepChange = (index, value) => {
    const newSteps = [...formData.steps];
    newSteps[index] = value;
    setFormData(prev => ({
      ...prev,
      steps: newSteps
    }));
  };

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, '']
    }));
  };

  const removeStep = (index) => {
    if (formData.steps.length > 1) {
      const newSteps = formData.steps.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        steps: newSteps
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!formData.departmentId) {
      setError('Department is required');
      return;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }
    
    const validSteps = formData.steps.filter(step => step.trim());
    if (validSteps.length === 0) {
      setError('At least one step is required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const sopData = {
        title: formData.title.trim(),
        departmentId: formData.departmentId,
        description: formData.description.trim(),
        steps: validSteps
      };

      const response = await updateSOP(id, sopData);
      
      if (response.success) {
        showToast('SOP updated successfully', 'success');
        navigate(`/sops/${id}`);
      }
    } catch (error) {
      console.error('Update SOP error:', error);
      setError(error.message || 'Failed to update SOP');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <LoadingSkeleton rows={8} />;
  }

  if (error && !sop) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-primary">Edit SOP</h1>
          <p className="text-sm text-gray-600">Edit Standard Operating Procedure</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-card p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              placeholder="Enter SOP title"
              required
            />
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Department *
            </label>
            <select
              name="departmentId"
              value={formData.departmentId}
              onChange={handleInputChange}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              required
            >
              <option value="">Select a department</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              placeholder="Enter SOP description"
              required
            />
          </div>

          {/* Steps */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Procedure Steps *
              </label>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 text-sm font-medium transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Step
              </button>
            </div>
            
            <div className="space-y-3">
              {formData.steps.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <textarea
                    value={step}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    rows={3}
                    placeholder={`Step ${index + 1}`}
                    className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                  />
                  {formData.steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStep(index)}
                      className="flex-shrink-0 p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(`/sops/${id}`)}
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-[#162d4a] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? 'Updating...' : 'Update SOP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
