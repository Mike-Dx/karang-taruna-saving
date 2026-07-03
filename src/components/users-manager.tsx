"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import type { Profile, Role } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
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
  const { t } = useI18n();
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(user: UserRow) {
    if (!confirm(t("users.deleteConfirm", { name: user.full_name }))) return;
    startTransition(async () => {
      const res = await deleteUser(user.id);
      if (res.error) alert(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("users.title")}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t("users.subtitle")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* User list */}
        <Card className="self-start overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="ledger-row bg-paper/60 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t("users.colName")}</th>
                <th className="px-4 py-3">{t("users.colUsername")}</th>
                <th className="px-4 py-3">{t("users.colEmail")}</th>
                <th className="px-4 py-3">{t("users.colRole")}</th>
                <th className="px-4 py-3">{t("users.colStatus")}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="ledger-row hover:bg-pine-soft/30">
                  <td className="px-4 py-3 font-medium">
                    {u.full_name}
                    {u.id === myId && (
                      <span className="ml-2 text-xs text-ink-soft">
                        {t("users.you")}
                      </span>
                    )}
                  </td>
                  <td className="money px-4 py-3 text-ink-soft">
                    @{u.username}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === "member" ? "neutral" : "pine"}>
                      {t(`role.${u.role}`)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.is_active ? "pine" : "danger"}>
                      {u.is_active ? t("users.active") : t("users.inactive")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditing(u)}
                        className="rounded p-1.5 text-ink-soft hover:bg-pine-soft hover:text-pine"
                        title={t("users.edit")}
                      >
                        <Pencil size={14} />
                      </button>
                      {u.id !== myId && (
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={isPending}
                          className="rounded p-1.5 text-ink-soft hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                          title={t("users.delete")}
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
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<
    UserActionState,
    FormData
  >(createUser, null);

  return (
    <Card className="self-start p-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">
        <UserPlus size={15} /> {t("users.addUser")}
      </h2>
      {/* key resets the form after a successful create */}
      <form action={formAction} key={state?.ok ? Date.now() : "form"} className="space-y-3">
        <div>
          <Label htmlFor="new-name">{t("users.fullName")}</Label>
          <Input id="new-name" name="full_name" required placeholder="Siti Rahma" />
        </div>
        <div>
          <Label htmlFor="new-username">{t("users.username")}</Label>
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
          <Label htmlFor="new-email">{t("users.emailOptional")}</Label>
          <Input id="new-email" name="email" type="email" />
          <p className="mt-1 text-xs text-ink-soft">{t("users.emailHelp")}</p>
        </div>
        <div>
          <Label htmlFor="new-password">{t("users.password")}</Label>
          <Input
            id="new-password"
            name="password"
            type="text"
            required
            minLength={6}
            placeholder={t("users.passwordMin")}
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="new-role">{t("users.role")}</Label>
          <Select id="new-role" name="role" defaultValue="member">
            <option value="member">{t("users.roleMemberOpt")}</option>
            <option value="admin">{t("users.roleAdminOpt")}</option>
            <option value="superadmin">{t("users.roleSuperadminOpt")}</option>
          </Select>
        </div>

        {state?.error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="rounded-md bg-pine-soft px-3 py-2 text-xs text-pine-dark">
            {t("users.created")}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? t("users.creating") : t("users.createUser")}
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
  const { t } = useI18n();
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
          <Pencil size={14} /> {t("users.editUser", { name: user.full_name })}
        </h2>
        <button
          onClick={onClose}
          className="rounded p-1 text-ink-soft hover:bg-paper"
          title={t("users.close")}
        >
          <X size={16} />
        </button>
      </div>

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="id" value={user.id} />
        <div>
          <Label htmlFor="edit-name">{t("users.fullName")}</Label>
          <Input
            id="edit-name"
            name="full_name"
            required
            defaultValue={user.full_name}
          />
        </div>
        <div>
          <Label htmlFor="edit-username">{t("users.username")}</Label>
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
          <Label htmlFor="edit-role">{t("users.role")}</Label>
          <Select
            id="edit-role"
            name="role"
            defaultValue={user.role}
            disabled={isSelf}
          >
            <option value="member">{t("role.member")}</option>
            <option value="admin">{t("role.admin")}</option>
            <option value="superadmin">{t("role.superadmin")}</option>
          </Select>
          {isSelf && (
            <input type="hidden" name="role" value={user.role} />
          )}
        </div>
        <div>
          <Label htmlFor="edit-password">{t("users.newPasswordOptional")}</Label>
          <Input
            id="edit-password"
            name="password"
            type="text"
            minLength={6}
            placeholder={t("users.keepCurrent")}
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
          {t("users.activeCanSignIn")}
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
          {pending ? t("users.saving") : t("users.saveChanges")}
        </Button>
      </form>
    </Card>
  );
}
