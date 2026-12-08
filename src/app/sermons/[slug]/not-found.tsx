import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function SermonNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Bài giảng này có thể đã được chuyển hoặc chưa được đăng. Hãy xem thư viện bài giảng để tìm một sứ điệp khác."
        eyebrow="Bài giảng"
        id="sermon-not-found-title"
        title="Không tìm thấy bài giảng"
      >
        <div className="mt-8">
          <LinkButton href="/sermons">Xem tất cả bài giảng</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
