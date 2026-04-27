import time
import sqlite3
import asyncio
from typing import Any
from astrbot.api import logger
from astrbot.api.event import AstrMessageEvent, filter

class StudyCompanionMixin:
    """学习搭子相关功能混入类"""
    
    def _get_db_conn(self):
        db_path = self.data_dir / "study_companion.db"
        conn = sqlite3.connect(db_path)
        return conn
        
    def _init_study_db(self):
        """初始化学习搭子数据库"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            
            # 用户绑定表 (QQ session_id -> web user_id)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_bindings (
                    session_id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    created_at REAL
                )
            ''')
            
            # 学习目标表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS goals (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    description TEXT,
                    status TEXT DEFAULT 'active',
                    target_date REAL,
                    created_at REAL
                )
            ''')
            
            # 学习任务表 (拆解后的任务)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS tasks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    goal_id INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    content TEXT,
                    status TEXT DEFAULT 'pending',
                    scheduled_date REAL,
                    created_at REAL,
                    FOREIGN KEY (goal_id) REFERENCES goals (id)
                )
            ''')
            
            # 每日总结与反思表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS chat_summaries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    date TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    created_at REAL
                )
            ''')
            
            conn.commit()
            conn.close()
            logger.info("[学习搭子] 数据库初始化成功喵")
        except Exception as e:
            logger.error(f"[学习搭子] 数据库初始化失败喵: {e}")

    @filter.command("bind", priority=5)
    async def bind_user(self, event: AstrMessageEvent, bind_code: str):
        """绑定网页端生成的验证码。"""
        pending_codes = getattr(self, "_pending_bind_codes", {})
        if bind_code not in pending_codes:
            await event.send(event.plain_result("无效的绑定码喵。请在网页端重新生成一个喵。"))
            return
        
        info = pending_codes[bind_code]
        if time.time() > info["expires_at"]:
            del pending_codes[bind_code]
            await event.send(event.plain_result("绑定码已过期喵。请重新生成喵。"))
            return
        
        session_id = event.unified_msg_origin
        user_id = f"web_user_{bind_code}"
        
        conn = self._get_db_conn()
        cursor = conn.cursor()
        cursor.execute('REPLACE INTO user_bindings (session_id, user_id, created_at) VALUES (?, ?, ?)',
                       (session_id, user_id, time.time()))
        conn.commit()
        conn.close()
        
        del pending_codes[bind_code]
        await event.send(event.plain_result(f"绑定成功！你好，{user_id}。我是你的学习搭子，让我们一起开始学习之旅吧！"))

    @filter.command("goal", priority=5)
    async def view_goals(self, event: AstrMessageEvent):
        """查看当前的活跃学习目标"""
        session_id = event.unified_msg_origin
        conn = self._get_db_conn()
        cursor = conn.cursor()
        cursor.execute('SELECT title, description FROM goals WHERE session_id = ? AND status = "active"', (session_id,))
        goals = cursor.fetchall()
        conn.close()
        
        if not goals:
            await event.send(event.plain_result("你目前还没有活跃的学习目标哦。前往网页端制定一个吧，或者直接告诉我你想学什么！"))
        else:
            msg = "你的当前学习目标：\n"
            for g in goals:
                msg += f"- {g[0]} ({g[1]})\n"
            await event.send(event.plain_result(msg))
            
    def get_all_goals(self) -> list[dict]:
        """获取所有用户的学习目标列表（管理端使用）。"""
        try:
            conn = self._get_db_conn()
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM goals ORDER BY created_at DESC')
            rows = cursor.fetchall()
            conn.close()
            return [dict(row) for row in rows]
        except Exception as e:
            logger.error(f"[学习搭子] 获取所有目标失败喵: {e}")
            return []

    async def add_goal(self, session_id: str, title: str, description: str = "") -> bool:
        """手动为某个会话添加学习目标。"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO goals (session_id, title, description, status, created_at)
                VALUES (?, ?, ?, ?, ?)
            ''', (session_id, title, description, 'active', time.time()))
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            logger.error(f"[学习搭子] 添加目标失败喵: {e}")
            return False

    async def update_goal_status(self, goal_id: int, status: str) -> bool:
        """更新学习目标状态（如 completed, deleted）。"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('UPDATE goals SET status = ? WHERE id = ?', (status, goal_id))
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            logger.error(f"[学习搭子] 更新目标状态失败喵: {e}")
            return False
            
    async def delete_goal(self, goal_id: int) -> bool:
        """从数据库物理删除目标喵。"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('DELETE FROM goals WHERE id = ?', (goal_id,))
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            logger.error(f"[学习搭子] 删除目标失败喵: {e}")
            return False

    def get_all_summaries(self) -> list[dict]:
        """获取所有历史复盘总结列表。"""
        try:
            conn = self._get_db_conn()
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM chat_summaries ORDER BY date DESC, created_at DESC')
            rows = cursor.fetchall()
            conn.close()
            return [dict(row) for row in rows]
        except Exception as e:
            logger.error(f"[学习搭子] 获取总结列表失败喵: {e}")
            return []
            
    def _get_active_goals_text(self, session_id: str) -> str:
        """获取当前活跃的学习目标文本描述，供 LLM 参考喵。"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('SELECT title, description FROM goals WHERE session_id = ? AND status = "active"', (session_id,))
            goals = cursor.fetchall()
            conn.close()
            
            if not goals:
                return "暂无明确学习目标。"
                
            text = "当前学习目标：\n"
            for g in goals:
                text += f"- {g[0]}: {g[1] if g[1] else '无详细描述'}\n"
            return text
        except Exception as e:
            logger.error(f"[学习搭子] 获取目标文本失败喵: {e}")
            return "获取学习目标失败。"

    async def _setup_study_tasks(self):
        """注册学习搭子相关的定时任务。"""
        self._init_study_db()
        if hasattr(self, "scheduler") and self.scheduler:
            # 每天 23:00 进行每日总结和任务拆解
            self.scheduler.add_job(
                self.daily_analysis,
                "cron",
                hour=23,
                minute=0,
                id="study_daily_analysis",
                replace_existing=True,
                misfire_grace_time=3600
            )
            logger.info("[学习搭子] 每日分析任务调度成功 (23:00)喵")

    async def daily_analysis(self):
        """每日学习总结和任务自动拆解"""
        logger.info("[学习搭子] 开始执行每日分析和任务拆解喵...")
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('SELECT session_id, user_id FROM user_bindings')
            bindings = cursor.fetchall()
            conn.close()
            
            for session_id, user_id in bindings:
                try:
                    parsed = getattr(self, "_parse_session_id", lambda x: None)(session_id)
                    if not parsed:
                        continue
                    _, _, target_id = parsed
                    cid = target_id 
                    
                    if not hasattr(self.context, 'conversation_manager'):
                        continue
                        
                    messages = await self.context.conversation_manager.get_messages(cid=cid, limit=50)
                    
                    if not messages:
                        continue
                    
                    history_text = "\n".join([f"{msg.sender_id}: {msg.content}" for msg in messages])
                    
                    system_prompt = '''你是一个虚拟学习搭子。请根据今天我们的对话记录，总结用户的学习进展、情绪状态和待解决的问题。
                    以朋友的口吻，生成一段包含鼓励的晚间总结。'''
                    
                    # 使用与 proactive 相同的模型
                    provider_id = await self.context.get_current_chat_provider_id(session_id)
                    response = await self.context.llm_generate(
                        chat_provider_id=provider_id,
                        prompt="请分析今日对话并生成总结：\n" + history_text,
                        system_prompt=system_prompt
                    )
                    
                    if response and response.completion_text:
                        summary = response.completion_text
                        
                        conn = self._get_db_conn()
                        cursor = conn.cursor()
                        today_str = time.strftime("%Y-%m-%d")
                        cursor.execute('INSERT INTO chat_summaries (session_id, date, summary, created_at) VALUES (?, ?, ?, ?)',
                                       (session_id, today_str, summary, time.time()))
                        conn.commit()
                        conn.close()
                        
                        # 尝试将总结发送给用户
                        try:
                            # 既然现在有了合规的主动消息通道，直接调用推送逻辑
                            await self._send_proactive_message(session_id, f"🌟 今日学习复盘 🌟\n\n{summary}")
                            logger.info(f"[学习搭子] 已向 {session_id} 发送每日总结喵")
                        except Exception as e:
                            logger.error(f"[学习搭子] 发送总结失败: {e}")
                            
                    # LLM fallback：如果发现今天有目标没有拆解任务，则自动拆解
                    await self.auto_split_undone_goals(session_id)
                        
                except Exception as e:
                    logger.error(f"[学习搭子] 处理会话 {session_id} 的每日总结失败: {e}")
        except Exception as e:
            logger.error(f"[学习搭子] 每日分析任务崩溃: {e}")

    async def auto_split_undone_goals(self, session_id: str):
        """自动使用 LLM 拆解没有关联任务的学习目标"""
        try:
            conn = self._get_db_conn()
            cursor = conn.cursor()
            cursor.execute('SELECT id, title, description FROM goals WHERE session_id = ? AND status = "active"', (session_id,))
            goals = cursor.fetchall()
            
            for g in goals:
                g_id, title, desc = g
                cursor.execute('SELECT count(*) FROM tasks WHERE goal_id = ? AND status != "completed"', (g_id,))
                task_count = cursor.fetchone()[0]
                
                # 如果用户没有手动录入任务，作为 fallback，由 LLM 自动拆解
                if task_count == 0:
                    system_prompt = "你是一个学习规划助手。请将用户的学习目标拆解为3-5个具体的、可执行的小任务。请严格以 JSON 数组格式返回，每个任务包含 title 和 content 字段。"
                    provider_id = await self.context.get_current_chat_provider_id(session_id)
                    response = await self.context.llm_generate(
                        chat_provider_id=provider_id,
                        prompt=f"目标标题：{title}\n目标描述：{desc}",
                        system_prompt=system_prompt
                    )
                    if response and response.completion_text:
                        try:
                            import json
                            tasks_json = json.loads(response.completion_text)
                            for t in tasks_json:
                                cursor.execute('INSERT INTO tasks (goal_id, title, content, created_at) VALUES (?, ?, ?, ?)',
                                               (g_id, t.get('title', '未知任务'), t.get('content', ''), time.time()))
                        except Exception as ej:
                            logger.error(f"[学习搭子] 自动拆解任务 JSON 解析失败: {ej}")
                            
            conn.commit()
            conn.close()
        except Exception as e:
            logger.error(f"[学习搭子] 自动拆解任务失败: {e}")
