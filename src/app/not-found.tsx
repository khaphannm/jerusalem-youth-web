import type { Metadata } from "next";

import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  description: "Không tìm thấy trang bạn yêu cầu.",
  robots: { follow: false, index: false },
  title: "Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Trang này có thể đã được chuyển hoặc đường dẫn chưa đúng. Bạn có thể quay về trang chủ hoặc tìm nội dung mình cần."
        eyebrow="Lỗi 404"
        id="not-found-title"
        title="Không tìm thấy trang"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/">Về trang chủ</LinkButton>
          <LinkButton href="/search" variant="outline">
            Tìm kiếm
          </LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
