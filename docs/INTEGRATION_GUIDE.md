# Bank Enterprise System Integration Guide

This guide details how bank infrastructure engineering teams connect live banking subsystems to the Correlation Platform.

---

## 1. Integration Adapter Architecture

All adapters reside in `backend/app/integrations/` and inherit from `BaseBankIntegration`:

| Subsystem Layer | Adapter Name | Target Banking Technology | Protocols |
|---|---|---|---|
| **Layer 1: Core Banking** | `CoreBankingAdapter` | Infosys Finacle, Temenos Transact, Oracle Flexcube | mTLS REST, gRPC, ISO 20022 |
| **Layer 2: Payment Switches** | `TransactionSystemAdapter` | UPI Switch, NEFT/RTGS Gateway, SWIFT Alliance | ISO 8583 TCP, Kafka Stream, Webhooks |
| **Layer 3: IAM / Authentication** | `IAMAdapter` | Microsoft Entra / Active Directory, Keycloak, PingIdentity | OAuth2 / OIDC, SAML 2.0, SCIM |
| **Layer 4: Endpoint Security** | `EndpointSecurityAdapter` | CrowdStrike Falcon, SentinelOne, Microsoft Defender | EDR Streaming API, Webhooks |
| **Layer 5: Perimeter Network** | `NetworkSecurityAdapter` | Palo Alto Networks, Fortinet FortiGate, Cloudflare WAF | REST API, NetFlow / IPFIX, Syslog TLS |
| **Layer 6: Central SIEM** | `SIEMAdapter` | Splunk Enterprise Security, IBM QRadar, Elastic SIEM | Splunk HEC, Logstash TCP, Syslog TLS |
| **Layer 7: Threat Intelligence** | `ThreatIntelligenceAdapter` | FS-ISAC Feed, MISP, AlienVault OTX, VirusTotal | STIX / TAXII 2.1, MISP ZeroMQ |

---

## 2. Ingestion Endpoints for External Systems

External systems submit normalized telemetry using mutual-TLS and the `X-API-Key` authentication header:

- `POST /api/v1/ingestion/account`
- `POST /api/v1/ingestion/login`
- `POST /api/v1/ingestion/transaction`
- `POST /api/v1/ingestion/security-event`
- `POST /api/v1/ingestion/device`
- `POST /api/v1/ingestion/server`
- `POST /api/v1/ingestion/threat-indicator`

### Data Provenance Requirement
Every event must include:
- `source_type`: (e.g. `CORE_BANKING`, `TRANSACTION_SYSTEM`, `SIEM`, `IAM`, `NETWORK`)
- `source_id`: (e.g. `FINACLE_PROD_NODE_01`)
- `correlation_id`: (UUID for end-to-end tracing)
- `timestamp`: (ISO 8601 UTC timestamp)
