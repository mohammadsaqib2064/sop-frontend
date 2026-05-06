import { CheckCircle2, Clock, XCircle } from 'lucide-react';

export default function StatusBadge({ status }) {
  const map = {
    active: { color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    pending: { color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    rejected: { color: 'bg-red-100 text-red-700', icon: XCircle },
  };
  const cfg = map[status] || map.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
      <Icon className="h-3.5 w-3.5" />
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : ''}
    </span>
  );
}

