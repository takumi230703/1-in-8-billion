import bcrypt
import jwt

from user import User

# TODO: load from an environment variable before deploying anywhere real
JWT_SECRET = "dev-secret-change-me"
JWT_ALGORITHM = "HS256"

# In-memory store until a real database is wired up.
users_db: dict[str, User] = {}


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed_password.encode())


def create_access_token(email: str) -> str:
    return jwt.encode({"sub": email}, JWT_SECRET, algorithm=JWT_ALGORITHM)
