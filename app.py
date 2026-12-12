import os
import random
from typing import List, Optional

from flask import Flask, jsonify, request
from pymongo import MongoClient
import requests

app = Flask(__name__)

VERIFY_TOKEN = os.environ.get("VERIFY_TOKEN", "")
PAGE_ACCESS_TOKEN = os.environ.get("PAGE_ACCESS_TOKEN", "")
MONGO_URI = os.environ.get("MONGO_URI", "")
GRAPH_API_URL = "https://graph.facebook.com/v19.0/me/messages"
MAX_MESSAGE_LENGTH = 1900

_client: Optional[MongoClient] = None


def get_collection():
    """Return the MongoDB collection lazily."""
    global _client
    if not MONGO_URI:
        return None
    if _client is None:
        _client = MongoClient(MONGO_URI)
    return _client["pj_db"]["pj"]


def split_text(text: str, limit: int = MAX_MESSAGE_LENGTH) -> List[str]:
    """Split long text into Messenger-safe chunks."""
    if len(text) <= limit:
        return [text]
    chunks: List[str] = []
    remaining = text.strip()
    while remaining:
        if len(remaining) <= limit:
            chunks.append(remaining)
            break
        cut = remaining.rfind(" ", 0, limit)
        if cut <= 0:
            cut = limit
        chunks.append(remaining[:cut].strip())
        remaining = remaining[cut:].strip()
    return chunks


def get_random_fragment() -> str:
    """Fetch a random fragment from MongoDB."""
    collection = get_collection()
    if collection is None:
        return "Base de donnees non configuree."
    count = collection.count_documents({})
    if count == 0:
        return "Aucun fragment disponible."
    index = random.randint(0, count - 1)
    doc = next(collection.find().limit(1).skip(index), None)
    if not doc:
        return "Fragment introuvable."
    paragraphes = doc.get("paragraphes") or []
    text = " ".join(p.strip() for p in paragraphes if isinstance(p, str) and p.strip())
    return text or "Fragment introuvable."


def send_message(recipient_id: str, text: str) -> None:
    """Send a text message (chunked if needed) via the Messenger Send API."""
    if not PAGE_ACCESS_TOKEN:
        return
    for chunk in split_text(text):
        payload = {
            "recipient": {"id": recipient_id},
            "message": {"text": chunk},
        }
        response = requests.post(
            GRAPH_API_URL,
            params={"access_token": PAGE_ACCESS_TOKEN},
            json=payload,
            timeout=10,
        )
        response.raise_for_status()


@app.get("/")
def healthcheck():
    """Simple healthcheck endpoint."""
    return jsonify({"status": "ok", "service": "pj-messenger-bot"}), 200


@app.get("/webhook")
def verify_webhook():
    """Verify the Facebook Messenger webhook subscription."""
    token = request.args.get("hub.verify_token")
    challenge = request.args.get("hub.challenge", "")
    if VERIFY_TOKEN and token == VERIFY_TOKEN:
        return challenge, 200
    return "Erreur Token", 403


@app.post("/webhook")
def handle_webhook():
    """Handle incoming Messenger webhook events."""
    data = request.get_json(silent=True) or {}
    if data.get("object") == "page":
        for entry in data.get("entry", []):
            for event in entry.get("messaging", []):
                if "message" in event and "sender" in event:
                    sender_id = event["sender"].get("id")
                    if sender_id:
                        try:
                            fragment = get_random_fragment()
                            send_message(sender_id, fragment)
                        except Exception as exc:
                            print(f"Erreur lors de l'envoi : {exc}")
    return "EVENT_RECEIVED", 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port)
