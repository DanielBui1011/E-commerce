"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { WaxButton } from "@/components/WaxButton";
import { profileSchema, type Profile, type ProfileInput } from "@/lib/schemas/profile";
import { saveProfile } from "./actions";

type FieldProps = ComponentProps<"input"> & { id: string; label: string; hint?: string; error?: string };

function Field({ id, label, hint, error, ...input }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-extrabold">
        {label}
      </label>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      <input
        {...input}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className="min-h-12 w-full rounded-sm border-2 border-ink bg-vellum px-3 text-lg text-ink aria-invalid:border-wax"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="font-extrabold text-wax">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProfileForm({ defaultValues }: { defaultValues: ProfileInput }) {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput, unknown, Profile>({ resolver: zodResolver(profileSchema), defaultValues });

  // register không ghi giá trị vào HTML từ server, thiếu defaultValue thì ô bị trống cho tới khi hydrate xong
  const field = (name: keyof ProfileInput) => ({ ...register(name), defaultValue: defaultValues[name] });

  const onSubmit = handleSubmit(
    async (values) => {
      setResult(null);
      try {
        const saved = await saveProfile(values);
        if (saved.ok) reset(values);
        setResult(saved.ok ? { ok: true, message: "Đã lưu hồ sơ." } : saved);
      } catch {
        setResult({ ok: false, message: "Chưa lưu được. Kiểm tra mạng rồi thử lại." });
      }
    },
    () => setResult(null),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Field id="cohort" label="Khóa (không bắt buộc)" placeholder="K63" error={errors.cohort?.message} {...field("cohort")} />
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-2 text-xl font-extrabold">Thông tin liên hệ</legend>
        <p>Chỉ người mua hoặc người bán trong đơn đã được duyệt mới thấy. Cần ít nhất một số.</p>
        <Field id="phone" label="Số điện thoại" type="tel" autoComplete="tel" error={errors.phone?.message} {...field("phone")} />
        <Field id="zalo" label="Số Zalo" type="tel" error={errors.zalo?.message} {...field("zalo")} />
      </fieldset>
      <WaxButton type="submit" pending={isSubmitting} pendingLabel="Đang lưu…">
        Lưu hồ sơ
      </WaxButton>
      <p role="status" className={`font-extrabold empty:hidden ${result?.ok ? "text-verdigris" : "text-wax"}`}>
        {result?.message}
      </p>
    </form>
  );
}
