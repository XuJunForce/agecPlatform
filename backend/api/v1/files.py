from services.fileStream import upload_file_bucket, get_table_data, delete_file
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from models.filesAbstract import FilesAbstract, EvalType
from services.dbOperate import db_get_session
from sqlmodel import Session, select, func
from typing import Optional
import io
import os
import uuid

router = APIRouter()


# 文件上传与写入数据库接口
@router.post("/upload")
async def upload_file(
        bucket_name: str,
        object_name: str,
        file_type: str,
        eval_type: EvalType,
        file: UploadFile = File(...),
        session: Session = Depends(db_get_session)
):
    try:
        # 1. 获取文件大小 (读取二进制内容)
        # 读取 file.read() 会使文件指针到末尾，若后续需要再次读取（如上传至 MinIO），需要使用 seek(0) 重置指针
        # await file.seek(0)
        file_content = await file.read()
        file_size = len(file_content)  

        # 2. 获取文件名和后缀
        filename = file.filename
        file_suffix = filename.split(".")[-1].lower() if "." in filename else file_type.lower()

        # 3. 下载文件到本地的tmp目录中
        # 确定项目根目录下的 tmp 目录并确保其存在
        current_dir = os.path.dirname(os.path.abspath(__file__))
        tmp_dir = os.path.abspath(os.path.join(current_dir, "../../../tmp"))
        os.makedirs(tmp_dir, exist_ok=True)

        # 使用 UUID 生成唯一的临时文件名，防止并发上传时冲突
        temp_filename = f"{uuid.uuid4()}_{filename}"
        local_file_path = os.path.join(tmp_dir, temp_filename)

        # 将二进制文件内容写入本地临时文件
        with open(local_file_path, "wb") as f:
            f.write(file_content)

        # 4. 上传到 MINIO 存储桶中
        try:
            final_object_name = upload_file_bucket(bucket_name, object_name, file_type, local_file_path)
        finally:
            # 无论上传成功还是失败，均删除本地临时文件，防止磁盘堆积
            if os.path.exists(local_file_path):
                os.remove(local_file_path)


        # 5. 计算行数
        row_num = 0
        if file_suffix == "csv":
            import csv
            # 使用标准库 csv 模块解析，能够正确识别带有换行符的复杂 CSV 单元格
            csv_file = io.StringIO(file_content.decode("utf-8", errors="ignore"))
            reader = csv.reader(csv_file)
            # 统计总行数
            row_num = sum(1 for _ in reader)
        elif file_suffix in ("xlsx", "xls"):
            # 懒加载
            import pandas as pd
            df = pd.read_excel(io.BytesIO(file_content))
            row_num = len(df)  # 数据行数（不含表头）



        # 6. 创建 SQLModel 实例
        db_file = FilesAbstract(
            filename=filename,
            file_suffix=file_suffix,
            owner="xujunfeng",  # 默认绑定当前登录用户
            file_size=file_size,
            eva_type=eval_type,
            row_num=row_num,
            minio_object_name=final_object_name
        )

        # 7. 执行插入与提交
        session.add(db_file)
        session.commit()
        session.refresh(db_file)  # 刷新以从数据库获取自动生成的 id 和 upload_time
        
        return {
            "id": db_file.id,
            "filename": db_file.filename,
            "minio_object_name": db_file.minio_object_name,
            "upload_time": db_file.upload_time,
            "status": "success"
        }
    except Exception as e:
        session.rollback()
        raise HTTPException(status_code=500, detail=str(e))



@router.get("/get-table-data")
async def read_table_data(
        file_id: int,
        session: Session = Depends(db_get_session)
):
    return get_table_data(file_id, session)


# 分页与筛选查询接口
@router.get("/getFileAbstracts")
async def list_files(
    filename: Optional[str] = Query(None),
    file_suffix: Optional[str] = Query(None),
    owner: Optional[str] = Query(None),
    eval_type: Optional[EvalType] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1),
    session: Session = Depends(db_get_session)
):
    # 构造基本查询
    statement = select(FilesAbstract)

    # 根据前端传参做筛选
    if filename:
        statement = statement.where(FilesAbstract.filename.like(f"%{filename}%"))
    if file_suffix:
        statement = statement.where(FilesAbstract.file_suffix == file_suffix)
    if owner:
        statement = statement.where(FilesAbstract.owner == owner)
    if eval_type:
        statement = statement.where(FilesAbstract.eva_type == eval_type)

    # 1. 计算筛选后的总记录数 (做分页计算用)
    count_statement = select(func.count(FilesAbstract.id))
    if filename:
        count_statement = count_statement.where(FilesAbstract.filename.like(f"%{filename}%"))
    if file_suffix:
        count_statement = count_statement.where(FilesAbstract.file_suffix == file_suffix)
    if owner:
        count_statement = count_statement.where(FilesAbstract.owner == owner)
    if eval_type:
        count_statement = count_statement.where(FilesAbstract.eva_type == eval_type)
    total = session.exec(count_statement).first() or 0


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

@router.delete("/deleteFile")
async def delete_dataset_file(
        file_id:int,
        session: Session = Depends(db_get_session)
):
    file_name = delete_file(file_id, session)
    return {
        "status":"success",
        "message":f"文件成功{file_name}删除"
    }




#
#
# # 3. 中转代理下载接口 (占位实现)
# @router.get("/{file_id}/download")
# async def download_file(
#     file_id: int,
#     session: Session = Depends(get_session)
# ):
#     db_file = session.get(FilesAbstract, file_id)
#     if not db_file:
#         raise HTTPException(status_code=404, detail="文件记录不存在")
#
#     # TODO: 实际从您的 MinIO 读取文件流
#     # file_data = minio_client.get_object(db_file.minio_key)
#
#     # 模拟返回一个文本流文件
#     fake_content = f"Filename: {db_file.filename}\nType: {db_file.file_type}\nRow count: {db_file.row_num}"
#     file_stream = io.BytesIO(fake_content.encode("utf-8"))
#
#     return StreamingResponse(
#         file_stream,
#         media_type="application/octet-stream",
#         headers={"Content-Disposition": f"attachment; filename={db_file.filename}"}
#     )
