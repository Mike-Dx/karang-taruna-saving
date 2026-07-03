"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import type { Profile, Role } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";
import {
  createUser,
  deleteUser,
  updateUser,
  type UserActionState,
} from "@/app/(app)/users/actions";
import { Badge, Button, Card, Input, Label, Select } from "@/components/ui";
import { Pencil, Trash2, UserPlus, X } from "lucide-react";

type UserRow = Profile & { email: string };

export function UsersManager({
  users,
  myId,
}: {
  users: UserRow[];
  myId: string;
}) {
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(user: UserRow) {
    if (!confirm(`Delete ${user.full_name}? This removes their login.`)) return;
    startTransition(async () => {
      const res = await deleteUser(user.id);
      if (res.error) alert(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Add group members and control who can record deposits.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* User list */}
        <Card className="self-start overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="ledger-row bg-paper/60 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="ledger-row hover:bg-pine-soft/30">
                  <td className="px-4 py-3 font-medium">
                    {u.full_name}
                    {u.id === myId && (
                      <span className="ml-2 text-xs text-ink-soft">(you)</span>
                    )}
                  </td>
                  <td className="money px-4 py-3 text-ink-soft">
                    @{u.username}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === "member" ? "neutral" : "pine"}>
                      {ROLE_LABELS[u.role]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.is_active ? "pine" : "danger"}>
                      {u.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditing(u)}
                        className="rounded p-1.5 text-ink-soft hover:bg-pine-soft hover:text-pine"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      {u.id !== myId && (
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={isPending}
                          className="rounded p-1.5 text-ink-soft hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Create / edit panel */}
        {editing ? (
          <EditUserForm
            key={editing.id}
            user={editing}
            isSelf={editing.id === myId}
            onClose={() => setEditing(null)}
          />
        ) : (
          <CreateUserForm />
        )}
      </div>
    </div>
  );
}

function CreateUserForm() {
  const [state, formAction, pending] = useActionState<
    UserActionState,
    FormData
  >(createUser, null);

  return (
    <Card className="self-start p-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">
        <UserPlus size={15} /> Add user
      </h2>
      {/* key resets the form after a successful create */}
      <form action={formAction} key={state?.ok ? Date.now() : "form"} className="space-y-3">
        <div>
          <Label htmlFor="new-name">Full name</Label>
          <Input id="new-name" name="full_name" required placeholder="Siti Rahma" />
        </div>
        <div>
          <Label htmlFor="new-username">Username</Label>
          <Input
            id="new-username"
            name="username"
            required
            placeholder="siti.rahma"
            pattern="[a-z0-9_.]+"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
        <div>
          <Label htmlFor="new-email">Email (optional)</Label>
          <Input id="new-email" name="email" type="email" />
          <p className="mt-1 text-xs text-ink-soft">
            The member signs in with their username, not email. Leave blank and
            we&rsquo;ll generate a placeholder — password resets are done here,
            not by email.
          </p>
        </div>
        <div>
          <Label htmlFor="new-password">Password</Label>
          <Input
            id="new-password"
            name="password"
            type="text"
            required
            minLength={6}
            placeholder="At least 6 characters"
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="new-role">Role</Label>
          <Select id="new-role" name="role" defaultValue="member">
            <option value="member">Member — sees only their own savings</option>
            <option value="admin">Admin — records deposits for everyone</option>
            <option value="superadmin">Superadmin — admin + manages users</option>
          </Select>
        </div>

        {state?.error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="rounded-md bg-pine-soft px-3 py-2 text-xs text-pine-dark">
            User created. Share the username and password with them.
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Creating…" : "Create user"}
        </Button>
      </form>
    </Card>
  );
}

function EditUserForm({
  user,
  isSelf,
  onClose,
}: {
  user: UserRow;
  isSelf: boolean;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    UserActionState,
    FormData
  >(updateUser, null);

  useEffect(() => {
    if (state?.ok) onClose();
  }, [state, onClose]);

  return (
    <Card className="self-start p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">
          <Pencil size={14} /> Edit {user.full_name}
        </h2>
        <button
          onClick={onClose}
          className="rounded p-1 text-ink-soft hover:bg-paper"
          title="Close"
        >
          <X size={16} />
        </button>
      </div>

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="id" value={user.id} />
        <div>
          <Label htmlFor="edit-name">Full name</Label>
          <Input
            id="edit-name"
            name="full_name"
            required
            defaultValue={user.full_name}
          />
        </div>
        <div>
          <Label htmlFor="edit-username">Username</Label>
          <Input
            id="edit-username"
            name="username"
            required
            pattern="[a-z0-9_.]+"
            autoCapitalize="off"
            autoCorrect="off"
            defaultValue={user.username}
          />
        </div>
        <div>
          <Label htmlFor="edit-role">Role</Label>
          <Select
            id="edit-role"
            name="role"
            defaultValue={user.role}
            disabled={isSelf}
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
            <option value="superadmin">Superadmin</option>
          </Select>
          {isSelf && (
            <input type="hidden" name="role" value={user.role} />
          )}
        </div>
        <div>
          <Label htmlFor="edit-password">New password (optional)</Label>
          <Input
            id="edit-password"
            name="password"
            type="text"
            minLength={6}
            placeholder="Leave blank to keep current"
            autoComplete="off"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={user.is_active}
            disabled={isSelf}
            className="h-4 w-4 accent-pine"
          />
          Active — can sign in
          {isSelf && (
            <input type="hidden" name="is_active" value="on" />
          )}
        </label>

        {state?.error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}
