from app.integrations.base import BaseBankIntegration
from app.integrations.core_banking import CoreBankingAdapter
from app.integrations.bank_adapters import (
    TransactionSystemAdapter,
    IAMAdapter,
    SIEMAdapter,
    NetworkSecurityAdapter,
    EndpointSecurityAdapter,
    ThreatIntelligenceAdapter
)

ADAPTER_REGISTRY = {
    "CORE_BANKING": CoreBankingAdapter(),
    "TRANSACTION_SYSTEM": TransactionSystemAdapter(),
    "IAM": IAMAdapter(),
    "SIEM": SIEMAdapter(),
    "NETWORK": NetworkSecurityAdapter(),
    "ENDPOINT": EndpointSecurityAdapter(),
    "THREAT_INTEL": ThreatIntelligenceAdapter()
}

def get_all_adapters():
    return [adapter.get_connector_metadata() for adapter in ADAPTER_REGISTRY.values()]
