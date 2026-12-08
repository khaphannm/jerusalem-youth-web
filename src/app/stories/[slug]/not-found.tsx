import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function StoryNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Câu chuyện này có thể đã được chuyển hoặc chưa được đăng. Hãy xem thư viện câu chuyện để tìm thêm những khoảnh khắc của Ban thanh niên."
        eyebrow="Câu chuyện"
        id="story-not-found-title"
        title="Không tìm thấy câu chuyện"
      >
        <div className="mt-8">
          <LinkButton href="/stories">Xem tất cả câu chuyện</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
