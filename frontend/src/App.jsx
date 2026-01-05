import { useState } from 'react'
import RiskHeatmap from './components/RiskHeatmap'
import DashboardWidgets from './components/DashboardWidgets'
import { RiskTrendChart, CompliancePieChart } from './components/AnalyticsCharts'
import LiveMonitor from './components/LiveMonitor'

// Icon components (Simple SVG)
const Icons = {
  Dashboard: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Monitor: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Brain: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [inputText, setInputText] = useState('SECURITY ALERT: Found unmasked credit card 4532-1234-5678-9012 in logs.')
  const [brainResult, setBrainResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleRunBrain = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/v1/compliance/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, transaction: {} }),
      })
      const data = await response.json()
      setBrainResult(data)
    } catch (error) {
      console.error(error)
      alert("Failed to connect to Brain.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen  font-sans text-slate-800 bg-[#0B1C2D]">
      {/* Sidebar */}
      <aside className="w-72 bg-[#f7b500]/40 backdrop-blur-md flex flex-col fixed h-full z-10 shadow-sm">
        <div className="p-8">
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-[#f7b500]">Compliance</span>
            <span className="text-slate-800">AI</span>
          </h1>
          <p className="text-xs text-slate-400 mt-2 font-medium tracking-wide">AGENTIC ORCHESTRATION PLATFORM</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Risk Overview', icon: Icons.Dashboard },
            { id: 'brain', label: 'Orchestration Brain', icon: Icons.Brain },
            { id: 'monitor', label: 'Live Sentinel', icon: Icons.Monitor },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id
                ? 'bg-blue-50 text-black shadow-sm font-semibold'
                : 'text-white hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <span className={`mr-3 transition-colors ${activeTab === item.id ? 'text-black' : 'text-black-400 group-hover:text-slate-600'}`}>
                <item.icon />
              </span>
              {item.label}
            </button>
          ))}
        </nav>


      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-10 max-w-7xl mx-auto ">

        {/* Brain View */}
        {activeTab === 'brain' && (
          <div className="animate-fade-in space-y-8">
            <div className="flex justify-between items-end border-b border-slate-200 pb-6">
              <div>
                <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Agent Orchestration</h2>
                <p className="text-slate-500 mt-2 text-lg">Watch multiple autonomous agents collaborate to resolve compliance risks.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Raw System Log / Input</label>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full h-40 p-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-sm resize-none"
                    placeholder="Enter a log containing potential PII..."
                  />
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleRunBrain}
                      disabled={isLoading}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center"
                    >
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          Processing...
                        </>
                      ) : 'Execute Brain'}
                    </button>
                  </div>
                </div>

                {/* Agent Flow Diagram (Visual) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-700 mb-6 uppercase tracking-wider">Active Workflow</h3>
                  <div className="flex flex-col space-y-4">
                    <AgentStep name="Sentinel" desc="Scans & Redacts PII using Presidio" active={isLoading} />
                    <div className="h-6 w-0.5 bg-slate-200 mx-auto"></div>
                    <AgentStep name="Advisor" desc="Retrieves Regulatory Context (RAG)" active={isLoading} />
                    <div className="h-6 w-0.5 bg-slate-200 mx-auto"></div>
                    <AgentStep name="Planner" desc="Determines Remediation Strategy" active={isLoading} />
                    <div className="h-6 w-0.5 bg-slate-200 mx-auto"></div>
                    <AgentStep name="Coder" desc="Simulates Code Fix Generation" active={isLoading} />
                    <div className="h-6 w-0.5 bg-slate-200 mx-auto"></div>
                    <AgentStep name="Remediator" desc="Executes Fix via GitHub PR & Jira Ticket" active={isLoading} />
                  </div>
                </div>
              </div>

              {/* Output Section */}
              <div className="space-y-6">
                {brainResult ? (
                  <div className="bg-slate-900 rounded-2xl p-6 shadow-xl text-slate-300 font-mono text-sm overflow-hidden border border-slate-700 h-full">
                    <div className="flex items-center space-x-2 border-b border-slate-700 pb-4 mb-4">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="ml-2 text-xs text-slate-500">brain_output.json</span>
                    </div>
                    <pre className="overflow-auto max-h-[600px] text-green-400">
                      {JSON.stringify(brainResult, null, 2)}
                    </pre>
                    {brainResult.remediation_status?.pr_url && (
                      <div className="mt-6 pt-4 border-t border-slate-700">
                        <p className="text-slate-400 mb-2">Actions Taken:</p>
                        <div className="flex flex-col space-y-2">
                          <a
                            href={brainResult.remediation_status.pr_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center text-blue-400 hover:text-blue-300 underline"
                          >
                            GitHub: View Pull Request &rarr;
                          </a>
                          {brainResult.jira_ticket?.ticket_url && (
                            <a
                              href={brainResult.jira_ticket.ticket_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center text-blue-400 hover:text-blue-300 underline"
                            >
                              Jira: View Ticket {brainResult.jira_ticket.ticket_key} &rarr;
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                    <div className="text-center text-slate-400">
                      <Icons.Brain />
                      <p className="mt-2 text-sm">Run the brain to see agent output</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="animate-fade-in space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold text-[#F7B600]">Risk Landscape</h2>
              <button
                onClick={() => window.open('http://localhost:8000/api/v1/compliance/reports/audit', '_blank')}
                className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg cursor-pointer border-white border-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                <span>Download Audit Report</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className=" p-6 rounded-2xl shadow-sm border border-slate-100 bg-[#f7b500]">
                <h3 className="text-sm font-bold text-black-500 uppercase tracking-wider mb-4">Live Threat Map</h3>
                <RiskHeatmap />
              </div>
              <div className="space-y-6">
                <DashboardWidgets />
              </div>
            </div>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-6">24h Risk Velocity Trend</h3>
                <RiskTrendChart />
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-6">Violation Distribution</h3>
                <CompliancePieChart />
              </div>
            </div>
          </div>
        )}

        {/* Live Sentinel View */}
        {activeTab === 'monitor' && (
          <div className="animate-fade-in space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Sentinel Live Stream</h2>
              <p className="text-slate-500 mt-2 text-lg">Real-time data stream inspection by Microsoft Presidio Agents.</p>
            </div>

            <LiveMonitor />
          </div>
        )}
      </main>
    </div>
  )
}

function AgentStep({ name, desc, active }) {
  return (
    <div className={`flex items-center p-4 rounded-xl border ${active ? 'border-blue-200 bg-blue-50/50' : 'border-slate-100 bg-white'} transition-colors`}>
      <div className={`w-2 h-2 rounded-full mr-4 ${active ? 'bg-blue-500 animate-pulse' : 'bg-slate-300'}`}></div>
      <div>
        <h4 className="font-bold text-slate-800 text-sm">{name}</h4>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </div>
  )
}



export default App
