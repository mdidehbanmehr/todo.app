import { Avatar, Badge, Button, Group, Menu, Text, Title } from '@mantine/core';
import { IconLogout, IconPlus, IconUser } from '@tabler/icons-react';
import { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { TodoFormModal } from './TodoFormModal';

export const HeaderBar = () => {
  const { user, logout } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <Group justify="space-between" align="center" className="header-bar">
        <Group align="center">
          <Avatar radius="md" color="dark" size="md" variant="light">
            ✦
          </Avatar>
          <div>
            <Group gap={8} align="center">
              <Title order={4} lh={1}>
                Todo CRM
              </Title>
              <Badge variant="light" color="gray" radius="sm">
                Workspace
              </Badge>
            </Group>
            <Text size="sm" c="dimmed">
              Quiet, focused board for your pipeline.
            </Text>
          </div>
        </Group>
        <Group gap="xs">
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setCreateOpen(true)}
            variant="filled"
          >
            New task
          </Button>
          <Menu shadow="md" width={200}>
            <Menu.Target>
              <Button variant="subtle" leftSection={<IconUser size={16} />}>
                {user?.displayName ?? user?.email ?? 'Account'}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item leftSection={<IconLogout size={16} />} onClick={logout}>
                Logout
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>

      <TodoFormModal opened={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
};
