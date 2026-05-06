import { useMemo } from 'react';
import * as Icons from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function DepartmentCard({ name, icon, total, status, onClick }) {
  const IconCmp = useMemo(() => Icons[icon] || Icons.Building2, [icon]);
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl shadow-card hover:shadow-cardHover transition-shadow p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg grid place-items-center bg-primary/10 text-primary">
            <IconCmp className="h-6 w-6" />
          </div>
          <div>
            <div className="font-semibold">{name}</div>
            <div className="text-xs text-gray-500">{total} SOPs</div>
          </div>
        </div>
        {status ? <StatusBadge status={status} /> : null}
      </div>
    </button>
  );
}

