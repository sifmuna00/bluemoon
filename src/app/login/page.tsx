"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Building2, LockKeyhole, UserRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenDangNhap: form.get("tenDangNhap"),
        matKhau: form.get("matKhau"),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    router.replace("/");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-blue-50 to-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-white bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-600 text-white"><Building2 size={30} /></span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">BlueMoon</h1>
          <p className="mt-1 text-sm text-slate-500">Quản lý chung cư</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Tên đăng nhập
            <div className="mt-1 flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
              <UserRound size={18} className="text-slate-400" />
              <input name="tenDangNhap" className="w-full px-3 py-3 outline-none" placeholder="admin" required />
            </div>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Mật khẩu
            <div className="mt-1 flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
              <LockKeyhole size={18} className="text-slate-400" />
              <input name="matKhau" type="password" className="w-full px-3 py-3 outline-none" placeholder="••••••••" required />
            </div>
          </label>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <p><strong>Quản trị:</strong> admin / Admin@123</p>
          <p className="mt-1"><strong>Thu phí:</strong> thuphi / ThuPhi@123</p>
        </div>
      </div>
    </main>
  );
}
