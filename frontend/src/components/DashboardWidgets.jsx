import { useState, useEffect } from 'react'
import StatCard from './StatCard'

export default function DashboardWidgets() {
    const [data, setData] = useState(null)

    // Auto-fetch on mount
    useState(() => {
        fetch('http://localhost:8000/api/v1/compliance/stats/anomalies')
            .then(res => res.json())
            .then(setData)
            .catch(console.error)
    }, [])

    if (!data) return <div className="animate-pulse h-64 bg-slate-100 rounded-2xl"></div>

    return (
        <div className="space-y-6">
            {/* Anomaly Widget */}
            <div className={`p-6 rounded-2xl border ${data.anomaly_status.is_anomaly ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                <div className="flex items-center justify-between mb-2">
                    <h4 className={`font-bold ${data.anomaly_status.is_anomaly ? 'text-red-800' : 'text-green-800'}`}>
                        {data.anomaly_status.is_anomaly ? '⚠ Anomaly Detected' : '✔ Normal Operation'}
                    </h4>
                    <span className="text-xs font-mono opacity-70">{new Date(data.anomaly_status.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm opacity-80 mb-2">{data.anomaly_status.details}</p>
                <div className="flex justify-between items-center text-sm font-medium opacity-75">
                    <span>Metric: {data.anomaly_status.metric}</span>
                    <span>{data.anomaly_status.value} / {data.anomaly_status.threshold}</span>
                </div>
            </div>

            {/* Predictions Widget */}
            <div className="bg-[#f7b500] p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    Predictive Insights
                </h3>
                <div className="space-y-4">
                    {data.predictions.map((pred, i) => (
                        <div key={i} className="flex items-start">
                            <div className={`mt-1 font-bold text-xs px-2 py-0.5 rounded ${pred.impact === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                                {(pred.confidence * 100).toFixed(0)}%
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-black-800 font-medium">{pred.prediction}</p>
                                <p className="text-xs text-black-400 mt-1">{pred.type} Risk • Impact: {pred.impact}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <StatCard title="Compliance Score" value="98%" trend="+2.4%" positive />
                <StatCard title="Remediated" value="23" trend="+5" positive />
            </div>
        </div>
    )
}
