from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    name: str
    email: str
    role: str


class UploadPreview(BaseModel):
    file_name: str
    record_count: int
    valid_count: int
    invalid_count: int
    missing_values: int
    duplicate_rows: int
    columns: list[str]
    preview: list[dict[str, str]]
