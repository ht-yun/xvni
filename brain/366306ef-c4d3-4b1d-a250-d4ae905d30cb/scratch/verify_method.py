import sqlite3
import os
import sys
from pathlib import Path
from unittest.mock import MagicMock

# Mock astrbot
mock_astrbot = MagicMock()
sys.modules["astrbot"] = mock_astrbot
sys.modules["astrbot.api"] = mock_astrbot
sys.modules["astrbot.api.event"] = mock_astrbot

# Import the class logic
sys.path.append(str(Path(r"c:\Users\liyunliang\.astrbot\data\plugins\astrbot_plugin_proactive_chat").resolve()))
from core.study_companion import StudyCompanionMixin

class MockPlugin(StudyCompanionMixin):
    def __init__(self):
        self.data_dir = Path(r"c:\Users\liyunliang\.astrbot\data\plugin_data\astrbot_plugin_proactive_chat")

plugin = MockPlugin()
session_id = "qq:FriendMessage:12345678"
goals_text = plugin._get_active_goals_text(session_id)

print(f"Goals text for {session_id}:")
print(f"---")
print(goals_text)
print(f"---")
