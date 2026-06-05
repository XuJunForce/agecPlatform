import os
from minio import Minio
from minio.error import S3Error
from os import getenv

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


# def download_file(bucket_name, object_name, local_file_path):
#     try:
#         client.fget_object(bucket_name, object_name, local_file_path)
