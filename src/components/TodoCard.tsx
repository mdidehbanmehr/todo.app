import { ActionIcon, Card, Group, Stack, Text } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import type { TodoItem } from '../api/types';
import { StatusBadge } from './StatusBadge';

type SharedProps = {
  item: TodoItem;
  onEdit: (item: TodoItem) => void;
  onDelete: (item: TodoItem) => void;
  assigneeLabels: string[];
  ghost?: boolean;
  hideActions?: boolean;
  style?: React.CSSProperties;
  dragProps?: Record<string, unknown>;
  onCardClick?: () => void;
};

const CardContent = ({
  item,
  onEdit,
  onDelete,
  assigneeLabels,
  ghost,
  hideActions,
  style,
  dragProps,
  onCardClick,
}: SharedProps) => (
  <Card
    withBorder
    radius="md"
    shadow="sm"
    style={style}
    className="todo-card"
    {...(dragProps ?? {})}
    onClick={onCardClick}
  >
    <Stack gap="xs">
      <Group justify="space-between" align="flex-start">
        <div>
          <Text fw={600} size="sm">
            {item.title}
          </Text>
          <Text c="dimmed" size="xs" lineClamp={3}>
            {item.description}
          </Text>
        </div>
        {!hideActions && item.canManage ? (
          <Group gap={4}>
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        ) : (
          <StatusBadge status={item.status}>View only</StatusBadge>
        )}
      </Group>

      <Group gap="xs">
        {assigneeLabels.length === 0 ? (
          <Text size="xs" c="dimmed">
            No assignees
          </Text>
        ) : (
          assigneeLabels.map((assignee) => (
            <StatusBadge key={assignee} status={item.status} variant="outline">
              {assignee}
            </StatusBadge>
          ))
        )}
      </Group>
    </Stack>
  </Card>
);

type Props = Omit<SharedProps, 'hideActions' | 'style' | 'dragProps'>;

export const TodoCard = ({ item, onEdit, onDelete, assigneeLabels, ghost = false }: Props) => {
  const dragDisabled = ghost || !item.canManage;
  const sortableId = ghost ? `ghost-${item.id}` : item.id;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableId,
    disabled: dragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: ghost ? 0.4 : isDragging ? 0.6 : 1,
    cursor: ghost ? "default" : item.canManage ? "pointer" : "not-allowed",
    borderStyle: ghost ? "dashed" : undefined,
    pointerEvents: ghost ? "none" : undefined,
    visibility: isDragging && !ghost ? "hidden" : "visible",
  };

  return (
    <CardContent
      item={item}
      onEdit={onEdit}
      onDelete={onDelete}
      assigneeLabels={assigneeLabels}
      ghost={ghost}
      style={style}
      onCardClick={!ghost && item.canManage ? () => onEdit(item) : undefined}
      dragProps={
        dragDisabled
          ? {
              ref: setNodeRef,
              // Prevent 1Password/other autofill extensions from hooking onto disabled drags
              "data-1p-ignore": true,
              "data-1password-ignore": true,
            }
          : {
              ref: setNodeRef,
              ...attributes,
              ...listeners,
            }
      }
    />
  );
};

type StaticProps = Omit<SharedProps, 'dragProps'>;

export const TodoCardStatic = ({
  item,
  onEdit,
  onDelete,
  assigneeLabels,
  ghost = false,
  hideActions = false,
  style,
}: StaticProps) => {
  const staticStyle = {
    opacity: ghost ? 0.4 : 1,
    borderStyle: ghost ? 'dashed' : undefined,
    pointerEvents: ghost ? 'none' : undefined,
    ...style,
  };

  return (
    <CardContent
      item={item}
      onEdit={onEdit}
      onDelete={onDelete}
      assigneeLabels={assigneeLabels}
      ghost={ghost}
      hideActions={hideActions}
      style={staticStyle}
    />
  );
};
