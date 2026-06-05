from enum import Enum
from sqlmodel import SQLModel, Field 
from datetime import datetime 
from typing import Optional

class EvalType(str, Enum):
    SYSTEM="system"
    RAG="RAG"



class FilesAbstract(SQLModel, table=True):
    __tablename__ = "files_abstract"

    # 唯一标识与主键
    id:Optional[int] = Field(default=None, primary_key=True)

    # 文件名称
    filename: str = Field(max_length=256)

    # 文件后缀(目前只支持excel,csv)
    file_suffix: str = Field(max_length = 32)

    # 文件所有者
    owner: str = Field(max_length=64)

    # 文件大小
    file_size: int

    # 评测类型
    eva_type:EvalType

    # 文件行数
    row_num:int

    # MinIO 中的实际对象名称
    minio_object_name: str = Field(max_length=256)

    # 文件上传时间
    upload_time: datetime = Field(default_factory=lambda: datetime.now())



