"""Tenant isolation middleware and helpers."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status

from app.logging_config import get_logger
from app.middleware.auth import AuthContext, RequireAuth

logger = get_logger(__name__)


@dataclass(frozen=True, slots=True)
class TenantContext:
    """Resolved tenant/organization scope for a request."""

    org_id: str
    collection: str


def tenant_collection(org_id: str, base: str = "getero_knowledge") -> str:
    """Build a tenant-scoped vector collection name."""
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in org_id)
    return f"{base}__{safe}"


async def get_tenant_context(
    auth: RequireAuth,
    x_tenant_id: Annotated[str | None, Header(alias="X-Tenant-Id")] = None,
) -> TenantContext:
    """Resolve tenant from JWT claims, preferring an explicit header when consistent."""
    org_id = auth.org_id
    if x_tenant_id:
        if org_id and x_tenant_id != org_id and "admin" not in auth.roles:
            logger.warning(
                "tenant_mismatch",
                jwt_org=org_id,
                header_org=x_tenant_id,
                sub=auth.sub,
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Tenant header does not match token organization",
            )
        org_id = x_tenant_id

    if not org_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization/tenant context is required (orgId claim or X-Tenant-Id)",
        )

    return TenantContext(org_id=org_id, collection=tenant_collection(org_id))


RequireTenant = Annotated[TenantContext, Depends(get_tenant_context)]


def bind_auth_to_request(auth: AuthContext) -> dict[str, str | None]:
    """Return structured fields suitable for structlog context binding."""
    return {
        "user_id": auth.sub,
        "org_id": auth.org_id,
        "email": auth.email,
    }
