import { MultiSelect, type MultiSelectProps } from '@mantine/core';
import { useMemo } from 'react';
import { useUsersQuery } from '../api/hooks';

type Props = Omit<MultiSelectProps, 'data' | 'label'> & {
  label?: string;
};

export const AssigneeSelector = ({ label = 'Assignees', ...rest }: Props) => {
  const { data: users, isLoading } = useUsersQuery();

  const options = useMemo(
    () =>
      users?.map((user) => ({
        value: user.uid,
        label: user.displayName || user.email,
      })) ?? [],
    [users],
  );

  return (
    <MultiSelect
      searchable
      data={options}
      label={label}
      placeholder="Select assignees"
      nothingFoundMessage="No teammates"
      disabled={isLoading}
      {...rest}
    />
  );
};
