from neo4j import GraphDatabase
import os

class KnowledgeGraph:
    def __init__(self, uri=None, user=None, password=None):
        self.uri = uri or os.getenv("NEO4J_URI", "bolt://localhost:7687")
        self.user = user or os.getenv("NEO4J_USER", "neo4j")
        self.password = password or os.getenv("NEO4J_PASSWORD", "password")
        self.driver = None
        
        try:
            self.driver = GraphDatabase.driver(self.uri, auth=(self.user, self.password))
        except Exception as e:
            print(f"Failed to connect to Neo4j: {e}")
            self.driver = None

    def close(self):
        if self.driver:
            self.driver.close()

    def setup_schema(self):
        """Sets up the basic schema constraints."""
        if not self.driver:
            return "Neo4j driver not initialized."
            
        queries = [
            "CREATE CONSTRAINT IF NOT EXISTS FOR (r:Regulation) REQUIRE r.id IS UNIQUE",
            "CREATE CONSTRAINT IF NOT EXISTS FOR (c:Clause) REQUIRE c.id IS UNIQUE",
            "CREATE CONSTRAINT IF NOT EXISTS FOR (e:API_Endpoint) REQUIRE e.path IS UNIQUE",
            "CREATE CONSTRAINT IF NOT EXISTS FOR (d:Data_Type) REQUIRE d.name IS UNIQUE"
        ]
        
        with self.driver.session() as session:
            for q in queries:
                session.run(q)
        return "Schema setup complete."

    def add_regulation(self, reg_id, name, text):
        query = "MERGE (r:Regulation {id: $id}) SET r.name = $name, r.text = $text"
        with self.driver.session() as session:
            session.run(query, id=reg_id, name=name, text=text)

    def map_endpoint_to_regulation(self, endpoint_path, reg_id):
        query = """
        MATCH (e:API_Endpoint {path: $endpoint})
        MATCH (r:Regulation {id: $reg_id})
        MERGE (e)-[:GOVERNED_BY]->(r)
        """
        with self.driver.session() as session:
            session.run(query, endpoint=endpoint_path, reg_id=reg_id)
