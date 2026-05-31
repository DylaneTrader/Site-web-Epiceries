"""
Supabase JWT authentication for Django REST Framework.

Supabase signs JWTs with the project's JWT secret (SUPABASE_SERVICE_ROLE_KEY
or a dedicated JWT_SECRET). We verify the token locally without hitting
the Supabase API on every request.
"""
import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


class SupabaseUser:
    """Minimal user object built from Supabase JWT claims."""

    def __init__(self, payload: dict):
        self.id = payload.get("sub")
        self.email = payload.get("email", "")
        self.role = payload.get("role", "authenticated")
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
