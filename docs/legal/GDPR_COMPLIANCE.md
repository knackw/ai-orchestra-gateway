# GDPR Compliance Documentation

## Overview

AI Legal Ops implements comprehensive GDPR (General Data Protection Regulation) compliance measures for all AI processing operations. This document covers:

1. EU Data Residency (GDPR-001)
2. Data Processing Agreements (GDPR-002)
3. Model Selection Logic (GDPR-003)

---

## 1. EU Data Residency (GDPR-001)

### Configuration

All EU tenant data is processed exclusively within EU data centers:

| Provider | Region | Endpoint | GDPR Status |
|----------|--------|----------|-------------|
| **Vertex AI Claude** | Frankfurt (eu-central-1) | `europe-west3-aiplatform.googleapis.com` | ✅ EU Compliant |
| **Vertex AI Gemini** | Frankfurt (eu-central-1) | `europe-west3-aiplatform.googleapis.com` | ✅ EU Compliant |
| **Scaleway** | Paris (fr-par) | `api.scaleway.ai` | ✅ EU Compliant |
| **Anthropic Direct** | US | `api.anthropic.com` | ⚠️ Non-EU |

### Implementation

The system automatically routes requests to EU-compliant providers based on tenant configuration:

```python
# app/services/ai_gateway.py
def get_provider_for_tenant(tenant_id: str) -> AIProvider:
    tenant = get_tenant(tenant_id)
    
    if tenant.require_eu_residency:
        # Route to EU providers only
        return get_eu_compliant_provider(tenant)
    
    return get_default_provider(tenant)
```

### Database Configuration

LLM configurations include EU compliance flags:

```sql
-- migrations/012_llm_configuration.sql
CREATE TABLE llm_configurations (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    provider TEXT NOT NULL,
    model_id TEXT NOT NULL,
    is_eu_compliant BOOLEAN DEFAULT false,
    -- ...
);

-- Helper function to get EU-compliant configs
CREATE FUNCTION get_eu_compliant_llm_configs(p_tenant_id UUID)
RETURNS TABLE(...) AS $$
    SELECT * FROM llm_configurations
    WHERE is_eu_compliant = true
    AND (tenant_id = p_tenant_id OR tenant_id IS NULL);
$$ LANGUAGE sql;
```

---

## 2. Data Processing Agreements (GDPR-002)

### AVV (Auftragsverarbeitungsvertrag)

All tenants must accept the AVV before using AI services. The AVV is available at:
- **Route:** `/avv` (German) 
- **File:** `frontend/src/app/(public)/avv/page.tsx`

### Key AVV Provisions

1. **Art. 28 DSGVO Compliance**
   - Processor obligations
   - Sub-processor list
   - Technical and organizational measures (TOMs)

2. **Data Categories Processed**
   - User prompts (sanitized via Privacy Shield)
   - API responses
   - Usage metadata

3. **Sub-Processors**

| Sub-Processor | Purpose | Location |
|---------------|---------|----------|
| Supabase (AWS Frankfurt) | Database & Auth | EU (Frankfurt) |
| Google Cloud (Vertex AI) | AI Processing | EU (Frankfurt) |
| Scaleway | AI Processing | EU (Paris) |
| Stripe | Billing | EU (Dublin) |

### Tenant Acceptance

```typescript
// Stored in tenant profile
interface TenantCompliance {
  avv_accepted_at: Date;
  avv_version: string;
  gdpr_consent_given: boolean;
  data_processing_consent: boolean;
}
```

---

## 3. Model Selection Logic (GDPR-003)

### Priority Order for EU Tenants

1. **Vertex AI Frankfurt** (Claude/Gemini) - Preferred for EU
2. **Scaleway Paris** - Secondary EU option
3. **Anthropic Direct** - Only if explicitly allowed by tenant

### Configuration Schema

```sql
-- Model routing priority
ALTER TABLE llm_configurations ADD COLUMN priority INTEGER DEFAULT 0;

-- EU tenants get EU-first routing
SELECT model_id, provider 
FROM llm_configurations 
WHERE tenant_id = $1 
  AND is_eu_compliant = true 
ORDER BY priority DESC;
```

### Implementation

```python
class ModelSelector:
    def select_model(self, tenant: Tenant, request: AIRequest) -> ModelConfig:
        configs = self.get_available_configs(tenant.id)
        
        if tenant.require_eu_residency:
            configs = [c for c in configs if c.is_eu_compliant]
        
        # Sort by priority
        configs.sort(key=lambda c: c.priority, reverse=True)
        
        # Return best available model
        return configs[0] if configs else raise NoModelAvailable()
```

---

## Verification

### Automated Tests

The following tests verify GDPR compliance:

```bash
# Run GDPR-specific tests
pytest app/tests/test_gdpr.py -v
pytest app/tests/test_gdpr_endpoints.py -v
```

### Test Coverage

| Test File | Coverage | Description |
|-----------|----------|-------------|
| `test_gdpr.py` | 22k bytes | EU routing, data residency |
| `test_gdpr_endpoints.py` | 16k bytes | Data export, deletion rights |
| `test_privacy.py` | 22k bytes | PII Shield, sanitization |

---

## Compliance Checklist

- [x] EU data centers configured (Frankfurt, Paris)
- [x] AVV page published
- [x] Privacy policy published (`/datenschutz`)
- [x] Cookie consent implemented
- [x] PII Shield active for all requests
- [x] Data export endpoints (`/api/v1/gdpr/export`)
- [x] Data deletion endpoints (`/api/v1/gdpr/delete`)
- [x] Audit logging enabled
- [x] Tenant EU-residency flag functional
- [x] Sub-processor list documented

---

## Contact

For GDPR inquiries:
- **Email:** datenschutz@[company].de
- **DPO:** [Data Protection Officer contact]

---

*Last Updated: December 2024*
*Version: 1.0*
