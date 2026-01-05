import { useState, useRef, useEffect } from 'react'

export default function LiveMonitor() {
    const [events, setEvents] = useState([])
    const [text, setText] = useState('')
    const [isScanning, setIsScanning] = useState(false)
    const logsEndRef = useRef(null)

    const scanText = async () => {
        if (!text) return
        setIsScanning(true)

        // Add user event immediately
        const userEvent = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            type: 'INGRESS',
            message: `Received payload: "${text}"`,
            status: 'pending'
        }
        setEvents(prev => [...prev, userEvent])

        try {
            const response = await fetch('http://localhost:8000/api/v1/compliance/scan-transaction', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: `TXN_${Date.now()}`, message: text }),
            })
            const data = await response.json()

            // Add system response event
            const systemEvent = {
                id: Date.now() + 1,
                timestamp: new Date().toISOString(),
                type: data.is_compliant ? 'CLEAN' : 'ALERT',
                message: data.is_compliant
                    ? `✓ Clean. Forwarding secure payload.`
                    : `⚠ VIOLATION DETECTED: ${data.alerts.join(', ')}`,
                details: data,
                status: 'complete'
            }
            setEvents(prev => [...prev, systemEvent])

        } catch (e) {
            console.error(e)
        } finally {
            setIsScanning(false)
            setText('')
        }
    }

    // Auto-scroll to bottom of logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [events])

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
            {/* Interaction Panel */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Manual Injection</h3>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="flex-1 w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none mb-4 resize-none font-mono text-sm"
                    placeholder="Paste transaction data here (e.g. JSON or log lines)..."
                />
                <button
                    onClick={scanText}
                    disabled={isScanning || !text}
                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                    {isScanning ? 'Scanning Stream...' : 'Inject & Scan'}
                </button>
            </div>

            {/* Live Log Stream */}
            <div className="lg:col-span-2 bg-slate-950 rounded-2xl p-6 shadow-2xl flex flex-col overflow-hidden border border-slate-800">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <h3 className="text-sm font-mono text-slate-400">SENTINEL_STREAM_V1</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-500">Connected: localhost:8000</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 font-mono text-sm custom-scrollbar pr-2">
                    {events.length === 0 && (
                        <div className="text-slate-600 text-center mt-20 italic">No stream activity detected...</div>
                    )}

                    {events.map(event => (
                        <div key={event.id} className="animate-fade-in">
                            <div className="flex items-center space-x-3 mb-1">
                                <span className="text-slate-500 text-xs">[{new Date(event.timestamp).toLocaleTimeString()}]</span>
                                <Badge type={event.type} />
                            </div>
                            <div className="ml-[88px] text-slate-300 break-words">
                                {event.message}
                                {event.details?.findings && event.details.findings.length > 0 && (
                                    <div className="mt-2 bg-slate-900 p-3 rounded border border-slate-800">
                                        <p className="text-xs text-slate-500 mb-1">Detected Entities (Confidential):</p>
                                        <div className="flex flex-wrap gap-2">
                                            {event.details.findings.map((f, i) => (
                                                <span key={i} className="px-2 py-0.5 bg-red-900/30 text-red-400 border border-red-900/50 rounded text-xs">
                                                    {f.type} ({f.score.toFixed(2)})
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {event.details?.sanitized_data && !event.details.is_compliant && (
                                    <div className="mt-2 text-green-400 text-xs">
                                        ➜ Redacted Output:
                                        <span className="opacity-75"> {Object.values(event.details.sanitized_data).join(' ')}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={logsEndRef} />
                </div>
            </div>
        </div>
    )
}

function Badge({ type }) {
    const styles = {
        'INGRESS': 'bg-blue-900/30 text-blue-400 border-blue-800',
        'CLEAN': 'bg-green-900/30 text-green-400 border-green-800',
        'ALERT': 'bg-red-900/30 text-red-400 border-red-800 font-bold',
    }
    return (
        <span className={`px-2 py-0.5 rounded text-[10px] uppercase border ${styles[type] || 'bg-slate-800 text-slate-400'}`}>
            {type}
        </span>
    )
}
