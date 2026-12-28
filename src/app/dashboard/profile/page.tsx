"use client";

import { useState, useEffect, useRef } from "react";
import { UserRound, ShieldCheck, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none focus:border-green-600 dark:border-white/15";

const buttonClass =
  "rounded-xl bg-[#123B2B] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50";

export default function ProfilePage() {
  const { data, isPending, error, refetch } = authClient.useSession();
  const user = data?.user;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setPhone(user?.phone ?? "");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }, [user?.id, user?.name, user?.phone]);

  async function saveProfile() {
    if (!user || lock.current) return;

    if (name.trim().length < 2 || name.trim().length > 80) {
      toast.error("Enter a valid full name");
      return;
    }

    if (!/^(?:\+8801[3-9]\d{8}|01[3-9]\d{8})?$/.test(phone.trim())) {
      toast.error("Enter a valid Bangladesh mobile number");
      return;
    }

    lock.current = true;
    setBusy(true);

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
        phone: phone.trim(),
      });

      if (result.error) {
        throw new Error(result.error.message || "Update failed");
      }

      await refetch();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function changePassword() {
    if (!user || lock.current) return;

    if (!currentPassword ||
        newPassword.length < 8 ||
        newPassword.length > 128 ||
        !/[A-Z]/.test(newPassword) ||
        !/[a-z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword)) {
      toast.error("Use 8-128 characters with uppercase, lowercase and a number");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (newPassword === currentPassword) {
      toast.error("Choose a different password");
      return;
    }

    lock.current = true;
    setBusy(true);

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        throw new Error(result.error.message || "Password change failed");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Password changed successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Password change failed");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  if (isPending) {
    return <p role="status" className="p-6">Loading your account...</p>;
  }

  if (!user || error) {
    return (
      <div className="rounded-xl border p-6">
        <p>Account information unavailable.</p>
        <button className={buttonClass} onClick={() => void refetch()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <section className="rounded-2xl bg-[#123B2B] p-6 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C4EE91]">
          EcoLoop / Account
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/10">
            {user.image && /^https:\/\//i.test(user.image) ? (
              <img src={user.image} alt="Profile" referrerPolicy="no-referrer"
                className="h-full w-full object-cover"/>
            ) : (
              <UserRound size={36}/>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold sm:text-3xl">
              {user.name}
            </h1>
            <p className="mt-1 break-all text-sm text-green-100">
              {user.email}
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-[#C4EE91]">
              <ShieldCheck size={15}/> Customer account
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">

        <form
          onSubmit={e => {
            e.preventDefault();
            void saveProfile();
          }}
          className="space-y-5 rounded-2xl border bg-white p-5 dark:border-white/10 dark:bg-slate-900"
        >
          <h2 className="text-lg font-bold">Personal information</h2>

          <label className="block space-y-2 text-sm">
            <span>Full name</span>
            <input className={inputClass} value={name}
              autoComplete="name" maxLength={80}
              disabled={busy}
              onChange={e => setName(e.target.value)}/>
          </label>

          <label className="block space-y-2 text-sm">
            <span>Email address</span>
            <input className={inputClass} value={user.email} readOnly/>
          </label>

          <label className="block space-y-2 text-sm">
            <span>Mobile number</span>
            <input className={inputClass} type="tel"
              autoComplete="tel" maxLength={14}
              value={phone} disabled={busy}
              onChange={e => setPhone(e.target.value)}/>
          </label>

          <button className={buttonClass} disabled={busy}>
            {busy ? "Please wait..." : "Save changes"}
          </button>
        </form>

        <form
          onSubmit={e => {
            e.preventDefault();
            void changePassword();
          }}
          className="space-y-5 rounded-2xl border bg-white p-5 dark:border-white/10 dark:bg-slate-900"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <LockKeyhole size={19}/> Account security
          </h2>

          <label className="block space-y-2 text-sm">
            <span>Current password</span>
            <input className={inputClass} type="password"
              autoComplete="current-password" required
              disabled={busy} value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}/>
          </label>

          <label className="block space-y-2 text-sm">
            <span>New password</span>
            <input className={inputClass} type="password"
              autoComplete="new-password" required
              minLength={8} maxLength={128}
              disabled={busy} value={newPassword}
              onChange={e => setNewPassword(e.target.value)}/>
          </label>

          <label className="block space-y-2 text-sm">
            <span>Confirm new password</span>
            <input className={inputClass} type="password"
              autoComplete="new-password" required
              disabled={busy} value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}/>
          </label>

          <p className="text-xs leading-relaxed text-slate-500">
            Changing your password signs out other sessions.
            Google-only accounts may not have a current password.
          </p>

          <button className={buttonClass} disabled={busy}>
            {busy ? "Please wait..." : "Update password"}
          </button>
        </form>

      </div>
    </div>
  );
}
