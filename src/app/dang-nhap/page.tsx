import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OrnateFrame } from "@/components/OrnateFrame";
import { Parchment } from "@/components/Parchment";
import { SiteHeader } from "@/components/SiteHeader";
import { allowedEmailDomains, getCurrentUser } from "@/server/auth";
import { GoogleSignIn } from "./GoogleSignIn";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function SignInPage() {
  if (await getCurrentUser()) redirect("/ho-so");
  const domains = allowedEmailDomains();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-12">
        <h1 className="title-page">
          Vào <em>phiên chợ</em>
        </h1>
        <OrnateFrame>
          <Parchment edge="clean" className="flex flex-col gap-5">
            <p>Đăng nhập để đăng bán, giữ sách và nhận báo khi có cuốn bạn cần.</p>
            {domains.length > 0 && (
              <p>
                Chỉ nhận email <strong className="font-extrabold">{domains.map((domain) => `@${domain}`).join(", ")}</strong>.
              </p>
            )}
            <GoogleSignIn />
          </Parchment>
        </OrnateFrame>
      </main>
    </>
  );
}
