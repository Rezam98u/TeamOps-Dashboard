export default function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-4 shadow-sm bg-white">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  )
}


