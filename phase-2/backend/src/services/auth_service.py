from sqlmodel import Session
from typing import Optional
from datetime import timedelta
from jose import jwt, JWTError
from ..models.user import User, UserCreate, hash_password
from ..core.security import authenticate_user
from ..core.config import settings


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token"""
    from datetime import datetime
    to_encode = data.copy()

    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    return encoded_jwt


class AuthService:
    @staticmethod
    def register_user(session: Session, user_data: UserCreate) -> User:
        """Register a new user with hashed password"""
        from sqlmodel import select  # Import here to avoid circular imports

        # Check if user already exists
        existing_user = session.exec(select(User).where(User.email == user_data.email)).first()
        if existing_user:
            raise ValueError("Email already registered")

        # Create new user with hashed password
        hashed_password = hash_password(user_data.password)
        db_user = User(
            email=user_data.email,
            name=user_data.name,
            hashed_password=hashed_password
        )

        session.add(db_user)
        session.commit()
        session.refresh(db_user)

        return db_user

    @staticmethod
    def authenticate_user_and_create_token(session: Session, email: str, password: str) -> Optional[dict]:
        """Authenticate user and return access token if successful"""
        user = authenticate_user(session, email, password)
        if not user:
            return None

        # Create access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(user.id), "email": user.email},
            expires_delta=access_token_expires
        )

        return {
            "access_token": access_token,
            "token_type": "bearer"
        }

    @staticmethod
    def get_current_user_from_token(token: str) -> Optional[dict]:
        """Decode JWT token and return user information"""
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            user_id: str = payload.get("sub")
            email: str = payload.get("email")

            if user_id is None or email is None:
                return None

            return {
                "user_id": user_id,
                "email": email
            }
        except JWTError:
            return None

    @staticmethod
    def refresh_access_token(token: str) -> Optional[dict]:
        """Refresh an existing token"""
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            user_id: str = payload.get("sub")
            email: str = payload.get("email")

            if user_id is None or email is None:
                return None

            # Create new access token
            access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            new_access_token = create_access_token(
                data={"sub": user_id, "email": email},
                expires_delta=access_token_expires
            )

            return {
                "access_token": new_access_token,
                "token_type": "bearer"
            }
        except JWTError:
            return None