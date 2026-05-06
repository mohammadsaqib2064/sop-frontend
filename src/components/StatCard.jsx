export default function StatCard({ title, value, icon: Icon, accent = '#3b82f6' }) {
  return (
    <div className="bg-white rounded-xl shadow-card hover:shadow-cardHover transition-shadow p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">{title}</div>
          <div className="text-2xl font-semibold mt-1">{value}</div>
        </div>
        {Icon ? (
          <div
            className="h-12 w-12 rounded-lg grid place-items-center text-white"
            style={{ backgroundColor: accent }}
          >
            <Icon className="h-6 w-6" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

