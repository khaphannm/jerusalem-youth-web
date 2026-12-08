import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function ArticleNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Bài viết này có thể đã được chuyển hoặc chưa được đăng. Hãy xem thư viện bài viết để tìm thêm sự khích lệ."
        eyebrow="Bài viết"
        id="article-not-found-title"
        title="Không tìm thấy bài viết"
      >
        <div className="mt-8">
          <LinkButton href="/articles">Xem tất cả bài viết</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
