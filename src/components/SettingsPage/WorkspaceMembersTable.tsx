/* eslint-disable i18next/no-literal-string */
import { Button, Select, Table } from "@mantine/core";
import type {
  WorkspaceMembership,
  WorkspaceMembershipRole,
} from "../../workspaceAccessTypes";

const roleOptions = ["owner", "member"] as const;

type WorkspaceMembersTableProps = {
  memberships: WorkspaceMembership[];
  isSaving: boolean;
  onChangeRole: (userId: string, role: WorkspaceMembershipRole) => void;
  onRemove: (userId: string) => void;
};

export function WorkspaceMembersTable({
  memberships,
  isSaving,
  onChangeRole,
  onRemove,
}: WorkspaceMembersTableProps) {
  return (
    <Table highlightOnHover withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th scope="col">User ID</Table.Th>
          <Table.Th scope="col">Role</Table.Th>
          <Table.Th scope="col">Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {memberships.map((membership) => (
          <Table.Tr key={membership.user_id}>
            <Table.Td>{membership.user_id}</Table.Td>
            <Table.Td>
              <Select
                aria-label={`Role for ${membership.user_id}`}
                data={roleOptions}
                disabled={isSaving}
                value={membership.role}
                onChange={(value) =>
                  value &&
                  onChangeRole(
                    membership.user_id,
                    value as WorkspaceMembershipRole,
                  )
                }
              />
            </Table.Td>
            <Table.Td>
              <Button
                color="red.9"
                disabled={isSaving}
                size="xs"
                variant="filled"
                onClick={() => onRemove(membership.user_id)}
              >
                Remove
              </Button>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
