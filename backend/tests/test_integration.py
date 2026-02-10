import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_health_check():
    """Test health check endpoint"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_root_endpoint():
    """Test root endpoint"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/")
        assert response.status_code == 200
        assert "PetGuard AI API" in response.json()["message"]

@pytest.mark.asyncio
async def test_docs_endpoint():
    """Test API docs endpoint"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/docs")
        assert response.status_code == 200

@pytest.mark.asyncio
async def test_auth_endpoints():
    """Test authentication endpoints"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Test login with invalid credentials
        response = await client.post("/api/v1/auth/login", data={
            "username": "invalid@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401

@pytest.mark.asyncio
async def test_pets_endpoints_require_auth():
    """Test that pet endpoints require authentication"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Test accessing protected endpoint without auth
        response = await client.get("/api/v1/pets/")
        assert response.status_code == 403

@pytest.mark.asyncio
async def test_owners_endpoints_require_auth():
    """Test that owner endpoints require authentication"""
    from app.main import app
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/v1/owners/")
        assert response.status_code == 403
