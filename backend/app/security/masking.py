import re

def mask_account_number(account_num: str) -> str:
    if not account_num or len(account_num) <= 4:
        return "****"
    return f"{account_num[:2]}****{account_num[-4:]}"

def mask_ip_address(ip: str) -> str:
    if not ip:
        return ""
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.xxx.xxx"
    return ip

def mask_sensitive_payload(payload: str) -> str:
    if not payload:
        return ""
    # Mask card numbers, CVVs, passwords in logs/telemetry
    payload = re.sub(r'("?(?:password|pass|secret|cvv|pin)"?\s*[:=]\s*)"[^"]+"', r'\1"***REDACTED***"', payload, flags=re.IGNORECASE)
    payload = re.sub(r'\b(?:\d{4}[ -]?){3}(\d{4})\b', r'****-****-****-\1', payload)
    return payload
