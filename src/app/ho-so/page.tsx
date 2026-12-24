import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { OrnateFrame } from "@/components/OrnateFrame";
import { Parchment } from "@/components/Parchment";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/server/auth";
import { getMyContact } from "@/server/profile";
import { ProfileForm } from "./ProfileForm";
import { SignOutButton } from "./SignOutButton";

export const metadata: Metadata = { title: "Hồ sơ" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap");
  const contact = await getMyContact();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-12">
        <h1 className="title-page">
          Hồ sơ <em>của bạn</em>
        </h1>
        <div className="flex items-center gap-4">
          {user.photoURL && (
            <Image
              src={user.photoURL}
              alt=""
              width={64}
              height={64}
              unoptimized
              referrerPolicy="no-referrer"
              className="size-16 shrink-0 rounded-full border-2 border-brass"
            />
          )}
          <p className="min-w-0 text-2xl font-extrabold break-words">{user.displayName}</p>
        </div>
        <OrnateFrame variant="simple">
          <Parchment edge="clean">
            <ProfileForm defaultValues={{ cohort: user.cohort, ...contact }} />
          </Parchment>
        </OrnateFrame>
        <SignOutButton />
      </main>
    </>
  );
}
