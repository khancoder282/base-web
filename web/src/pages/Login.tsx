import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Divider,
    TextField,
    Typography,
    Stack,
    CircularProgress,
    Alert
} from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import AppleIcon from '@mui/icons-material/Apple';
import MicrosoftIcon from '@mui/icons-material/Window';

import { useConfig } from '../hooks/useConfig';
import { useAuth } from '../hooks/useAuth';

// Interface cho form data
interface LoginFormInputs {
    email: string;
    password: string;
}

export default function Login() {
    const { data: config, isLoading: configLoading } = useConfig();
    const { login } = useAuth();
    const navigate = useNavigate();

    // Setup React Hook Form
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormInputs>();

    const [loading, setLoading] = useState(false);
    const [generalError, setGeneralError] = useState<string | null>(null);

    const onSubmit = async (data: LoginFormInputs) => {
        setLoading(true);
        setGeneralError(null);
        try {
            await login(data.email, data.password);
            navigate('/');
        } catch (err: any) {
            console.error(err);
            setGeneralError(err.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleSSO = (provider: string) => {
        window.location.assign(`/api/auth/sso/${provider}`);
    };

    const getIcon = (provider: string) => {
        switch (provider) {
            case 'google': return <GoogleIcon fontSize="small" />;
            case 'github': return <GitHubIcon fontSize="small" />;
            case 'microsoft': return <MicrosoftIcon fontSize="small" />;
            case 'apple': return <AppleIcon fontSize="small" />;
            default: return null;
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.100' // Màu nền nhẹ mặc định
            }}
        >
            <Container maxWidth="xs">
                <Card sx={{ boxShadow: 3 }}>
                    <CardContent sx={{ p: 4 }}>
                        {/* Header */}
                        <Box sx={{ mb: 3, textAlign: 'center' }}>
                            <Typography component="h1" variant="h5" gutterBottom>
                                Đăng Nhập
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Hệ thống quản lý Base App
                            </Typography>
                        </Box>

                        {/* Error Alert */}
                        {generalError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {generalError}
                            </Alert>
                        )}

                        {/* Login Form */}
                        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                            <Stack spacing={2}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    autoComplete="email"
                                    autoFocus
                                    {...register("email", {
                                        required: "Email không được để trống",
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: "Email không hợp lệ"
                                        }
                                    })}
                                    error={!!errors.email}
                                    helperText={errors.email?.message}
                                />

                                <TextField
                                    fullWidth
                                    label="Mật khẩu"
                                    type="password"
                                    autoComplete="current-password"
                                    {...register("password", {
                                        required: "Mật khẩu không được để trống",
                                        minLength: {
                                            value: 6,
                                            message: "Mật khẩu phải có ít nhất 6 ký tự"
                                        }
                                    })}
                                    error={!!errors.password}
                                    helperText={errors.password?.message}
                                />

                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    type="submit"
                                    disabled={loading}
                                    sx={{ mt: 1 }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Đăng nhập'}
                                </Button>
                            </Stack>
                        </Box>

                        {/* SSO Section */}
                        {configLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                                <CircularProgress size={24} />
                            </Box>
                        ) : config?.enabledSSO && config.enabledSSO.length > 0 && (
                            <>
                                <Divider sx={{ my: 3 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        HOẶC
                                    </Typography>
                                </Divider>

                                <Stack direction="row" spacing={2} justifyContent="center">
                                    {config.enabledSSO.map((provider) => (
                                        <Button
                                            key={provider}
                                            variant="outlined"
                                            onClick={() => handleSSO(provider)}
                                            sx={{ minWidth: 0, p: 1 }}
                                        >
                                            {getIcon(provider)}
                                        </Button>
                                    ))}
                                </Stack>
                            </>
                        )}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
