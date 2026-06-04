from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlmodel import Session, select, func
from typing import Optional
from backend.database import get_session
from backend.models.filesAbstract import FilesAbstract, EvalType
import io

router = APIRouter()

# 1. 分页与筛选查询接口
@router.get("")
async def list_files(
    filename: Optional[str] = Query(None),
    file_type: Optional[str] = Query(None),
    owner: Optional[str] = Query(None),
    eva_type: Optional[EvalType] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1),
    session: Session = Depends(get_session)
):
    # 构造基本查询
    statement = select(FilesAbstract)
    
    # 根据前端传参做筛选
    if filename:
        statement = statement.where(FilesAbstract.filename.like(f"%{filename}%"))
    if file_type:
        statement = statement.where(FilesAbstract.file_type == file_type)
    if owner:
        statement = statement.where(FilesAbstract.owner == owner)
    if eva_type:
        statement = statement.where(FilesAbstract.eva_type == eva_type)
        
    # 1. 计算筛选后的总记录数 (做分页计算用)
    # 使用子查询统计 count
    subquery = statement.subquery()
    count_statement = select(func.count()).select_from(subquery)
    total = session.exec(count_statement).one()
    
    # 2. 执行分页查询 (按 id 倒序排列，最新上传的排最前)
    statement = statement.order_by(FilesAbstract.id.desc())
    offset = (page - 1) * limit
    results = session.exec(statement.offset(offset).limit(limit)).all()
    
    total_pages = (total + limit - 1) // limit
    
    return {
        "items": results,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages
    }

# 2. 文件上传与写入数据库接口 (占位实现)
@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    eva_type: EvalType = Query(EvalType.RAG),
    session: Session = Depends(get_session)
):
    try:
        # TODO: 实际接入您的 MinIO 存储逻辑
        # size = len(await file.read())
        # row_num = 100 (读取 csv/excel 获取行数)
        # minio_key = "..." 
        
        # 模拟存入 MySQL 记录
        filename = file.filename
        file_suffix = filename.split(".")[-1] if "." in filename else "unknown"
        
        db_file = FilesAbstract(
            filename=filename,
            file_type=file_suffix,
            owner="xujunfeng", # 默认绑定当前登录用户
            file_size=1024 * 100, # 模拟 100KB
            eva_type=eva_type,
            row_num=150, # 模拟行数
        )
        
        session.add(db_file)
        session.commit()
        session.refresh(db_file)
        return {"id": db_file.id, "filename": db_file.filename, "status": "success"}
    except Exception as e:
        session.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# 3. 中转代理下载接口 (占位实现)
@router.get("/{file_id}/download")
async def download_file(
    file_id: int,
    session: Session = Depends(get_session)
):
    db_file = session.get(FilesAbstract, file_id)
    if not db_file:
        raise HTTPException(status_code=404, detail="文件记录不存在")
        
    # TODO: 实际从您的 MinIO 读取文件流
    # file_data = minio_client.get_object(db_file.minio_key)
    
    # 模拟返回一个文本流文件
    fake_content = f"Filename: {db_file.filename}\nType: {db_file.file_type}\nRow count: {db_file.row_num}"
    file_stream = io.BytesIO(fake_content.encode("utf-8"))
    
    return StreamingResponse(
        file_stream,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename={db_file.filename}"}
    )
