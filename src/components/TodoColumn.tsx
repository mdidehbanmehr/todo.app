import { Stack, Text } from '@mantine/core';
import { useDroppable } from '@dnd-kit/core';
import { type TodoItem, type TodoStatus } from '../api/types';
import { StatusBadge } from './StatusBadge';
import { TodoCard, TodoCardStatic } from './TodoCard';

type Props = {
  status: TodoStatus;
  title: string;
  items: TodoItem[];
  onEdit: (item: TodoItem) => void;
  onDelete: (item: TodoItem) => void;
  resolveAssignee: (id: string) => string;
  placeholderItem?: TodoItem;
};

export const TodoColumn = ({
  status,
  title,
  items,
  onEdit,
  onDelete,
  resolveAssignee,
  placeholderItem,
}: Props) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <Stack className="kanban-column" ref={setNodeRef} data-over={isOver}>
      <Stack gap={6} className="column-header">
        <Text fw={700} size="sm">
          {title}
        </Text>
        <StatusBadge status={status}>{items.length} tasks</StatusBadge>
      </Stack>
      <Stack gap="sm">
        {items.map((item) => (
          <TodoCard
            key={item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
            assigneeLabels={item.assignees.map((id) => resolveAssignee(id))}
          />
        ))}
        {placeholderItem ? (
          <TodoCardStatic
            key={`ghost-${placeholderItem.id}`}
            item={placeholderItem}
            onEdit={() => undefined}
            onDelete={() => undefined}
            assigneeLabels={placeholderItem.assignees.map((id) => resolveAssignee(id))}
            ghost
            hideActions
          />
        ) : null}
      </Stack>
    </Stack>
  );
};
