"""
Supabase JWT authentication for Django REST Framework.

Supabase signs JWTs with EC keys (ES256). We verify against the JWKS
endpoint (fetched once and cached in-process).
"""
import json
import threading
import urllib.request

import jwt
from django.conf import settings
from jwt.algorithms import ECAlgorithm
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

# ---------------------------------------------------------------------------
# JWKS cache (populated once per process)
# ---------------------------------------------------------------------------
_jwks_lock = threading.Lock()
_jwks_cache: dict[str, object] = {}  # kid → public key


def _get_public_key(kid: str):
    """Return the EC public key for *kid*, fetching JWKS if necessary."""
    if kid in _jwks_cache:
        return _jwks_cache[kid]

    with _jwks_lock:
        # Double-check after acquiring the lock
        if kid in _jwks_cache:
            return _jwks_cache[kid]

        url = f"{settings.SUPABASE_URL}/auth/v1/.well-known/jwks.json"
        req = urllib.request.Request(url, headers={"apikey": settings.SUPABASE_ANON_KEY})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read())

        for jwk in data.get("keys", []):
            key_id = jwk["kid"]
            _jwks_cache[key_id] = ECAlgorithm.from_jwk(json.dumps(jwk))

    return _jwks_cache.get(kid)



class SupabaseUser:
    """Minimal user object built from Supabase JWT claims."""

    def __init__(self, payload: dict):
        self.id = payload.get("sub")
        self.email = payload.get("email", "")
        # "role" dans le JWT Supabase = rôle Supabase (ex: "authenticated", "service_role").
        # Le rôle applicatif (buyer/supplier/admin) est dans user_metadata.app_role.
        self.app_role = (
            payload.get("user_metadata", {}).get("app_role")
            or payload.get("app_metadata", {}).get("app_role")
            or "buyer"
        )
        self.role = payload.get("role", "authenticated")  # rôle JWT Supabase
        self.is_authenticated = True
        self.is_anonymous = False

    def __str__(self):
        return self.email or str(self.id)


class SupabaseJWTAuthentication(BaseAuthentication):
    """
    Validate a Supabase-issued JWT sent as:
        Authorization: Bearer <token>
    """

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None

        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return None

        try:
            # Decode header without verification to get the kid
            header = jwt.get_unverified_header(token)
            kid = header.get("kid")
            alg = header.get("alg", "ES256")

            if alg not in ("ES256", "HS256"):
                raise AuthenticationFailed(f"Algorithme JWT non supporté : {alg}")

            if alg == "ES256":
                if not kid:
                    raise AuthenticationFailed("JWT sans kid.")
                public_key = _get_public_key(kid)
                if not public_key:
                    raise AuthenticationFailed(f"Clé publique introuvable pour kid={kid}")
                payload = jwt.decode(
                    token,
                    public_key,
                    algorithms=["ES256"],
                    audience="authenticated",
                    leeway=600,
                    options={"verify_iat": False},
                )
            else:
                # Legacy HS256 (fallback)
                payload = jwt.decode(
                    token,
                    settings.SUPABASE_ANON_KEY,
                    algorithms=["HS256"],
                    audience="authenticated",
                )
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Token expiré.")
        except jwt.InvalidTokenError as exc:
            raise AuthenticationFailed(f"Token invalide : {exc}")

        return (SupabaseUser(payload), token)
