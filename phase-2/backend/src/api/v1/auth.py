from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlmodel import Session
from typing import Dict, Any
from ...models.user import User, UserRegister, UserLogin
from ...services.auth_service import AuthService
from ...core.database import get_session
from ..deps import get_current_user


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegister, session: Session = Depends(get_session)):
    """Register a new user account"""
    try:
        user = AuthService.register_user(session, user_data)
        return {"message": "User registered successfully", "user_id": user.id}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )


@router.post("/login")
def login_user(user_data: UserLogin, session: Session = Depends(get_session)):
    """Authenticate user and return JWT token"""
    result = AuthService.authenticate_user_and_create_token(
        session,
        user_data.email,
        user_data.password
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return result


@router.get("/profile", response_model=User)
def get_profile(current_user: User = Depends(get_current_user)):
    """Get current user profile"""
    return current_user


@router.post("/refresh")
def refresh_token(credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer())):
    """Refresh the authentication token"""
    token = credentials.credentials

    try:
        result = AuthService.refresh_access_token(token)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not refresh token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return result
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )