import { Badge, type BadgeProps } from '@mantine/core';
import { type TodoStatus } from '../api/types';
import { type ComponentPropsWithoutRef } from 'react';

type Props = BadgeProps &
  ComponentPropsWithoutRef<'div'> & {
    status: TodoStatus;
  };

const colorMap: Record<TodoStatus, string> = {
  BACKLOG: 'gray',
  ACTIVE: 'blue',
  DONE: 'green',
};

export const StatusBadge = ({ status, children, ...rest }: Props) => (
  <Badge color={colorMap[status]} variant="light" {...rest}>
    {children}
  </Badge>
);
