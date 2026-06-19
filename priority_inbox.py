import urllib.request
import json
import heapq
from datetime import datetime

# API Configuration
API_URL = "http://4.224.186.213/evaluation-service/notifications"
# TODO: Replace with your actual authorization token if required.
# Currently, it falls back to sample data if the token is missing or invalid.
AUTHORIZATION_TOKEN = "your_token_here" 

def fetch_notifications():
    req = urllib.request.Request(API_URL)
    req.add_header("Authorization", f"Bearer {AUTHORIZATION_TOKEN}")
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            return data.get("notifications", [])
    except Exception as e:
        print(f"Error fetching notifications from API: {e}")
        print("Falling back to the sample data from the assignment screenshots...\n")
        # Returning mock data based exactly on the provided assignment screenshots
        return [
            {"ID": "d146095a", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:51:30"},
            {"ID": "b283218f", "Type": "Placement", "Message": "CSX Corporation hiring", "Timestamp": "2026-04-22 17:51:18"},
            {"ID": "81589ada", "Type": "Event", "Message": "farewell", "Timestamp": "2026-04-22 17:51:06"},
            {"ID": "0005513a", "Type": "Result", "Message": "mid-sem", "Timestamp": "2026-04-22 17:50:54"},
            {"ID": "ea836726", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:50:42"},
            {"ID": "003cb427", "Type": "Result", "Message": "external", "Timestamp": "2026-04-22 17:50:30"},
            {"ID": "e5c4ff20", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:50:18"},
            {"ID": "1cfce5ee", "Type": "Event", "Message": "tech-fest", "Timestamp": "2026-04-22 17:50:06"},
            {"ID": "cf2885a6", "Type": "Result", "Message": "project-review", "Timestamp": "2026-04-22 17:49:54"},
            {"ID": "8a7412bd", "Type": "Placement", "Message": "Advanced Micro Devices Inc. hiring", "Timestamp": "2026-04-22 17:49:42"},
            {"ID": "dummy001", "Type": "Event", "Message": "old event", "Timestamp": "2026-04-21 10:00:00"},
            {"ID": "dummy002", "Type": "Placement", "Message": "older placement", "Timestamp": "2026-04-20 10:00:00"}
        ]

def get_priority_weight(notif_type):
    mapping = {
        "Placement": 3,
        "Result": 2,
        "Event": 1
    }
    return mapping.get(notif_type, 0)

def process_notifications(notifications, n=10):
    # We maintain a Min-Heap to store the top N notifications.
    # The heap stores tuples of (weight, timestamp, ID, notification_dict).
    # Since it's a min-heap, the smallest priority item remains at the root (index 0).
    top_n_heap = []
    
    for notif in notifications:
        weight = get_priority_weight(notif.get("Type"))
        timestamp_str = notif.get("Timestamp")
        
        # Parse timestamp string to datetime object for correct temporal comparison
        try:
            timestamp = datetime.strptime(timestamp_str, "%Y-%m-%d %H:%M:%S")
        except ValueError:
            # Skip invalid timestamps
            continue
            
        # Structure: (weight, timestamp, ID, notification_object)
        # ID is included to prevent tie-breaking comparison errors on identical timestamps
        heap_element = (weight, timestamp, notif.get("ID"), notif)
        
        if len(top_n_heap) < n:
            heapq.heappush(top_n_heap, heap_element)
        else:
            # If the current element has a higher priority than the smallest element in our top N
            if heap_element > top_n_heap[0]:
                heapq.heapreplace(top_n_heap, heap_element)
                
    # Sort the final top N in descending order for display
    # (Highest weight first, then most recent timestamp first)
    top_n_heap.sort(reverse=True)
    
    return [item[3] for item in top_n_heap]

def main():
    print("--- Notification Priority Service ---")
    print("Fetching notifications from API...")
    notifications = fetch_notifications()
    
    print(f"Total notifications fetched: {len(notifications)}")
    print("Processing Priority Inbox (Top 10)...\n")
    
    top_10 = process_notifications(notifications, n=10)
    
    print("=" * 60)
    print("TOP 10 NOTIFICATIONS".center(60))
    print("=" * 60)
    for i, notif in enumerate(top_10, 1):
        print(f"{i:2d}. [{notif['Type']:9s}] {notif['Message']}")
        print(f"    Time: {notif['Timestamp']}")
        print("-" * 60)

if __name__ == "__main__":
    main()
