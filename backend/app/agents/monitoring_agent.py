import json
from typing import Dict, List, Any

# Presidio Imports
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine

class MonitoringAgent:
    def __init__(self):
        # Initialize Presidio Engines
        self.analyzer = AnalyzerEngine()
        self.anonymizer = AnonymizerEngine()

    def scan_text(self, text: str) -> List[Dict[str, Any]]:
        """Scans text for PII violations using Presidio."""
        results = self.analyzer.analyze(text=text, language='en')
        
        findings = []
        for res in results:
            findings.append({
                "type": res.entity_type,
                "value": text[res.start:res.end],
                "start": res.start,
                "end": res.end,
                "score": res.score
            })
        return findings

    def anonymize_text(self, text: str) -> str:
        """Redacts PII from text."""
        results = self.analyzer.analyze(text=text, language='en')
        anonymized_result = self.anonymizer.anonymize(
            text=text,
            analyzer_results=results
        )
        return anonymized_result.text

    def process_transaction(self, transaction: Dict) -> Dict:
        """Analyzes a transaction object for compliance risks."""
        risk_score = 0
        alerts = []
        sanitized_transaction = transaction.copy()
        
        # Scan fields
        all_raw_findings = []
        for key, value in transaction.items():
            if isinstance(value, str):
                findings = self.scan_text(value)
                if findings:
                    risk_score += len(findings) * 15 # Higher weight for ML findings
                    all_raw_findings.extend(findings)
                    
                    # Create alerts
                    unique_types = set(f['type'] for f in findings)
                    alerts.append(f"PII found in '{key}': {', '.join(unique_types)}")
                    
                    # Anonymize in the returned object
                    sanitized_transaction[key] = self.anonymize_text(value)
        
        # Log the incident if risk > 0
        if risk_score > 0:
            from app.services.event_logger import EventLogger
            logger = EventLogger()
            # Summarize what was found
            found_types = list(set([f['type'] for f in all_raw_findings]))
            logger.log_event("PII_VIOLATION", risk_score, f"Detected {', '.join(found_types)} in transaction {transaction.get('id', 'unknown')}")

        return {
            "transaction_id": transaction.get("id"),
            "risk_score": risk_score,
            "is_compliant": risk_score == 0,
            "alerts": alerts,
            "findings": all_raw_findings,
            "sanitized_data": sanitized_transaction
        }

if __name__ == "__main__":
    # Test execution
    monitor = MonitoringAgent()
    sample_txn = {
        "id": "TXN_12345",
        "user_note": "Please charge my card 4532 1234 5678 9012. My email is john@example.com",
    }
    result = monitor.process_transaction(sample_txn)
    print(json.dumps(result, indent=2))
