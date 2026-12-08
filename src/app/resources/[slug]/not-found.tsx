import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function ResourceNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Tài liệu này có thể đã được chuyển hoặc chưa được đăng. Hãy xem thư viện tài liệu để tìm một hướng dẫn hữu ích khác."
        eyebrow="Tài liệu"
        id="resource-not-found-title"
        title="Không tìm thấy tài liệu"
      >
        <div className="mt-8">
          <LinkButton href="/resources">Xem tất cả tài liệu</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
