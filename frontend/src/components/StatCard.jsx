export default function StatCard({ title, value, trend, positive }) {
    return (
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-wide">{title}</p>
            <div className="flex items-end justify-between mt-2">
                <h3 className="text-3xl font-extrabold text-slate-900">{value}</h3>
                <span className={`text-sm font-bold ${positive ? 'text-green-500' : 'text-red-500'}`}>{trend}</span>
            </div>
        </div>
    )
}
