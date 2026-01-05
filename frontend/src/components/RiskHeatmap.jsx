import { useState, useEffect } from 'react'

export default function RiskHeatmap() {
    const [data, setData] = useState(null)

    useEffect(() => {
        // Fetch real anomaly data to influence heatmap
        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/v1/compliance/stats/anomalies')
                const json = await res.json()
                setData(json)
            } catch (e) {
                console.error("Heatmap fetch error", e)
            }
        }
        fetchData()
        const interval = setInterval(fetchData, 5000)
        return () => clearInterval(interval)
    }, [])

    // Simulate mapping single anomaly stream to regions for visual demo
    // In a real app, the API would return per-region data
    const getRegions = () => {
        if (!data) return []

        const baseScore = data.anomaly_status.is_anomaly ? 85 : 15

        return [
            { name: 'North America', risk: 'low', score: Math.min(100, Math.floor(baseScore * 0.5 + Math.random() * 10)) },
            { name: 'Europe', risk: 'medium', score: Math.min(100, Math.floor(baseScore * 1.2 + Math.random() * 10)) },
            { name: 'Asia Pacific', risk: 'high', score: Math.min(100, Math.floor(baseScore * 1.5 + Math.random() * 10)) },
            { name: 'LATAM', risk: 'low', score: Math.min(100, Math.floor(baseScore * 0.8 + Math.random() * 10)) },
        ]
    }

    const regions = getRegions()

    const getColor = (score) => {
        if (score > 75) return 'bg-red-500 text-white shadow-red-200 shadow-xl';
        if (score > 40) return 'bg-yellow-500 text-white shadow-yellow-200 shadow-md';
        return 'bg-emerald-500 text-white shadow-emerald-200 shadow-sm';
    }

    const getLabel = (score) => {
        if (score > 75) return 'HIGH RISK';
        if (score > 40) return 'MEDIUM RISK';
        return 'LOW RISK';
    }

    if (!data) return <div className="h-48 bg-slate-100 rounded-xl animate-pulse"></div>

    return (
        <div className="mt-2 h-full ">
            <div className="grid grid-cols-2 gap-4 h-full py-8">
                {regions.map((region) => (
                    <div key={region.name} className={`p-4 rounded-xl ${getColor(region.score)} transition-all duration-500 hover:scale-[1.02] cursor-default flex flex-col justify-between border-black border-1`}>
                        <div className="flex justify-between items-start">
                            <span className="font-bold text-sm opacity-90">{region.name}</span>
                            <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
                        </div>
                        <div>
                            <span className="text-3xl font-extrabold tracking-tighter">{region.score}</span>
                            <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mt-1">{getLabel(region.score)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
