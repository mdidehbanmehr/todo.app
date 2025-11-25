import {
  Button,
  Group,
  Modal,
  Stack,
  TextInput,
  Textarea,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useEffect, useState } from 'react';
import { useCreateTodo, useUpdateTodo } from '../api/hooks';
import { TODO_STATUS, type TodoItem, type TodoStatus } from '../api/types';
import { AssigneeSelector } from './AssigneeSelector';
import { StatusBadge } from './StatusBadge';

type Props = {
  opened: boolean;
  onClose: () => void;
  initial?: TodoItem | null;
};

const statusOptions = [
  { label: 'Backlog', value: TODO_STATUS.BACKLOG },
  { label: 'Active', value: TODO_STATUS.ACTIVE },
  { label: 'Done', value: TODO_STATUS.DONE },
];

export const TodoFormModal = ({ opened, onClose, initial }: Props) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [status, setStatus] = useState<TodoStatus>(TODO_STATUS.BACKLOG);

  const isEditing = Boolean(initial);

  const createMutation = useCreateTodo();
  const updateMutation = useUpdateTodo();

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setAssignees(initial.assignees);
      setStatus(initial.status);
    } else {
      setTitle('');
      setDescription('');
      setAssignees([]);
      setStatus(TODO_STATUS.BACKLOG);
    }
  }, [initial, opened]);

  const handleSubmit = async () => {
    try {
      if (isEditing && initial) {
        await updateMutation.mutateAsync({
          id: initial.id,
          body: { title, description, assignees, status },
        });
      } else {
        await createMutation.mutateAsync({
          title,
          description,
          assignees,
          status,
        });
      }
      onClose();
    } catch (err: any) {
      notifications.show({
        color: 'red',
        title: 'Save failed',
        message: err?.message ?? 'Could not save task',
      });
    }
  };

  const loading = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEditing ? 'Edit task' : 'Create task'}
      centered
      size="lg"
    >
      <Stack gap="md">
        <TextInput
          label="Title"
          placeholder="New request"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <Textarea
          label="Description"
          minRows={3}
          placeholder="What needs to get done?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <AssigneeSelector value={assignees} onChange={setAssignees} />
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Status
          </Text>
          <Group gap="xs">
            {statusOptions.map((option) => (
              <StatusBadge
                key={option.value}
                status={option.value}
                onClick={() => setStatus(option.value)}
                variant={status === option.value ? 'filled' : 'light'}
                style={{ cursor: 'pointer' }}
              >
                {option.label}
              </StatusBadge>
            ))}
          </Group>
        </Stack>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit}>
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
