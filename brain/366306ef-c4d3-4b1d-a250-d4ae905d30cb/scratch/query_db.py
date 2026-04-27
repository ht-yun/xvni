import sqlite3
import os

db_path = r"c:\Users\liyunliang\.astrbot\data\plugin_data\astrbot_plugin_proactive_chat\study_companion.db"

if not os.path.exists(db_path):
    print(f"DB not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("--- Goals ---")
cursor.execute("SELECT * FROM goals")
for row in cursor.fetchall():
    print(row)

print("\n--- User Bindings ---")
cursor.execute("SELECT * FROM user_bindings")
for row in cursor.fetchall():
    print(row)

conn.close()
