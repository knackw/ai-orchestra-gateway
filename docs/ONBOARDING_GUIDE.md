# Customer Onboarding Guide

> AI Legal Ops Gateway - Getting Started

## Welcome Email Template

```
Betreff: Willkommen bei AI Legal Ops! 🚀

Hallo [Name],

Herzlich willkommen bei AI Legal Ops! Ihr Account ist jetzt aktiv.

### Ihre nächsten Schritte:

1. **Dashboard öffnen:** https://app.ai-legal-ops.de/dashboard
2. **API-Key erstellen:** Dashboard → API Keys → Neuen Key erstellen
3. **Erste Anfrage senden:** Siehe Quickstart unten

### Quickstart (Python)

```python
import httpx

response = httpx.post(
    "https://api.ai-legal-ops.de/api/v1/generate",
    headers={"X-License-Key": "IHR_API_KEY"},
    json={"prompt": "Hallo, AI!", "max_tokens": 100}
)
print(response.json()["content"])
```

### Hilfe & Support

- 📚 Dokumentation: https://ai-legal-ops.de/docs
- 💬 Support: support@ai-legal-ops.de
- ❓ FAQ: https://ai-legal-ops.de/help

Viel Erfolg mit AI Legal Ops!

Ihr AI Legal Ops Team
```

---

## Onboarding Flow

### Step 1: Account Verification (Automatic)
- Email verification sent after signup
- Account activated on confirmation

### Step 2: First Login
- Redirect to Dashboard
- Welcome modal with quick tour
- Highlight "Create API Key" button

### Step 3: API Key Creation
- Guide user to create first key
- Show key only once with copy button
- Explain key security

### Step 4: First API Call
- Provide code snippet for user's language
- Test endpoint in Playground
- Verify credits are deducted

### Step 5: Integration Support
- Offer 30-min onboarding call (Enterprise)
- Link to Documentation
- Show FAQ and common issues

---

## Support Escalation

| Issue Type | Response Time | Channel |
|------------|---------------|---------|
| General Questions | <24h | Email |
| Technical Issues | <4h | Email + Ticket |
| Billing Issues | <2h | Email |
| Critical Outage | <30min | Phone (Enterprise) |

**Support Email:** support@ai-legal-ops.de  
**Enterprise Hotline:** Bei Vertragsabschluss mitgeteilt

---

## Common First-Week Issues

| Issue | Solution |
|-------|----------|
| "API Key not working" | Check X-License-Key header format |
| "402 Insufficient Credits" | Top up via Dashboard → Billing |
| "429 Rate Limited" | Wait 60 seconds, check rate limits |
| "Connection timeout" | Check firewall, use EU region |

---

## Enterprise Onboarding

For Enterprise customers:
1. Dedicated onboarding call scheduled
2. Custom integration support
3. Dedicated Slack/Teams channel
4. SLA agreement signed
5. AVV (DPA) completed
