from app.services.knowledge_graph import KnowledgeGraph
import sys

def init_db():
    print("Initializing Knowledge Graph Schema...")
    kg = KnowledgeGraph()
    if not kg.driver:
        print("Could not connect to Neo4j. Check your env vars.")
        return

    res = kg.setup_schema()
    print(res)
    
    # Add some sample data
    print("Adding sample regulations...")
    kg.add_regulation("GDPR", "General Data Protection Regulation", "Privacy laws for EU.")
    kg.add_regulation("PCI-DSS", "Payment Card Industry Data Security Standard", "Security for cards.")
    
    print("Mapping sample endpoint...")
    kg.map_endpoint_to_regulation("/api/v1/compliance/scan-transaction", "GDPR")
    
    kg.close()
    print("Done.")

if __name__ == "__main__":
    # Add backend path to sys.path so imports work
    import os
    sys.path.append(os.path.join(os.path.dirname(__file__), "../.."))
    
    init_db()
