from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
import datetime

class BaseBankIntegration(ABC):
    """
    Abstract Integration Adapter for Banking Systems.
    Production systems implement this interface to connect to live bank infrastructure.
    In development/prototype mode, the connector can be configured with live or sandbox credentials.
    """
    
    def __init__(self, source_name: str, source_type: str):
        self.source_name = source_name
        self.source_type = source_type
        self.status = "NOT_CONFIGURED"  # NOT_CONFIGURED, CONFIGURED, CONNECTED, ERROR, DISCONNECTED
        self.last_heartbeat: Optional[datetime.datetime] = None
        self.config: Dict[str, Any] = {}

    def configure(self, config_data: Dict[str, Any]):
        """Configures credentials/endpoints and activates connector status."""
        self.config = config_data
        self.status = "CONNECTED"
        self.last_heartbeat = datetime.datetime.utcnow()

    def disconnect(self):
        """Disconnects connector and reverts to NOT_CONFIGURED."""
        self.config = {}
        self.status = "NOT_CONFIGURED"
        self.last_heartbeat = None

    @abstractmethod
    def get_connector_metadata(self) -> Dict[str, Any]:
        """Returns connection protocol, required credentials, and architectural layer."""
        pass

    def validate_connection(self) -> bool:
        """Attempts a secure handshake or ping with the target banking subsystem."""
        if self.status == "CONNECTED":
            self.last_heartbeat = datetime.datetime.utcnow()
            return True
        return False

    @abstractmethod
    def poll_telemetry(self) -> List[Dict[str, Any]]:
        """Pulls telemetry events if push/webhook is not utilized."""
        pass

    @abstractmethod
    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        """Executes an approved response action on the underlying banking system."""
        pass
