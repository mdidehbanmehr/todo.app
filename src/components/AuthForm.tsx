import { useState } from 'react';
import {
  Anchor,
  Box,
  Button,
  Group,
  PasswordInput,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
  Paper,
  Divider,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../auth/AuthProvider';

export const AuthForm = () => {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [form, setForm] = useState({
    email: '',
    password: '',
    displayName: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await signup({
          email: form.email,
          password: form.password,
          displayName: form.displayName || undefined,
        });
      }
    } catch (err: any) {
      notifications.show({
        color: 'red',
        title: 'Auth failed',
        message: err?.message ?? 'Unable to authenticate',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maw={860} w="100%" px="md">
      <Paper className="card-surface">
        <Group wrap="nowrap" gap="xl" align="flex-start">
          <Stack gap={8} flex={1}>
            <Title order={2}>Sign in</Title>
            <Text c="dimmed">
              Keep your pipeline organized with a minimal board. Log in or create a new account to
              get started.
            </Text>
            <Divider my="sm" />
            <Tabs value={mode} onChange={(value) => setMode(value as any)}>
              <Tabs.List grow>
                <Tabs.Tab value="login">Login</Tabs.Tab>
                <Tabs.Tab value="signup">Sign up</Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="login" pt="md">
                <Stack>
                  <TextInput
                    label="Email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                  <PasswordInput
                    label="Password"
                    required
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  />
                  <Button onClick={handleSubmit} loading={loading} fullWidth>
                    Login
                  </Button>
                </Stack>
              </Tabs.Panel>

              <Tabs.Panel value="signup" pt="md">
                <Stack>
                  <TextInput
                    label="Display name"
                    placeholder="Jane Doe"
                    value={form.displayName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, displayName: e.target.value }))
                    }
                  />
                  <TextInput
                    label="Email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                  <PasswordInput
                    label="Password"
                    required
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  />
                  <Button onClick={handleSubmit} loading={loading} fullWidth>
                    Create account
                  </Button>
                  <Text size="sm" c="dimmed">
                    Already have an account?{' '}
                    <Anchor onClick={() => setMode('login')} fw={600}>
                      Log in
                    </Anchor>
                  </Text>
                </Stack>
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Group>
      </Paper>
    </Box>
  );
};
