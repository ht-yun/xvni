(() => {
/**
 * 文件职责：学习搭子视图，负责管理学习目标与查看每日复盘总结。
 */
 
const { 
    Box, Typography, Button, Chip, Card, CardContent, 
    Divider, List, ListItem, ListItemText, ListItemSecondaryAction,
    IconButton, TextField, Dialog, DialogTitle, DialogContent, 
    DialogActions, Select, MenuItem, FormControl, InputLabel,
    CircularProgress, Tabs, Tab
} = MaterialUI;

function StudyView({ onRefresh }) {
    const { state, dispatch } = useAppContext();
    const api = useApi();
    const [tabValue, setTabValue] = React.useState(0);
    const [openAddDialog, setOpenAddDialog] = React.useState(false);
    const [newGoal, setNewGoal] = React.useState({ session_id: '', title: '', description: '' });
    const [loading, setLoading] = React.useState(false);

    const goals = state.study?.goals || [];
    const summaries = state.study?.summaries || [];
    const knownSessions = state.sessions || [];

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleAddGoal = async () => {
        if (!newGoal.session_id || !newGoal.title) {
            dispatch({ type: 'SET_ERROR', payload: '请填写会话 ID 和目标标题喵' });
            return;
        }
        setLoading(true);
        try {
            await api.createStudyGoal(newGoal);
            setOpenAddDialog(false);
            setNewGoal({ session_id: '', title: '', description: '' });
            if (onRefresh) await onRefresh();
        } catch (e) {
            dispatch({ type: 'SET_ERROR', payload: e.message || '添加目标失败' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.updateStudyGoal(id, { status });
            if (onRefresh) await onRefresh();
        } catch (e) {
            dispatch({ type: 'SET_ERROR', payload: e.message || '更新状态失败' });
        }
    };

    const handleDeleteGoal = async (id) => {
        if (!confirm('确定要彻底删除这个学习目标吗？')) return;
        try {
            await api.deleteStudyGoal(id);
            if (onRefresh) await onRefresh();
        } catch (e) {
            dispatch({ type: 'SET_ERROR', payload: e.message || '删除目标失败' });
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    📖 学习搭子管理
                </Typography>
                <Button 
                    variant="contained" 
                    startIcon={<span>➕</span>}
                    onClick={() => setOpenAddDialog(true)}
                    sx={{ borderRadius: 2 }}
                >
                    添加学习目标
                </Button>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange}>
                    <Tab label={`学习目标 (${goals.length})`} />
                    <Tab label={`每日复盘 (${summaries.length})`} />
                </Tabs>
            </Box>

            {tabValue === 0 && (
                <Box>
                    {goals.length === 0 ? (
                        <Card sx={{ textAlign: 'center', py: 5, borderRadius: 3 }}>
                            <Typography color="text.secondary">暂无学习目标，点击右上角添加一个吧喵！</Typography>
                        </Card>
                    ) : (
                        <div className="tasks-grid-enhanced">
                            {goals.map(goal => (
                                <Card key={goal.id} sx={{ borderRadius: 3, position: 'relative' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700 }}>
                                                {goal.session_display_name || goal.session_id}
                                            </Typography>
                                            <Chip 
                                                label={goal.status === 'active' ? '进行中' : '已完成'} 
                                                size="small" 
                                                color={goal.status === 'active' ? 'primary' : 'success'}
                                                variant="outlined"
                                            />
                                        </Box>
                                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                            {goal.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                                            {goal.description || '暂无详细描述'}
                                        </Typography>
                                        <Divider sx={{ my: 1.5 }} />
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            {goal.status === 'active' ? (
                                                <Button size="small" onClick={() => handleUpdateStatus(goal.id, 'completed')}>标记完成</Button>
                                            ) : (
                                                <Button size="small" onClick={() => handleUpdateStatus(goal.id, 'active')}>恢复进行</Button>
                                            )}
                                            <Button size="small" color="error" onClick={() => handleDeleteGoal(goal.id)}>删除</Button>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </Box>
            )}

            {tabValue === 1 && (
                <Box>
                    {summaries.length === 0 ? (
                        <Card sx={{ textAlign: 'center', py: 5, borderRadius: 3 }}>
                            <Typography color="text.secondary">每天 23:00 会自动生成复盘总结喵。</Typography>
                        </Card>
                    ) : (
                        <List>
                            {summaries.map(summary => (
                                <Card key={summary.id} sx={{ mb: 2, borderRadius: 3 }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                                📅 {summary.date}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                来自: {summary.session_display_name || summary.session_id}
                                            </Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', bgcolor: 'rgba(0,0,0,0.02)', p: 2, borderRadius: 2 }}>
                                            {summary.content}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            ))}
                        </List>
                    )}
                </Box>
            )}

            <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>添加新学习目标</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <FormControl fullWidth>
                            <InputLabel>绑定会话</InputLabel>
                            <Select
                                value={newGoal.session_id}
                                label="绑定会话"
                                onChange={(e) => setNewGoal({ ...newGoal, session_id: e.target.value })}
                            >
                                {knownSessions.map(s => {
                                    const sessionId = s.session || s.id || '';
                                    const displayName = s.display_name || s.session_name || sessionId;
                                    return (
                                        <MenuItem key={sessionId} value={sessionId}>
                                            {displayName}
                                        </MenuItem>
                                    );
                                })}
                            </Select>
                        </FormControl>
                        <TextField 
                            label="目标标题" 
                            fullWidth 
                            value={newGoal.title}
                            onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                            placeholder="例如：学习 Python 基础"
                        />
                        <TextField 
                            label="详细描述 (可选)" 
                            fullWidth 
                            multiline 
                            rows={3}
                            value={newGoal.description}
                            onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                            placeholder="例如：看完入门教程并完成所有练习题"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAddDialog(false)}>取消</Button>
                    <Button variant="contained" onClick={handleAddGoal} disabled={loading}>
                        {loading ? <CircularProgress size={24} /> : '确认添加'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

window.StudyView = StudyView;
})();
