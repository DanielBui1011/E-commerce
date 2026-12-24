import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BookSpine } from "@/components/BookSpine";
import { GemRating } from "@/components/GemRating";
import { OrnateFrame } from "@/components/OrnateFrame";
import { Parchment } from "@/components/Parchment";
import { WaxButton } from "@/components/WaxButton";
import type { Condition } from "@/lib/condition";

export const metadata: Metadata = {
  title: "Bảng mẫu giao diện",
  robots: { index: false, follow: false },
};

const TEST_STRING = "Nguyễn Thưởng, Kỹ thuật Nghiệp vụ, Ưu đãi, Đường";

const ALPHABET = [
  "a à á ả ã ạ ă ằ ắ ẳ ẵ ặ â ầ ấ ẩ ẫ ậ",
  "e è é ẻ ẽ ẹ ê ề ế ể ễ ệ i ì í ỉ ĩ ị",
  "o ò ó ỏ õ ọ ô ồ ố ổ ỗ ộ ơ ờ ớ ở ỡ ợ",
  "u ù ú ủ ũ ụ ư ừ ứ ử ữ ự y ỳ ý ỷ ỹ ỵ đ",
  "À Á Ả Ã Ạ Ằ Ắ Ẳ Ẵ Ặ Ầ Ấ Ẩ Ẫ Ậ Ề Ế Ể Ễ Ệ",
  "Ồ Ố Ổ Ỗ Ộ Ờ Ớ Ở Ỡ Ợ Ừ Ứ Ử Ữ Ự Ỳ Ý Ỷ Ỹ Ỵ Đ",
];

const SWATCHES = [
  { name: "night", use: "Nền chính", className: "bg-night text-parchment" },
  { name: "leather", use: "Điều hướng, khung", className: "bg-leather text-parchment" },
  { name: "parchment", use: "Mặt thẻ", className: "bg-parchment text-ink" },
  { name: "vellum", use: "Ô nhập liệu", className: "bg-vellum text-ink" },
  { name: "ink", use: "Chữ trên giấy", className: "bg-ink text-parchment" },
  { name: "wax", use: "Hành động chính", className: "bg-wax text-vellum" },
  { name: "brass", use: "Viền, chữ nhấn", className: "bg-brass text-ink" },
  { name: "verdigris", use: "Thành công", className: "bg-verdigris text-parchment" },
];

// Dữ liệu mẫu, trích từ data/courses.csv
const COURSES = [
  { code: "KT01", name: "Kinh tế vi mô" },
  { code: "KT03", name: "Kinh tế lượng" },
  { code: "KD02", name: "Marketing căn bản" },
  { code: "KD03", name: "Thương mại điện tử" },
  { code: "KD04", name: "Quản trị chuỗi cung ứng" },
  { code: "TM01", name: "Giao dịch thương mại quốc tế" },
  { code: "TM02", name: "Logistics và vận tải quốc tế" },
  { code: "TC01", name: "Nguyên lý kế toán" },
  { code: "LU01", name: "Pháp luật đại cương" },
];

const CONDITIONS: Condition[] = [5, 4, 3, 2, 1];

function Section({ id, title, accent, children }: { id: string; title: string; accent: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-6">
      <h2 id={`${id}-title`} className="title-section">
        {title} <em>{accent}</em>
      </h2>
      {children}
    </section>
  );
}

