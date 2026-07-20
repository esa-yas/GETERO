"""JWT authentication middleware aligned with the Getero API gateway."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated, Any

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt

from app.config import Settings, get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)
_bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True, slots=True)
class AuthContext:
    """Authenticated principal extracted from a JWT."""

    sub: str
    email: str | None
    org_id: str | None
    roles: tuple[str, ...]
    permissions: tuple[str, ...]
    claims: dict[str, Any]
    mocked: bool = False


def _decode_token(token: str, settings: Settings) -> dict[str, Any]:
    options = {"verify_aud": bool(settings.jwt_audience)}
    return jwt.decode(
        token,
        settings.jwt_secret.get_secret_value(),
        algorithms=[settings.jwt_algorithm],
        audience=settings.jwt_audience if settings.jwt_audience else None,
        issuer=settings.jwt_issuer if settings.jwt_issuer else None,
        options=options,
    )


async def get_auth_context(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> AuthContext:
    """Validate Bearer JWT or allow a development bypass when auth is disabled."""
    if settings.auth_disabled or settings.environment == "test":
        org_id = request.headers.get("X-Tenant-Id", "org_demo")
        return AuthContext(
            sub="user_dev",
            email="dev@getero.local",
            org_id=org_id,
            roles=("admin",),
            permissions=("ai:*",),
            claims={"sub": "user_dev", "orgId": org_id},
            mocked=True,
        )

    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        claims = _decode_token(credentials.credentials, settings)
    except JWTError as exc:
        logger.warning("jwt_validation_failed", error=str(exc))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    roles_raw = claims.get("roles") or claims.get("role") or []
    if isinstance(roles_raw, str):
        roles = (roles_raw,)
    else:
        roles = tuple(str(r) for r in roles_raw)

    permissions_raw = claims.get("permissions") or []
    permissions = tuple(str(p) for p in permissions_raw)

    org_id = (
        claims.get("orgId")
        or claims.get("org_id")
        or claims.get("tenantId")
        or request.headers.get("X-Tenant-Id")
    )

    return AuthContext(
        sub=str(claims.get("sub", "")),
        email=claims.get("email"),
        org_id=str(org_id) if org_id else None,
        roles=roles,
        permissions=permissions,
        claims=claims,
    )


RequireAuth = Annotated[AuthContext, Depends(get_auth_context)]
