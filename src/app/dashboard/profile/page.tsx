"use client";

import { useState, useEffect } from "react";
import { UserRound, ShieldCheck, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data, isPending, error, refetch } = authClient.useSession();

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const user = data?.user;

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  async function saveProfile() {
    if (!user) {
      toast.error("An authenticated session is required.");
      return;
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
      toast.error("Enter a name between 2 and 80 characters.");
      return;
    }

    setSaving(true);

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
      });

      if (result.error) {
        toast.error(result.error.message || "Profile update failed.");
        return;
      }

      await refetch();
      toast.success("Profile updated successfully.");
    } catch {
      toast.error("Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div>
        <h2 className="text-3xl font-bold">My Profile</h2>
        <p className="mt-2 text-slate-500">
          Manage your personal information.
        </p>
      </div>

      <section className="overflow-hidden rounded-3xl border bg-white">
        <div className="h-32 bg-[#14532d]" />

        <div className="p-7">
          <div className="-mt-16 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-green-100 text-green-900">
            <UserRound size={40} />
          </div>

          <h3 className="mt-4 text-2xl font-bold">
            {user?.name || "Customer Profile"}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-green-800">
            <ShieldCheck size={17} />
            Customer workspace
          </div>

          {isPending && (
            <p className="mt-5 text-sm text-slate-500">
              Loading account information...
            </p>
          )}

          {!isPending && (!user || error) && (
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              Account information is unavailable in this session.
            </p>
          )}

          <form
            onSubmit={e => {
              e.preventDefault();
              void saveProfile();
            }}
            className="mt-8 space-y-6"
          >

            <div>
              <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold">
                Full name
              </label>

              <input
                id="profile-name"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={!user}
                maxLength={80}
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold">
                Email address
              </label>

              <input
                id="profile-email"
                value={user?.email || ""}
                readOnly
                className="w-full rounded-xl border bg-slate-50 px-4 py-3 text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="profile-role" className="mb-2 block text-sm font-semibold">
                Workspace role
              </label>

              <input
                id="profile-role"
                value="Customer"
                readOnly
                className="w-full rounded-xl border bg-slate-50 px-4 py-3 text-slate-500"
              />
            </div>

            <button
              disabled={saving || !user || isPending}
              className="inline-flex items-center gap-3 rounded-xl bg-[#14532d] px-7 py-3.5 font-semibold text-white disabled:opacity-50"
            >
              {saving && <LoaderCircle size={18} className="animate-spin" />}
              Save Changes
            </button>

          </form>
        </div>
      </section>
    </div>
  );
}