export default function KitchenSinkPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_KITCHEN_SINK !== "true") {
    notFound();
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-20 px-5 py-14 md:px-10 md:py-20">
      <header className="flex flex-col gap-4">
        <h1 className="title-page">
          Bảng mẫu <em>giao diện</em>
        </h1>
        <p className="max-w-prose text-xl">Mọi component nền ở một chỗ, để soát màu, chữ và dấu tiếng Việt.</p>
      </header>

      <Section id="chu" title="Chữ" accent="và dấu">
        <Parchment className="flex flex-col gap-8 md:p-10">
          <div className="flex flex-col gap-3">
            <h3 className="font-extrabold">Grenze Gotisch, độ đậm 900, 500 và 200</h3>
            <p className="font-display text-[2rem] leading-tight font-black md:text-5xl">{TEST_STRING}</p>
            <p className="font-display text-[2rem] leading-tight font-medium md:text-5xl">{TEST_STRING}</p>
            <p className="font-display text-[2rem] leading-tight font-extralight md:text-5xl">{TEST_STRING}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-extrabold">Alegreya, độ đậm 400 và 800</h3>
            <p>{TEST_STRING}</p>
            <p className="font-extrabold">{TEST_STRING}</p>
            <p className="price text-4xl">45.000đ</p>
          </div>
          <div className="flex flex-col gap-6">
            <h3 className="font-extrabold">Đủ bảng chữ có dấu</h3>
            <div className="font-display text-[1.75rem] leading-normal">
              {ALPHABET.map((row) => (
                <p key={row}>{row}</p>
              ))}
            </div>
            <div className="text-xl">
              {ALPHABET.map((row) => (
                <p key={row}>{row}</p>
              ))}
            </div>
          </div>
        </Parchment>
      </Section>

      <Section id="mau" title="Màu" accent="chủ đạo">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SWATCHES.map(({ name, use, className }) => (
            <li key={name} className={`flex min-h-28 flex-col justify-end border border-brass p-3 ${className}`}>
              <span className="text-xl font-extrabold">{name}</span>
              <span>{use}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="giay" title="Giấy da" accent="Parchment">
        <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
          <Parchment className="md:p-9">
            <h3 className="text-2xl font-extrabold">Mép xơ</h3>
            <p>Dùng cho thẻ nổi bật, trang sách, tờ cáo thị. Mép giấy được làm xơ bằng bộ lọc SVG, chữ bên trong không bị méo.</p>
          </Parchment>
          <Parchment edge="clean">
            <h3 className="text-2xl font-extrabold">Mép gọn</h3>
            <p>Dùng cho danh sách nhiều thẻ, nhẹ hơn khi cuộn trên điện thoại.</p>
          </Parchment>
        </div>
      </Section>

      <Section id="khung" title="Khung" accent="OrnateFrame">
        <div className="grid items-start gap-10 md:grid-cols-[3fr_2fr]">
          <OrnateFrame>
            <Parchment edge="clean" className="flex flex-col items-start gap-4 px-8 py-10">
              <h3 className="text-2xl font-extrabold">Giáo trình Thương mại điện tử</h3>
              <GemRating value={4} />
              <p className="price text-4xl">69.000đ</p>
            </Parchment>
          </OrnateFrame>
          <OrnateFrame variant="simple">
            <Parchment edge="clean">
              <h3 className="text-xl font-extrabold">Khung đơn giản</h3>
              <p>Dùng trong danh sách.</p>
            </Parchment>
          </OrnateFrame>
          <OrnateFrame className="md:col-span-2">
            <p className="px-6 py-8 text-center text-xl">Khung cầu kỳ đặt thẳng trên nền da, không có giấy.</p>
          </OrnateFrame>
        </div>
      </Section>

      <Section id="nut" title="Nút sáp" accent="WaxButton">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-wrap items-center gap-5">
            <WaxButton>Giữ sách</WaxButton>
            <WaxButton variant="leather">Xem tin khác</WaxButton>
            <WaxButton disabled>Đã có người giữ</WaxButton>
            <WaxButton pending>Giữ sách</WaxButton>
          </div>
          <Parchment className="flex flex-wrap items-center gap-5">
            <WaxButton>Đăng tin cần mua</WaxButton>
            <WaxButton variant="leather">Để sau</WaxButton>
            <WaxButton disabled>Đã gửi yêu cầu</WaxButton>
          </Parchment>
        </div>
      </Section>

      <Section id="ngoc" title="Ngọc tình trạng" accent="GemRating">
        <div className="grid gap-8 md:grid-cols-2">
          <ul className="flex flex-col gap-3">
            {CONDITIONS.map((value) => (
              <li key={value}>
                <GemRating value={value} />
              </li>
            ))}
          </ul>
          <Parchment>
            <ul className="flex flex-col gap-3">
              {CONDITIONS.map((value) => (
                <li key={value}>
                  <GemRating value={value} />
                </li>
              ))}
            </ul>
          </Parchment>
        </div>
      </Section>

      <Section id="gay-sach" title="Gáy sách" accent="BookSpine">
        <div className="-mx-5 overflow-x-auto px-5 pt-14 md:mx-0 md:px-0">
          <div className="flex w-max min-w-full items-end gap-1.5 border-b-[14px] border-leather px-3">
            {COURSES.map((course) => (
              <BookSpine key={course.code} {...course} href="#gay-sach" />
            ))}
          </div>
        </div>
      </Section>
    </main>
  );
}
