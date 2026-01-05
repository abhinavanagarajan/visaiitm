import random
from datetime import datetime, timedelta

class WatcherAgent:
    def __init__(self):
        self.baseline_risk = 15.0 # Arbitrary baseline score
        
    def detect_anomalies(self):
        """
        Simulates checking for anomalies in transaction patterns.
        In a real system, this would analyze the Neo4j graph or ChromaDB logs.
        """
        # Simulate a stochastic process
        current_risk_velocity = random.uniform(10.0, 40.0)
        is_anomaly = current_risk_velocity > 35.0
        
        return {
            "timestamp": datetime.now().isoformat(),
            "metric": "Risk Velocity (Violations/Hour)",
            "value": round(current_risk_velocity, 2),
            "is_anomaly": is_anomaly,
            "threshold": 35.0,
            "details": "Sudden spike in credit card data egress detection." if is_anomaly else "Normal operational parameters."
        }

    def get_predictive_insights(self):
        """
        Generates predictive behavioral insights.
        """
        insights = [
            {
                "type": "Behavioral",
                "prediction": "High likelihood of shadow IT usage in Marketing dept.",
                "confidence": 0.87,
                "impact": "Medium"
            },
            {
                "type": "Compliance",
                "prediction": "GDPR violation risk increasing due to new data ingest pattern.",
                "confidence": 0.92,
                "impact": "High"
            }
        ]
        return insights
