/** Role-based UI permissions */
export function canManageSOPs(role) {
  return role === 'admin';
}

/** Admin accounts must never show a delete action */
export function canDeleteUser(targetUser) {
  if (!targetUser) return false;
  return targetUser.role !== 'admin';
}

export function canApproveOrReject(role) {
  return role === 'gm' || role === 'boss1' || role === 'boss2';
}

export function canViewPendingSOPs(role) {
  return role === 'admin' || role === 'gm' || role === 'boss1' || role === 'boss2';
}

export function isWorkerRole(role) {
  return role === 'worker';
}

export function getWorkerDepartmentId(user) {
  if (!user?.department) return null;
  return user.department;
}

export function canViewSOP(sop, user) {
  const role = user?.role;
  if (!role || !sop) return false;

  // Pending SOPs: only admin/gm/boss1/boss2 can see.
  if (sop.status === 'pending') return canViewPendingSOPs(role);

  // Rejected SOPs: only admin can see.
  if (sop.status === 'rejected') return role === 'admin';

  // Employees: only their department, and only active SOPs.
  if (isWorkerRole(role)) {
    const workerDept = user.department;
    return sop.status === 'active' && sop.departmentId?.name === workerDept;
  }

  // All other roles: active SOPs visible.
  return sop.status === 'active';
}

export function roleLabel(role) {
  const labels = {
    admin: 'Admin',
    gm: 'General Manager',
    boss1: 'Boss One',
    boss2: 'Boss Two',
    worker: 'Employee',
  };
  return labels[role] || role;
}
