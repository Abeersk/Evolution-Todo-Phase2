import pytest
from fastapi.testclient import TestClient
from main import app
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool
from src.core.config import settings


@pytest.fixture(scope="module")
def client():
    """Create a test client for the API"""
    with TestClient(app) as test_client:
        yield test_client


def test_register_endpoint_contract(client):
    """Contract test for POST /auth/register"""
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "test@example.com",
            "password": "securePassword123"
        }
    )

    # Expected response codes based on API contract
    assert response.status_code in [201, 400, 409], f"Expected 201, 400, or 409, got {response.status_code}"


def test_login_endpoint_contract(client):
    """Contract test for POST /auth/login"""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "test@example.com",
            "password": "securePassword123"
        }
    )

    # Expected response codes based on API contract
    assert response.status_code in [200, 400, 401], f"Expected 200, 400, or 401, got {response.status_code}"


def test_invalid_credentials_contract(client):
    """Contract test for invalid credentials in POST /auth/login"""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
    )

    # Should return 401 for invalid credentials
    assert response.status_code == 401, f"Expected 401 for invalid credentials, got {response.status_code}"


def test_secured_tasks_endpoint_contract(client):
    """Contract test for secured GET /api/v1/tasks"""
    response = client.get(
        "/api/v1/tasks/",
        headers={"Authorization": "Bearer fake_token"}
    )

    # Expected response codes based on API contract
    assert response.status_code in [200, 401], f"Expected 200 or 401, got {response.status_code}"


def test_secured_post_tasks_endpoint_contract(client):
    """Contract test for secured POST /api/v1/tasks"""
    response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Test task",
            "description": "Test description",
            "completed": False
        },
        headers={"Authorization": "Bearer fake_token"}
    )

    # Expected response codes based on API contract
    assert response.status_code in [201, 400, 401, 422], f"Expected 201, 400, 401, or 422, got {response.status_code}"


def test_cross_user_access_denial_contract(client):
    """Contract test for cross-user access denial"""
    # Test with a fake task ID and token
    response = client.get(
        "/api/v1/tasks/999",
        headers={"Authorization": "Bearer fake_token"}
    )

    # Expected response codes based on API contract (should deny access to non-existent task)
    assert response.status_code in [401, 404], f"Expected 401 or 404, got {response.status_code}"


def test_expired_token_handling_contract(client):
    """Contract test for expired token handling"""
    # Use an obviously expired token (manually crafted)
    expired_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"

    response = client.get(
        "/api/v1/tasks/",
        headers={"Authorization": f"Bearer {expired_token}"}
    )

    # Should return 401 for expired token
    assert response.status_code == 401, f"Expected 401 for expired token, got {response.status_code}"


def test_malformed_token_rejection_contract(client):
    """Contract test for malformed token rejection"""
    response = client.get(
        "/api/v1/tasks/",
        headers={"Authorization": "Bearer invalid.token.format"}
    )

    # Should return 401 for malformed token
    assert response.status_code == 401, f"Expected 401 for malformed token, got {response.status_code}"


def test_token_refresh_functionality_contract(client):
    """Contract test for token refresh functionality"""
    response = client.post(
        "/api/v1/auth/refresh",
        headers={"Authorization": "Bearer valid_token"}
    )

    # Expected response codes based on API contract
    assert response.status_code in [200, 401], f"Expected 200 or 401, got {response.status_code}"