import os
from sqlmodel import create_engine, SQLModel, Session

# 数据库连接 URL（根据您的实际 MySQL 连接信息调整）
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:123456@127.0.0.1:3306/agec_platform")

engine = create_engine(
    DATABASE_URL, 
    echo=True,            # 打印生成的 SQL 语句，便于开发调试
    pool_pre_ping=True,   # 每次使用连接前检测是否存活，防止断连
)

def init_db():
    # 自动读取所有集成了 SQLModel 的表结构并在 MySQL 中创建它们
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
