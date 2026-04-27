(() => {
/**
 * 文件职责：项目指南视图，展示管理端使用方法与项目背景介绍。
 */
 
 const { Box, Typography, Divider } = MaterialUI;

function AboutView() {
    return (
        <Box className="about-view-container">
            <div className="card about-hero-card">
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1.5, color: 'primary.main' }}>
                    📖 项目指南
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: 800 }}>
                    欢迎使用 AstrBot 主动消息（Proactive Chat）管理端。本页面将为您介绍管理端的各项功能与使用技巧，帮助您更好地配置 AI 的主动社交能力。
                </Typography>
            </div>

            <div className="about-content-grid">
                <div className="card about-section-card">
                    <Typography variant="h6" className="about-section-title">
                        🚀 快速开始：核心功能说明
                    </Typography>
                    
                    <div className="about-feature-item">
                        <div className="about-feature-icon">📊</div>
                        <div className="about-feature-info">
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>运行状态</Typography>
                            <Typography variant="body2" color="text.secondary">
                                实时监控插件的运行指标，包括消息处理数、计划任务数及 WebSocket 连接状态。
                            </Typography>
                        </div>
                    </div>

                    <div className="about-feature-item">
                        <div className="about-feature-icon">🕒</div>
                        <div className="about-feature-info">
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>任务管理</Typography>
                            <Typography variant="body2" color="text.secondary">
                                查看当前所有待触发的会话调度。您可以点击“立即触发”强制让 AI 思考并发送消息，或“取消任务”跳过本次调度。
                            </Typography>
                        </div>
                    </div>

                    <div className="about-feature-item">
                        <div className="about-feature-icon">🎓</div>
                        <div className="about-feature-info">
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>学习搭子</Typography>
                            <Typography variant="body2" color="text.secondary">
                                设定学习目标并追踪进度。AI 会根据您的目标在聊天中提供针对性的鼓励与建议，并生成每日学习总结。
                            </Typography>
                        </div>
                    </div>

                    <div className="about-feature-item">
                        <div className="about-feature-icon">⚙️</div>
                        <div className="about-feature-info">
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>配置管理</Typography>
                            <Typography variant="body2" color="text.secondary">
                                精细化控制主动消息的触发频率、免打扰时段及 LLM 提示词。支持全局配置与单个会话的差异化覆写。
                            </Typography>
                        </div>
                    </div>
                </div>

                <div className="card about-section-card">
                    <Typography variant="h6" className="about-section-title">
                        💡 使用技巧
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.8 }}>
                        • <b>触发逻辑</b>：主动消息并非定时器，而是基于“调度窗口”随机触发。这能让 AI 的行为更像真人，避免生硬的定时问候。<br/>
                        • <b>会话覆写</b>：在配置管理中，您可以为特定的群组或好友设置专属的触发频率，甚至可以完全关闭某些会话的主动消息。<br/>
                        • <b>暗色模式</b>：点击右上角的月亮/太阳图标即可切换主题。管理端已针对不同光照环境进行了深度视觉优化。
                    </Typography>
                    
                    <Divider sx={{ my: 2.5, opacity: 0.1 }} />
                    
                    <Typography variant="h6" className="about-section-title">
                        🌟 关于项目
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                        AstrBot Proactive Chat 旨在通过 LLM 的自主观察力，打破“指令-回复”的被动交互模式。我们希望 AI 不仅仅是一个工具，而是一个能主动感知环境、关心进度并适时参与对话的数字伙伴。
                    </Typography>
                </div>
            </div>

            <style>{`
                .about-view-container {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }
                .about-hero-card {
                    padding: 40px;
                    background: linear-gradient(135deg, var(--md-sys-color-primary-container) 0%, var(--md-sys-color-surface) 100%);
                    border: none;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.05);
                }
                .about-content-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 24px;
                }
                @media (max-width: 1100px) {
                    .about-content-grid { grid-template-columns: 1fr; }
                }
                .about-section-card {
                    padding: 32px;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }
                .about-section-title {
                    font-weight: 800 !important;
                    margin-bottom: 8px !important;
                }
                .about-feature-item {
                    display: flex;
                    gap: 16px;
                    align-items: flex-start;
                    padding: 16px;
                    border-radius: 16px;
                    background: rgba(0,0,0,0.02);
                    transition: transform 0.2s ease;
                }
                .theme-dark .about-feature-item {
                    background: rgba(255,255,255,0.03);
                }
                .about-feature-item:hover {
                    transform: translateX(4px);
                    background: rgba(var(--md-sys-color-primary-rgb), 0.05);
                }
                .about-feature-icon {
                    font-size: 24px;
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--md-sys-color-surface);
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                    flex-shrink: 0;
                }
                .about-feature-info {
                    flex: 1;
                }
            `}</style>
        </Box>
    );
}

window.AboutView = AboutView;
})();
