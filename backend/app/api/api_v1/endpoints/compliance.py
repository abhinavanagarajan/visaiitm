from fastapi import APIRouter, HTTPException
from typing import Dict, List
from app.agents.monitoring_agent import MonitoringAgent
from app.agents.discovery_agent import DiscoveryAgent

router = APIRouter()
monitor_agent = MonitoringAgent()
discovery_agent = DiscoveryAgent() 

@router.post("/scan-transaction")
def scan_transaction(transaction: Dict):
    """
    Scans a transaction payload for PII violations using the Monitoring Agent.
    """
    try:
        result = monitor_agent.process_transaction(transaction)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/regulations/search")
def search_regulations(query: str):
    """
    Searches the regulatory knowledge base.
    """
    results = discovery_agent.query_regulations(query)
    return {"results": results}

@router.post("/orchestrate")
def orchestrate_compliance(payload: Dict):
    """
    Triggers the autonomous Agentic Brain (LangGraph).
    Flow: Sentinel -> Advisor -> Planner -> Remediator
    """
    from app.agents.brain import ComplianceBrain
    brain = ComplianceBrain()
    
    initial_state = {
        "input_text": payload.get("text", ""),
        "transaction_data": payload.get("transaction", {}),
        "pii_findings": [],
        "regulatory_context": [],
        "remediation_plan": "None",
        "final_output": {}
    }
    
    result = brain.invoke(initial_state)
    return result["final_output"]

@router.get("/stats/anomalies")
def get_anomalies():
    """Returns anomaly data and predictive insights."""
    from app.agents.watcher_agent import WatcherAgent
    watcher = WatcherAgent()
    return {
        "anomaly_status": watcher.detect_anomalies(),
        "predictions": watcher.get_predictive_insights()
    }

@router.get("/reports/audit")
def download_audit_report():
    """Generates and returns a PDF audit report."""
    from app.services.report_generator import ReportGenerator
    from fastapi.responses import StreamingResponse
    import datetime
    
    # Mock data for report
    # Fetch real logs
    from app.services.event_logger import EventLogger
    logger = EventLogger()
    real_events = logger.get_recent_events(limit=50)
    
    if not real_events:
        # Fallback if empty so PDF doesn't break
        real_events = [
            {"timestamp": datetime.datetime.now().isoformat(), "type": "INFO", "score": 0, "text": "No recent compliance violations found."}
        ]
    
    gen = ReportGenerator()
    pdf_buffer = gen.generate_audit_report(real_events)
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=audit_report.pdf"}
    )
