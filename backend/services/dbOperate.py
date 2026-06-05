import os
from os import getenv
from sqlmodel import Session, create_engine

# 加载项目 .env 配置文件
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.env")
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ[key.strip()] = val.strip()


# 数据库配置
db_config = {
    "host": "localhost",
    "user": "root",
    "password": getenv("DB_PASSWORD"),
    "database": "agec",
}

# 使用 mysql+mysqlconnector 驱动连接 MySQL
DATABASE_URL = f"mysql+mysqlconnector://{db_config['user']}:{db_config['password']}@{db_config['host']}/{db_config['database']}"

# 创建数据库引擎，设置连接池大小为 10
engine = create_engine(
    DATABASE_URL,
    echo=True,
    pool_size=10,
    max_overflow=20
)

# 依赖注入
def db_get_session():
    with Session(engine) as session:
        yield session
