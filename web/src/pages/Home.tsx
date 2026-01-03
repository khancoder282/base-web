import { Box, Button, Container, Typography, Paper, Avatar, Stack, Chip, Divider } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';

export default function Home() {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <Box sx={{ minHeight: '100vh', py: 8, background: '#f5f5f5' }}>
            <Container maxWidth="md">
                <Paper sx={{ p: 4, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={4} alignItems="center">
                        <Avatar
                            src={user.avatar || undefined}
                            sx={{ width: 120, height: 120, bgcolor: '#3f51b5', fontSize: '3rem' }}
                        >
                            {!user.avatar && <PersonIcon fontSize="inherit" />}
                        </Avatar>

                        <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                            <Typography variant="h3" fontWeight="bold" gutterBottom>
                                {user.fullName || 'Người dùng'}
                            </Typography>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                {user.email}
                            </Typography>
                            <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', sm: 'flex-start' }} sx={{ mt: 2 }}>
                                {user.roles.map(role => (
                                    <Chip
                                        key={role}
                                        label={role}
                                        color="primary"
                                        variant="outlined"
                                        size="small"
                                        sx={{ fontWeight: 'bold' }}
                                    />
                                ))}
                            </Stack>
                        </Box>

                        <Button
                            variant="outlined"
                            color="error"
                            startIcon={<LogoutIcon />}
                            onClick={logout}
                            sx={{ borderRadius: 2, px: 3 }}
                        >
                            Đăng xuất
                        </Button>
                    </Stack>

                    <Divider sx={{ my: 4 }} />

                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Chào mừng trở lại!
                    </Typography>
                    <Typography color="text.secondary">
                        Đây là trang quản trị hệ thống Base App. Bạn có thể quản lý thông tin cá nhân và cài đặt tại đây.
                    </Typography>
                </Paper>
            </Container>
        </Box>
    );
}
