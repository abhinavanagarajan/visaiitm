import os
from typing import List
import chromadb
from chromadb.utils import embedding_functions

CHROMA_DATA_PATH = "backend/data/chroma_db"

class DiscoveryAgent:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=CHROMA_DATA_PATH)
        # Use default sentence-transformers embedding
        self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="all-MiniLM-L6-v2"
        )
        self.collection = self.client.get_or_create_collection(
            name="regulations",
            embedding_function=self.embedding_fn
        )

    def ingest_document(self, file_path: str):
        """Reads a text file and stores chunks in ChromaDB."""
        with open(file_path, 'r') as f:
            text = f.read()

        # Simple chunking by paragraph or double newline
        chunks = text.split('\n\n')
        # Filter empty chunks
        chunks = [c.strip() for c in chunks if c.strip()]
        
        ids = [f"doc_{i}" for i in range(len(chunks))]
        metadatas = [{"source": file_path} for _ in chunks]

        # Add to collection
        self.collection.add(
            documents=chunks,
            ids=ids,
            metadatas=metadatas
        )
        return len(chunks)

    def query_regulations(self, query_text: str, n_results: int = 3):
        """Semantic search for regulations."""
        results = self.collection.query(
            query_texts=[query_text],
            n_results=n_results
        )
        return results

if __name__ == "__main__":
    # Test execution
    agent = DiscoveryAgent()
    count = agent.ingest_document("backend/data/sample_regulations.txt")
    print(f"Ingested {count} chunks.")
    
    # Test query
    results = agent.query_regulations("How should we store credit card numbers?")
    print("Query Results:", results['documents'][0])
