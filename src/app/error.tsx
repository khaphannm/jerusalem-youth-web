"use client";

import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function PageError({
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Đã xảy ra sự cố khi tải trang. Bạn vui lòng thử lại, hoặc quay về trang chủ."
        eyebrow="Đã có lỗi"
        id="page-error-title"
        title="Trang này tạm thời chưa hiển thị được"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset}>Thử lại</Button>
          <LinkButton href="/" variant="outline">
            Về trang chủ
          </LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
