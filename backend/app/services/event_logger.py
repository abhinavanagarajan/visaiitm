from datetime import datetime
import json
import os

LOG_FILE_PATH = "backend/data/audit_log.json"

class EventLogger:
    def __init__(self):
        # Ensure log file exists and is a valid JSON array
        if not os.path.exists(LOG_FILE_PATH):
            os.makedirs(os.path.dirname(LOG_FILE_PATH), exist_ok=True)
            with open(LOG_FILE_PATH, 'w') as f:
                json.dump([], f)
        
    def log_event(self, event_type, score, text):
        new_event = {
            "timestamp": datetime.now().isoformat(),
            "type": event_type,
            "score": score,
            "text": text
        }
        
        # Simple JSON file append (Atomic-ish)
        try:
            with open(LOG_FILE_PATH, 'r+') as f:
                try:
                    data = json.load(f)
                except json.JSONDecodeError:
                    data = []
                data.append(new_event)
                f.seek(0)
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"Logging failed: {e}")
            
    def get_recent_events(self, limit=10):
        try:
             with open(LOG_FILE_PATH, 'r') as f:
                data = json.load(f)
                return sorted(data, key=lambda x: x['timestamp'], reverse=True)[:limit]
        except:
            return []
