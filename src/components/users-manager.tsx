"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import type { Profile } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import {
  createUser,
  deleteUser,
  updateUser,
  type UserActionState,
} from "@/app/(app)/users/actions";
import { Badge, Button, Card, Input, Label, Select } from "@/components/ui";
import { Check, Copy, Pencil, RefreshCw, Trash2, UserPlus, X } from "lucide-react";
import { randomPassword, slugify, uniqueSlug } from "@/lib/slugify";

type UserRow = Profile & { email: string };
type Credentials = { username: string; password: string };

export function UsersManager({
  users,
  myId,
}: {
  users: UserRow[];
  myId: string;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("users.title")}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t("users.subtitle")}</p>
        </div>
        <Button type="button" onClick={() => setCreating(true)}>
          <span className="inline-flex items-center gap-2">
            <UserPlus size={15} /> {t("users.addUser")}
          </span>
        </Button>
      </div>

      {/* User list */}
      <Card className="overflow-x-auto">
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
                <td className="money px-4 py-3 text-ink-soft">@{u.username}</td>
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

      {creating && (
        <Modal
          title={
            <>
              <UserPlus size={15} /> {t("users.addUser")}
            </>
          }
          onClose={() => setCreating(false)}
        >
          <CreateUserForm
            existingUsernames={users.map((u) => u.username)}
            onCreated={(c) => {
              setCreating(false);
              setCredentials(c);
            }}
          />
        </Modal>
      )}

      {editing && (
        <Modal
          title={
            <>
              <Pencil size={14} />{" "}
              {t("users.editUser", { name: editing.full_name })}
            </>
          }
          onClose={() => setEditing(null)}
        >
          <EditUserForm
            key={editing.id}
            user={editing}
            isSelf={editing.id === myId}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {credentials && (
        <CredentialsModal
          credentials={credentials}
          onClose={() => setCredentials(null)}
        />
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);

  // Portal target only exists on the client.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg border border-line bg-surface p-5 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-ink-soft hover:bg-paper"
            title={t("users.close")}
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

function CredentialsModal({
  credentials,
  onClose,
}: {
  credentials: Credentials;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copyBoth() {
    const text = `${t("users.username")}: ${credentials.username}\n${t("users.password")}: ${credentials.password}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal title={t("users.credentialsTitle")} onClose={onClose}>
      <dl className="space-y-2 rounded-md bg-paper px-3 py-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">{t("users.username")}</dt>
          <dd className="money font-medium">{credentials.username}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">{t("users.password")}</dt>
          <dd className="money font-medium">{credentials.password}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-ink-soft">{t("users.credentialsNote")}</p>
      <Button type="button" onClick={copyBoth} className="mt-4 w-full">
        <span className="inline-flex items-center gap-2">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? t("users.copied") : t("users.copyBoth")}
        </span>
      </Button>
    </Modal>
  );
}

function CreateUserForm({
  existingUsernames,
  onCreated,
}: {
  existingUsernames: string[];
  onCreated: (c: Credentials) => void;
}) {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<
    UserActionState,
    FormData
  >(createUser, null);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  // On success the parent closes this modal and shows the credentials popup.
  useEffect(() => {
    if (state?.ok && state.credentials) onCreated(state.credentials);
  }, [state, onCreated]);

  function onNameChange(value: string) {
    setName(value);
    let slug = username;
    if (!usernameTouched) {
      const base = slugify(value);
      slug = base.length >= 3 ? uniqueSlug(base, new Set(existingUsernames)) : "";
      setUsername(slug);
    }
    if (!emailTouched) setEmail(slug ? `${slug}@noemail.invalid` : "");
    if (!passwordTouched && !password && value.trim()) setPassword(randomPassword());
  }

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <Label htmlFor="new-name">{t("users.fullName")}</Label>
        <Input
          id="new-name"
          name="full_name"
          required
          autoFocus
          placeholder="Siti Rahma"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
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
          value={username}
          onChange={(e) => {
            setUsernameTouched(true);
            setUsername(e.target.value);
            if (!emailTouched)
              setEmail(e.target.value ? `${e.target.value}@noemail.invalid` : "");
          }}
        />
      </div>
      <div>
        <Label htmlFor="new-email">{t("users.emailOptional")}</Label>
        <Input
          id="new-email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmailTouched(true);
            setEmail(e.target.value);
          }}
        />
        <p className="mt-1 text-xs text-ink-soft">{t("users.emailHelp")}</p>
      </div>
      <div>
        <Label htmlFor="new-password">{t("users.password")}</Label>
        <div className="flex gap-2">
          <Input
            id="new-password"
            name="password"
            type="text"
            required
            minLength={6}
            placeholder={t("users.passwordMin")}
            autoComplete="off"
            value={password}
            onChange={(e) => {
              setPasswordTouched(true);
              setPassword(e.target.value);
            }}
          />
          <button
            type="button"
            onClick={() => {
              setPasswordTouched(true);
              setPassword(randomPassword());
            }}
            title={t("users.regenerate")}
            className="rounded-md border border-line px-2.5 text-ink-soft hover:border-pine hover:text-pine"
          >
            <RefreshCw size={14} />
          </button>
        </div>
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

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? t("users.creating") : t("users.createUser")}
      </Button>
    </form>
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
        {isSelf && <input type="hidden" name="role" value={user.role} />}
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
        {isSelf && <input type="hidden" name="is_active" value="on" />}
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
  );
}
