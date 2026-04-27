import sqlite3
import time

db_path = r"c:\Users\liyunliang\.astrbot\data\plugin_data\astrbot_plugin_proactive_chat\study_companion.db"

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Insert a test goal
session_id = "qq:FriendMessage:12345678" # Example UMO
cursor.execute('''
    INSERT INTO goals (session_id, title, description, status, created_at)
    VALUES (?, ?, ?, ?, ?)
''', (session_id, "学习 Python 异步编程", "掌握 asyncio, aiohttp 等库的使用", "active", time.time()))

conn.commit()
print("Test goal inserted.")
conn.close()
