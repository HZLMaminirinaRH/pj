from unittest.mock import patch

import app as pj_app


def test_healthcheck():
    client = pj_app.app.test_client()
    res = client.get("/")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"


def test_verify_webhook_valid_and_invalid(monkeypatch):
    monkeypatch.setattr(pj_app, "VERIFY_TOKEN", "secret-token")
    client = pj_app.app.test_client()

    ok = client.get("/webhook?hub.verify_token=secret-token&hub.challenge=12345")
    assert ok.status_code == 200
    assert ok.data == b"12345"

    bad = client.get("/webhook?hub.verify_token=wrong&hub.challenge=12345")
    assert bad.status_code == 403


def test_split_text_long_message():
    long_text = " ".join(["mot"] * 600)
    chunks = pj_app.split_text(long_text, limit=100)
    assert len(chunks) > 1
    assert all(len(c) <= 100 for c in chunks)


def test_handle_webhook_sends_fragment():
    client = pj_app.app.test_client()
    payload = {
        "object": "page",
        "entry": [{"messaging": [{"sender": {"id": "42"}, "message": {"text": "Bonjour"}}]}],
    }
    with patch.object(pj_app, "get_random_fragment", return_value="Extrait test"), patch.object(
        pj_app, "send_message"
    ) as mock_send:
        res = client.post("/webhook", json=payload)
        assert res.status_code == 200
        mock_send.assert_called_once_with("42", "Extrait test")
