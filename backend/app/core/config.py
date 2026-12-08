from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    host: str = "127.0.0.1"
    port: int = 8000
    data_dir: str = "var"
    mock_step_delay_ms: int = 800
    # Phase 5: when set, prefer MySQL RunStore (see mysql_store_stub)
    database_url: str = ""
    auth_mode: str = "debug"  # debug | feishu | sso

    @property
    def root(self) -> Path:
        return Path(__file__).resolve().parents[2]

    @property
    def data_path(self) -> Path:
        path = Path(self.data_dir)
        if not path.is_absolute():
            path = self.root / path
        return path


@lru_cache
def get_settings() -> Settings:
    return Settings()
