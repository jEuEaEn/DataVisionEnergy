from threading import Lock
from typing import Any


_lock = Lock()
_records: list[dict[str, Any]] = []
_file_name = ""


def save_records(file_name: str, records: list[dict[str, Any]]) -> None:
    global _records, _file_name
    with _lock:
        _file_name = file_name
        _records = records


def get_records() -> list[dict[str, Any]]:
    with _lock:
        return list(_records)


def get_file_name() -> str:
    with _lock:
        return _file_name
