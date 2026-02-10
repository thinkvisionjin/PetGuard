from app.core.config import settings

def test_settings_loading():
    assert settings.PROJECT_NAME == "PetGuard AI"
    assert settings.DATABASE_URL is not None
    assert settings.REDIS_URL is not None
