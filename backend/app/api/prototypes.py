from __future__ import annotations

import uuid
from pathlib import Path

from fastapi import APIRouter, File, Request, UploadFile
from fastapi.responses import JSONResponse

router = APIRouter(prefix="/api", tags=["prototypes"])

ALLOWED_EXT = {".html", ".htm", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"}
MAX_BYTES = 10 * 1024 * 1024


@router.post("/prototypes")
async def upload_prototypes(
    request: Request,
    files: list[UploadFile] = File(...),
) -> dict:
    store = request.app.state.store
    out: list[dict] = []
    html_count = 0
    image_count = 0

    for f in files:
        name = f.filename or "upload.bin"
        ext = Path(name).suffix.lower()
        if ext not in ALLOWED_EXT:
            return JSONResponse(
                {"ok": False, "error": f"不支持的格式：{name}（支持 .html 原型或 png/jpg/webp 等截图）"},
                status_code=400,
            )
        data = await f.read()
        if len(data) > MAX_BYTES:
            return JSONResponse(
                {"ok": False, "error": f"文件过大：{name}（单个上限 10MB）"},
                status_code=400,
            )
        is_html = ext in {".html", ".htm"}
        if is_html:
            html_count += 1
        else:
            image_count += 1
        if html_count and image_count:
            return JSONResponse(
                {"ok": False, "error": "HTML 原型一次只能上传 1 个，且不能与截图混传"},
                status_code=400,
            )
        if html_count > 1:
            return JSONResponse(
                {"ok": False, "error": "HTML 原型一次只能上传 1 个，且不能与截图混传"},
                status_code=400,
            )
        if image_count > 8:
            return JSONResponse({"ok": False, "error": "截图最多 8 张"}, status_code=400)

        image_id = f"proto_{uuid.uuid4().hex[:12]}"
        dest = store.prototypes_dir / f"{image_id}{ext}"
        dest.write_bytes(data)
        out.append(
            {
                "id": image_id,
                "url": f"/files/prototypes/{image_id}{ext}",
                "name": name,
                "size": len(data),
                "type": "html" if is_html else "image",
            }
        )

    return {"ok": True, "images": out}
