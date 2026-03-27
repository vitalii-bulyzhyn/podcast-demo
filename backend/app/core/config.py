from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Event App"
    environment: str = "dev"
    debug: bool = True
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/event_app"
    cors_origins: list[str] = ["http://localhost:3000"]
    auto_create_tables: bool = True

    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_")


@lru_cache
def get_settings() -> Settings:
    return Settings()
