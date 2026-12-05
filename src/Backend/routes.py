import csv
import io
from collections import Counter
from typing import Any

from fastapi import APIRouter, HTTPException, UploadFile

from data_store import get_file_name, get_records, save_records
from db import get_connection
from schemas import UploadPreview


router = APIRouter()
REQUIRED_COLUMNS = {"fecha", "area", "medidor_id", "consumo_kwh"}


@router.get("/test", tags=["Prueba"])
def test_endpoint() -> dict[str, str]:
    return {"message": "El backend esta funcionando correctamente."}


def normalize_row(row: dict[str, str]) -> dict[str, str]:
    return {str(key).strip(): str(value).strip() for key, value in row.items()}


@router.post("/data/import", response_model=UploadPreview, tags=["Datos"])
async def import_data(file: UploadFile) -> UploadPreview:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No se selecciono ningun archivo.")

    extension = file.filename.lower().rsplit(".", 1)[-1]
    if extension not in {"csv"}:
        raise HTTPException(
            status_code=400,
            detail="Por ahora solo se aceptan archivos CSV.",
        )

    content = await file.read()
    if len(content) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="El archivo supera 25 MB.")

    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise HTTPException(
            status_code=400,
            detail="El archivo debe usar codificacion UTF-8.",
        ) from error

    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="El CSV no tiene encabezados.")

    columns = [column.strip() for column in reader.fieldnames]
    missing_columns = sorted(REQUIRED_COLUMNS - set(columns))
    if missing_columns:
        raise HTTPException(
            status_code=422,
            detail=f"Faltan columnas requeridas: {', '.join(missing_columns)}.",
        )

    records: list[dict[str, str]] = [normalize_row(row) for row in reader]
    if not records:
        raise HTTPException(status_code=422, detail="El archivo no contiene registros.")

    valid_records: list[dict[str, Any]] = []
    invalid_count = 0
    missing_values = 0
    signatures: Counter[str] = Counter()

    for row in records:
        empty = sum(not row.get(column) for column in REQUIRED_COLUMNS)
        missing_values += empty

        try:
            consumption = float(row["consumo_kwh"].replace(",", "."))
        except (AttributeError, ValueError):
            invalid_count += 1
            continue

        if empty or consumption < 0:
            invalid_count += 1
            continue

        valid_records.append({
            **row,
            "consumo_kwh": consumption,
        })
        signatures[tuple(sorted(row.items())).__repr__()] += 1

    duplicate_rows = sum(count - 1 for count in signatures.values() if count > 1)
    save_records(file.filename, valid_records)

    with get_connection() as connection:
        with connection.cursor() as cursor:
            for record in valid_records:
                area = str(record.get("area") or "Sin area")
                cursor.execute(
                    "INSERT IGNORE INTO areas (nombre) VALUES (%s)",
                    (area,),
                )
                cursor.execute(
                    "SELECT id FROM areas WHERE nombre = %s",
                    (area,),
                )
                area_row = cursor.fetchone()
                area_id = area_row["id"] if area_row else None

                medidor_id = str(record.get("medidor_id") or "")
                cursor.execute(
                    "INSERT IGNORE INTO medidores (medidor_id, area_id) VALUES (%s, %s)",
                    (medidor_id, area_id),
                )

                costo = record.get("costo_cop")
                try:
                    costo_value = float(str(costo).replace(",", ".")) if costo else None
                except ValueError:
                    costo_value = None

                cursor.execute(
                    """
                    INSERT INTO registros_consumo
                    (medidor_id, area, fecha, consumo_kwh, costo_cop, periodo)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (
                        medidor_id,
                        area,
                        record.get("fecha") or None,
                        record["consumo_kwh"],
                        costo_value,
                        record.get("periodo") or None,
                    ),
                )
        connection.commit()

    return UploadPreview(
        file_name=file.filename,
        record_count=len(records),
        valid_count=len(valid_records),
        invalid_count=invalid_count,
        missing_values=missing_values,
        duplicate_rows=duplicate_rows,
        columns=columns,
        preview=[dict(row) for row in records[:5]],
    )


@router.get("/data/summary", tags=["Datos"])
async def data_summary() -> dict[str, Any]:
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT COUNT(*) AS record_count,
                       COALESCE(SUM(consumo_kwh), 0) AS total_kwh,
                       COALESCE(AVG(consumo_kwh), 0) AS average_kwh
                FROM registros_consumo
                """
            )
            totals = cursor.fetchone()

            cursor.execute(
                """
                SELECT area, SUM(consumo_kwh) AS consumo_kwh
                FROM registros_consumo
                GROUP BY area
                ORDER BY consumo_kwh DESC
                """
            )
            area_rows = cursor.fetchall()

    record_count = int(totals["record_count"] or 0)
    if record_count == 0:
        return {
            "file_name": "",
            "record_count": 0,
            "total_kwh": 0,
            "average_kwh": 0,
            "areas": [],
        }

    return {
        "file_name": get_file_name(),
        "record_count": record_count,
        "total_kwh": round(float(totals["total_kwh"]), 2),
        "average_kwh": round(float(totals["average_kwh"]), 2),
        "areas": [
            {
                "area": row["area"],
                "consumo_kwh": round(float(row["consumo_kwh"]), 2),
            }
            for row in area_rows
        ],
    }
