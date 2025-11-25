import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type UniqueIdentifier,
  DragOverlay,
  type DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { Stack, SimpleGrid, Loader, Center, Text, Group, Button, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMemo, useState } from 'react';
import { useDeleteTodo, useTodosQuery, useUpdateTodo, useUsersQuery } from '../api/hooks';
import { TODO_STATUS, type TodoItem, type TodoStatus } from '../api/types';
import { TodoColumn } from './TodoColumn';
import { TodoFormModal } from './TodoFormModal';
import { TodoCard, TodoCardStatic } from './TodoCard';

const columnMeta: { status: TodoStatus; title: string }[] = [
  { status: TODO_STATUS.BACKLOG, title: 'Backlog' },
  { status: TODO_STATUS.ACTIVE, title: 'In progress' },
  { status: TODO_STATUS.DONE, title: 'Done' },
];

export const TodoBoard = () => {
  const { data: todos, isLoading, error } = useTodosQuery();
  const { data: users } = useUsersQuery();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const [editing, setEditing] = useState<TodoItem | null>(null);
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TodoStatus | null>(null);
  const [pendingStatus, setPendingStatus] = useState<Record<string, TodoStatus>>({});

  const grouped = useMemo(() => {
    const displayTodos =
      todos?.map((item) =>
        pendingStatus[item.id] ? { ...item, status: pendingStatus[item.id] } : item,
      ) ?? [];

    const byStatus: Record<TodoStatus, TodoItem[]> = {
      BACKLOG: [],
      ACTIVE: [],
      DONE: [],
    };
    displayTodos.forEach((item) => {
      byStatus[item.status].push(item);
    });
    return byStatus;
  }, [todos, pendingStatus]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDragOverStatus(null);
    if (!active || !over || over.id === active.id) return;

    const dragged = todos?.find((item) => item.id === active.id);
    if (!dragged || !dragged.canManage) return;

    const nextStatus = resolveStatusFromOver(over.id, todos);

    if (!nextStatus || nextStatus === dragged.status) return;

    setPendingStatus((prev) => ({ ...prev, [dragged.id]: nextStatus }));

    try {
      await updateMutation.mutateAsync({ id: dragged.id, body: { status: nextStatus } });
      setPendingStatus((prev) => {
        const copy = { ...prev };
        delete copy[dragged.id];
        return copy;
      });
    } catch (err: any) {
      setPendingStatus((prev) => {
        const copy = { ...prev };
        delete copy[dragged.id];
        return copy;
      });
      notifications.show({
        color: 'red',
        title: 'Move failed',
        message: err?.message ?? 'Could not update status',
      });
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
    const currentStatus = resolveStatusFromOver(event.active.id, todos);
    setDragOverStatus(currentStatus ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const nextStatus = event.over ? resolveStatusFromOver(event.over.id, todos) : null;
    setDragOverStatus(nextStatus ?? null);
  };

  const resolveStatusFromOver = (overId: UniqueIdentifier, list?: TodoItem[]) => {
    // If dropped on a column container
    const columnTarget = columnMeta.find((col) => col.status === overId);
    if (columnTarget) return columnTarget.status;

    // If dropped on an item, inherit that item's status
    const overItem = list?.find((item) => item.id === overId);
    return overItem?.status;
  };

  const resolveAssignee = (id: string) =>
    users?.find((user) => user.uid === id)?.displayName ||
    users?.find((user) => user.uid === id)?.email ||
    id;

  const handleDelete = async (item: TodoItem) => {
    try {
      await deleteMutation.mutateAsync(item.id);
    } catch (err: any) {
      notifications.show({
        color: 'red',
        title: 'Delete failed',
        message: err?.message ?? 'Could not delete task',
      });
    }
  };

  const activeItem = useMemo(
    () => (activeId ? todos?.find((item) => item.id === activeId) ?? null : null),
    [activeId, todos],
  );

  const adjustedGroups = useMemo(() => {
    if (!activeId) return grouped;
    const clone: typeof grouped = {
      BACKLOG: [...grouped.BACKLOG],
      ACTIVE: [...grouped.ACTIVE],
      DONE: [...grouped.DONE],
    };
    (Object.keys(clone) as TodoStatus[]).forEach((status) => {
      clone[status] = clone[status].filter((item) => item.id !== activeId);
    });
    return clone;
  }, [activeId, grouped]);

  const targetStatus = dragOverStatus ?? (activeItem ? activeItem.status : null);

  if (isLoading) {
    return (
      <Center h="60vh">
        <Loader />
      </Center>
    );
  }

  if (error) {
    return (
      <Center h="60vh">
        <Stack gap="sm">
          <Title order={3}>Something went wrong</Title>
          <Text c="dimmed">{(error as any)?.message ?? 'Unable to load tasks'}</Text>
          <Group justify="center">
            <Button onClick={() => window.location.reload()}>Reload</Button>
          </Group>
        </Stack>
      </Center>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragCancel={() => {
          setActiveId(null);
          setDragOverStatus(null);
        }}
        collisionDetection={closestCorners}
      >
        <SortableContext items={(todos ?? []).map((item) => item.id)}>
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" className="board-grid">
            {columnMeta.map((column) => (
              <TodoColumn
                key={column.status}
                status={column.status}
                title={column.title}
                items={adjustedGroups[column.status] ?? []}
                onEdit={setEditing}
                onDelete={handleDelete}
                resolveAssignee={resolveAssignee}
                placeholderItem={
                  activeItem && targetStatus === column.status ? activeItem : undefined
                }
              />
            ))}
          </SimpleGrid>
          <DragOverlay dropAnimation={null}>
            {activeItem ? (
              <TodoCardStatic
                item={activeItem}
                onEdit={() => undefined}
                onDelete={() => undefined}
                assigneeLabels={activeItem.assignees.map((id) => resolveAssignee(id))}
                hideActions
              />
            ) : null}
          </DragOverlay>
        </SortableContext>
      </DndContext>

      <TodoFormModal opened={Boolean(editing)} onClose={() => setEditing(null)} initial={editing} />
    </>
  );
};
