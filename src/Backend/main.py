import os
import secrets
from datetime import datetime, timedelta
from typing import Annotated, Literal
from dotenv import load_dotenv

load_dotenv()

import httpx
import uvicorn
from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from routes import router as data_router
from schemas import LoginRequest, LoginResponse
from db import initialize_database
from db import get_connection
from auth_utils import hash_password, sha256_token, verify_password
from pydantic import BaseModel, EmailStr, Field


app = FastAPI(
    title="DataVision Energy API",
    description="API para autenticacion y datos energeticos de DataVision.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEMO_EMAIL = os.getenv("DEMO_EMAIL", "admin@datavision.com").strip().lower()
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "DataVision123")
DEMO_NAME = os.getenv("DEMO_NAME", "Jordan Davis")
DEMO_ROLE = os.getenv("DEMO_ROLE", "Administrador")

app.include_router(data_router)


@app.on_event("startup")
def startup_database() -> None:
    initialize_database()
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM usuarios WHERE email = %s",
                (DEMO_EMAIL,),
            )
            if not cursor.fetchone():
                cursor.execute(
                    """
                    INSERT INTO usuarios (nombre, email, password_hash, rol)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (
                        DEMO_NAME,
                        DEMO_EMAIL,
                        hash_password(DEMO_PASSWORD),
                        DEMO_ROLE,
                    ),
                )
        connection.commit()


@app.get("/health", tags=["Sistema"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/", tags=["Sistema"])
def root() -> dict[str, str]:
    return {"message": "DataVision Energy API"}


@app.post("/auth/login", response_model=LoginResponse, tags=["Autenticacion"])
def login(credentials: LoginRequest) -> LoginResponse:
    email = credentials.email.strip().lower()
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, nombre, email, password_hash, rol, activo
                FROM usuarios
                WHERE email = %s
                """,
                (email,),
            )
            user = cursor.fetchone()

    if (
        not user
        or not user["activo"]
        or not verify_password(credentials.password, user["password_hash"])
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contrasena incorrectos.",
        )

    access_token = secrets.token_urlsafe(32)
    expires_at = datetime.now() + timedelta(hours=12)
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO sesiones (usuario_id, token_hash, expires_at)
                VALUES (%s, %s, %s)
                """,
                (
                    user["id"],
                    sha256_token(access_token),
                    expires_at,
                ),
            )
        connection.commit()

    return LoginResponse(
        access_token=access_token,
        name=user["nombre"],
        email=user["email"],
        role=user["rol"],
    )


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=20)
    password: str = Field(min_length=8, max_length=128)


class AssistantMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class AssistantChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    page: str = Field(default="/", max_length=120)
    history: list[AssistantMessage] = Field(default_factory=list, max_length=10)


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesión no autorizada.",
        )

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesión no válida.")

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT u.id, u.nombre, u.email, u.rol
                FROM sesiones s
                JOIN usuarios u ON u.id = s.usuario_id
                WHERE s.token_hash = %s
                  AND s.expires_at > NOW()
                  AND u.activo = TRUE
                """,
                (sha256_token(token),),
            )
            user = cursor.fetchone()

    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesión expirada.")
    return user


@app.post("/ai/chat", tags=["Inteligencia artificial"])
def assistant_chat(
    request: AssistantChatRequest,
    user: Annotated[dict, Depends(get_current_user)],
) -> dict[str, str]:
    webhook_url = os.getenv("ACTIVEPIECES_AI_CHAT_WEBHOOK", "").strip()
    if not webhook_url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El webhook de Activepieces para el asistente no está configurado.",
        )

    payload = {
        "event": "assistant.message",
        "product": "DataVision Energy",
        "message": request.message.strip(),
        "page": request.page,
        "history": [message.model_dump() for message in request.history],
        "user": {
            "name": user["nombre"],
            "role": user["rol"],
        },
    }

    try:
        with httpx.Client(timeout=45.0) as client:
            response = client.post(webhook_url, json=payload)
            response.raise_for_status()
    except httpx.TimeoutException as error:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="El asistente tardó demasiado en responder. Inténtalo de nuevo.",
        ) from error
    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Activepieces no pudo procesar el mensaje.",
        ) from error
    except httpx.RequestError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="No fue posible conectar con Activepieces.",
        ) from error

    try:
        result = response.json()
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Activepieces devolvió una respuesta que no es JSON.",
        ) from error

    reply: object = result
    if isinstance(result, dict):
        reply = result.get("reply", result.get("message", result.get("output", "")))
        if isinstance(reply, dict):
            reply = reply.get("reply", reply.get("message", reply.get("text", "")))

    if not isinstance(reply, str) or not reply.strip():
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="La respuesta de Activepieces no contiene el campo reply.",
        )

    return {"reply": reply.strip()}


