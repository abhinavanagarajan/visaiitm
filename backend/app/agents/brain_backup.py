from typing import TypedDict, Annotated, List, Union
from langgraph.graph import StateGraph, END
import operator
import time

# Internal agents
from app.agents.monitoring_agent import MonitoringAgent
from app.agents.discovery_agent import DiscoveryAgent
from app.agents.remediation_agent import RemediationAgent
from app.services.knowledge_graph import KnowledgeGraph

class AgentState(TypedDict):
    input_text: str
    transaction_data: dict
    pii_findings: List[dict]
    regulatory_context: List[str]
    remediation_plan: str
    generated_code: str
    final_output: dict

class ComplianceBrain:
    def __init__(self):
        self.monitor = MonitoringAgent()
        self.discovery = DiscoveryAgent()
        self.remediator = RemediationAgent()
        # self.kg = KnowledgeGraph() # Start disconnected to avoid errors if no DB
        
        # Build Graph
        builder = StateGraph(AgentState)
        
        builder.add_node("planner", self.run_planner)
        builder.add_node("coder", self.run_coder)
        builder.add_node("remediator", self.run_remediator)
        
        builder.set_entry_point("sentinel")
        
        builder.add_edge("sentinel", "advisor")
        builder.add_edge("advisor", "planner")
        builder.add_conditional_edges(
            "planner",
            self.check_remediation_needed,
            {
                "remediate": "coder",
                "end": END
            }
        )
        builder.add_edge("coder", "remediator")
        builder.add_edge("remediator", END)
        
        self.graph = builder.compile()

    def run_sentinel(self, state: AgentState):
        """Sentinel checks for data risks."""
        print("--- SENTINEL ---")
        txn = state.get("transaction_data", {})
        # If we have input text, treat it as a note field
        if state.get("input_text") and not txn:
            txn = {"user_note": state["input_text"]}
            
        result = self.monitor.process_transaction(txn)
        return {"pii_findings": result.get("alerts", []), "final_output": result}

    def run_advisor(self, state: AgentState):
        """Advisor checks regulations."""
        print("--- ADVISOR ---")
        findings = state.get("pii_findings", [])
        context = []
        
        # Query RAG for each finding type
        for finding in findings:
            query = f"compliance requirements for {finding['type']}"
            rag_results = self.discovery.query_regulations(query, n_results=1)
            if rag_results and rag_results['documents']:
                context.append(rag_results['documents'][0][0])
                
        if not context and findings:
             # Fallback if RAG fails or is empty
            context.append("General Data Protection Regulation (GDPR) Art 5")

        return {"regulatory_context": context}

    def run_planner(self, state: AgentState):
        """Decides next steps."""
        print("--- PLANNER ---")
        findings = state.get("pii_findings", [])
        if findings:
            return {"remediation_plan": "Create PR to mask data"}
        return {"remediation_plan": "None"}

    def check_remediation_needed(self, state: AgentState):
        if state.get("remediation_plan") and state.get("remediation_plan") != "None":
            return "remediate"
        return "end"

    def run_coder(self, state: AgentState):
        """Generates the code fix."""
        print("--- CODER ---")
        # Simulator for LLM Code Generation
        plan = state["remediation_plan"]
        
        # In a real app, this would be: 
        # code = llm.invoke(f"Write code to fix: {plan}")
        
        code = f"""
# Compliance Fix
# Auto-generated based on plan: {plan}
def secure_function(data):
    # Masking logic applied
    return mask(data)
"""
        return {"generated_code": code}

    def run_remediator(self, state: AgentState):
        """Executes fix."""
        print("--- REMEDIATOR ---")
        
        code = state.get("generated_code", "# No code generated")
        
        res = self.remediator.create_fix_pr(
            repo_name="mock-repo",
            file_path="src/sensitive_logic.py",
            new_content=code,
            description="Auto-remediation for PII"
        )
        return {"final_output": {**state.get("final_output", {}), "remediation_status": res}}

    def invoke(self, input_data: dict):
        return self.graph.invoke(input_data)
