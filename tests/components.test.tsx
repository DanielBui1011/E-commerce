// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BookSpine } from "@/components/BookSpine";
import { GemRating } from "@/components/GemRating";
import { WaxButton } from "@/components/WaxButton";
import { spineLook } from "@/lib/spine";

afterEach(cleanup);

describe("GemRating", () => {
  it("luôn ghi tình trạng bằng chữ", () => {
    render(<GemRating value={3} />);
    expect(screen.getByText("Khá (3/5)")).toBeTruthy();
  });
});

describe("WaxButton", () => {
  it("khi đang gửi thì khóa nút và đổi chữ", () => {
    const onClick = vi.fn();
    render(
      <WaxButton pending onClick={onClick}>
        Giữ sách
      </WaxButton>,
    );
    const button = screen.getByRole("button", { name: "Đang xử lý…" });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("mặc định không gửi form", () => {
    render(<WaxButton>Giữ sách</WaxButton>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });
});

describe("BookSpine", () => {
  it("dẫn tới trang môn", () => {
    render(<BookSpine code="KT01" name="Kinh tế vi mô" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/mon/KT01");
  });

  it("cùng mã môn luôn ra cùng dáng, kệ có nhiều màu và chiều cao", () => {
    expect(spineLook("KT01")).toEqual(spineLook("KT01"));
    const looks = ["KT01", "KT02", "KT03", "KD01", "KD02", "KD03", "KD04", "TM01", "TM02", "TC01", "TC02", "LU01"].map(spineLook);
    expect(new Set(looks.map((look) => look.tone)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(looks.map((look) => look.height)).size).toBeGreaterThanOrEqual(4);
  });
});
