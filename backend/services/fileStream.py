from uuid import uuid4
import os,io,csv
from minio import Minio
from minio.error import S3Error
from os import getenv
from sqlmodel import Session,select
from starlette.responses import StreamingResponse
from fastapi.responses import StreamingResponse
import urllib.parse
from services.dbOperate import db_get_session
from fastapi import Depends, HTTPException
from models.filesAbstract import FilesAbstract
import pandas as pd
# 加载项目 .env 配置文件
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.env")
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ[key.strip()] = val.strip()



# 1. 初始化 MinIO 客户端
client = Minio(
    "localhost:9000",               # MinIO 服务器地址和端口
    access_key=getenv("MINIO_ACCESS_KEY"),
    secret_key=getenv("MINIO_SECRET_KEY"),
    secure=False                    # 如果使用了 HTTPS，设为 True；HTTP 设为 False
)
bucket_name = "eva-files"

# 上传
def upload_file_bucket(
        bucket_name:str,
        object_name:str,
        file_type:str,
        local_file_path:str) -> str:
    # 检查存储桶是否存在，否则则创建
    is_exist_bucket = client.bucket_exists(bucket_name)
    if not is_exist_bucket:
        client.make_bucket(bucket_name)

    # 检查名称是否以xlsx/csv结尾
    if not object_name.endswith("."+ file_type):
        object_name = object_name + "." + file_type

    # 上传文件到MinIo中
    client.fput_object(bucket_name, object_name, local_file_path)
    return object_name

def get_table_data(
        file_id:int,
        session:Session,
):
    # 最多解析20行数据
    preview_rows = 20

    statement = select(FilesAbstract).where(FilesAbstract.id == file_id)
    file_meta_data = session.exec(statement).one_or_none()

    # 没有找到对应数据则抛出异常
    if not file_meta_data:
        raise HTTPException(status_code=404, detail="Object not found")


    # 通过file_id获取数据表格中的对象名称和文件类型
    minio_key = file_meta_data.minio_object_name
    if not minio_key:
        raise HTTPException(
            status_code=400,
            detail="该文件在对象存储中的路径（minio_object_name）为空，无法获取预览数据"
        )
    file_name = file_meta_data.filename
    file_suffix = file_meta_data.file_suffix

    # 获取MinIO对应文件的数据流
    minio_response = client.get_object(bucket_name, minio_key)

    # 下载文件,IO开销大，不采用 
    # client.fget_object(bucket_name, minio_key, filename) 

    file_bytes = minio_response.read()

    headers = []
    rows = []
    try:
        if file_suffix == "csv":
            # 将字节流转化为StringIO
            content = file_bytes.decode("utf-8")
            csv_file = io.StringIO(content)
            reader = csv.reader(csv_file)

            # 读取表头信息
            headers = next(reader, [])
            # 读取 preview_rows 行数据
            for i, row in enumerate(reader):
                if i >=preview_rows:
                    break
                rows.append(row)
        elif file_suffix in ["xlsx", "xls"]:
            excel_file = io.BytesIO(file_bytes)
            #限制读取行数
            df = pd.read_excel(excel_file, nrows=preview_rows)

            headers = df.columns.tolist()
            # 转化为前端所需要的二维数组
            rows = df.fillna("").values.tolist()
        else:
            raise HTTPException(status_code=400, detail="不支持的文件类型")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {
        "id": file_id,
        "filename": file_name,
        "file_suffix": file_suffix,
        "file_size": file_meta_data.file_size,
        "owner": file_meta_data.owner,
        "eva_type": file_meta_data.eva_type,
        "headers": headers,
        "rows": rows,
    }


def delete_file(
        file_id:int,
        session:Session,
):
    bucket_name = "eva-files"
    statement = select(FilesAbstract).where(FilesAbstract.id == file_id)
    result = session.exec(statement).one_or_none()
    if not result:
        raise HTTPException(status_code=404, detail="无当前数据保留")
    minio_key = result.minio_object_name
    if not minio_key:
        raise HTTPException(500, detail="无法找到原始文件")

    # 优先删除存储桶中的文件
    try:
        client.remove_object(bucket_name, minio_key)
    except S3Error as err:
        raise HTTPException(status_code=500, detail=str(err))
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

    try:
        session.delete(result)
        session.commit()
    except Exception as err:
        session.rollback()
        raise HTTPException(status_code=500, detail=str(err))

    return result.filename

# 文件下载功能，通过后端返回文件流，前端下载
def download_file(
        file_id: int,
        session: Session
):
    bucket_name = "eva-files"
    statement = select(FilesAbstract).where(FilesAbstract.id == file_id)
    result = session.exec(statement).one_or_none()
    if not result:
        raise HTTPException(status_code=500, detail="无法找到资源")

    minio_key = result.minio_object_name
    try:
        response = client.get_object(bucket_name, minio_key)
        # 对文件名称进行处理
        filename = result.filename
        if not filename.endswith("." + result.file_suffix):
            filename = filename + "." + result.file_suffix
        encoded_filename = urllib.parse.quote(filename)
        return StreamingResponse(
            response,
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename*=UTF-8''{encoded_filename}"
            }
        )
    except S3Error as err:
        raise HTTPException(status_code=500, detail=str(err))
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))





