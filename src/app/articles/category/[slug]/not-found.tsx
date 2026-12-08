import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function ArticleCategoryNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Chuyên mục này có thể đã được chuyển hoặc không còn nữa. Hãy xem tất cả bài viết đã đăng để tiếp tục khám phá."
        eyebrow="Bài viết"
        id="category-not-found-title"
        title="Không tìm thấy chuyên mục"
      >
        <div className="mt-8">
          <LinkButton href="/articles">Xem tất cả bài viết</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