@app.post("/auth/register", response_model=LoginResponse, tags=["Autenticacion"])
def register(request: RegisterRequest) -> LoginResponse:
    email = request.email.strip().lower()
    try:
        password_hash = hash_password(request.password)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT id FROM usuarios WHERE email = %s", (email,))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ya existe una cuenta con este correo.",
                )
            cursor.execute(
                """
                INSERT INTO usuarios (nombre, email, password_hash, rol)
                VALUES (%s, %s, %s, 'Usuario')
                """,
                (request.name.strip(), email, password_hash),
            )
            cursor.execute("SELECT id, nombre, email, rol FROM usuarios WHERE email = %s", (email,))
            user = cursor.fetchone()
        connection.commit()

    access_token = secrets.token_urlsafe(32)
    expires_at = datetime.now() + timedelta(hours=12)
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO sesiones (usuario_id, token_hash, expires_at) VALUES (%s, %s, %s)",
                (user["id"], sha256_token(access_token), expires_at),
            )
        connection.commit()

    return LoginResponse(
        access_token=access_token,
        name=user["nombre"],
        email=user["email"],
        role=user["rol"],
    )


@app.post("/auth/forgot-password", tags=["Autenticacion"])
def forgot_password(request: ForgotPasswordRequest) -> dict:
    email = request.email.strip().lower()
    reset_token: str | None = None
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT id FROM usuarios WHERE email = %s", (email,))
            user = cursor.fetchone()
            if user:
                reset_token = secrets.token_urlsafe(32)
                cursor.execute(
                    """
                    INSERT INTO recuperaciones_password
                    (usuario_id, token_hash, expires_at)
                    VALUES (%s, %s, %s)
                    """,
                    (
                        user["id"],
                        sha256_token(reset_token),
                        datetime.now() + timedelta(minutes=30),
                    ),
                )
        connection.commit()

    response = {
        "message": "Si el correo existe, recibirás instrucciones para recuperar tu contraseña.",
    }
    if reset_token:
        response["reset_token"] = reset_token
    return response


@app.post("/auth/reset-password", tags=["Autenticacion"])
def reset_password(request: ResetPasswordRequest) -> dict:
    try:
        password_hash = hash_password(request.password)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    token_hash = sha256_token(request.token)
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT usuario_id
                FROM recuperaciones_password
                WHERE token_hash = %s
                  AND usado = FALSE
                  AND expires_at > NOW()
                """,
                (token_hash,),
            )
            recovery = cursor.fetchone()
            if not recovery:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El enlace de recuperación no es válido o expiró.",
                )

            cursor.execute(
                "UPDATE usuarios SET password_hash = %s WHERE id = %s",
                (password_hash, recovery["usuario_id"]),
            )
            cursor.execute(
                "UPDATE recuperaciones_password SET usado = TRUE WHERE token_hash = %s",
                (token_hash,),
            )
            cursor.execute(
                "DELETE FROM sesiones WHERE usuario_id = %s",
                (recovery["usuario_id"],),
            )
        connection.commit()
    return {"message": "Contraseña actualizada correctamente."}


@app.get("/auth/me", tags=["Autenticacion"])
def auth_me(user: Annotated[dict, Depends(get_current_user)]) -> dict:
    return {
        "name": user["nombre"],
        "email": user["email"],
        "role": user["rol"],
    }


@app.post("/auth/logout", tags=["Autenticacion"])
def logout(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    "DELETE FROM sesiones WHERE token_hash = %s",
                    (sha256_token(token),),
                )
            connection.commit()
    return {"message": "Sesión cerrada."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)