import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PostList } from '@/components/posts/post-list';
import { PostRow } from '@/components/posts/post-row';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { usePageTitle } from '@/hooks/use-page-title';
import { useDeletePost, usePosts } from '@/hooks/use-posts';
import type { Post } from '@/types';

export default function MyPage() {
  usePageTitle('マイページ');
  const { user } = useAuth();
  const mine = usePosts({ author_id: user?.id, sort: 'new' }, !!user);
  const supported = usePosts({ supported_by: user?.id, sort: 'new' }, !!user);
  const [deleting, setDeleting] = useState<Post | null>(null);
  if (!user) return null;

  return (
    <div className="container max-w-3xl pt-8 sm:pt-12">
      <h1 className="text-2xl font-black sm:text-3xl">{user.display_name}さんのマイページ</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {user.email}　{user.role === 'business' ? '事業者' : '一般ユーザー'}
      </p>
      <Tabs defaultValue="mine" className="mt-6">
        <TabsList>
          <TabsTrigger value="mine">自分の投稿（{mine.data?.length ?? 0}）</TabsTrigger>
          <TabsTrigger value="supported">賛同した投稿（{supported.data?.length ?? 0}）</TabsTrigger>
        </TabsList>
        <TabsContent value="mine" className="rounded-b-lg border border-t-0 bg-card">
          {mine.data?.length ? (
            <ul className="divide-y">
              {mine.data.map((post) => (
                <li key={post.id} className="flex items-center">
                  <PostRow post={post} className="min-w-0 flex-1" />
                  <Button variant="ghost" size="icon" className="mr-2" aria-label={`「${post.title}」を削除`} onClick={() => setDeleting(post)}>
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <PostList
              query={mine}
              empty={
                <div className="space-y-3">
                  <p>まだ投稿していません。街に足りないと思うものを書いてみましょう。</p>
                  <Button asChild><Link to="/posts/new">欲しいお店を投稿する</Link></Button>
                </div>
              }
            />
          )}
        </TabsContent>
        <TabsContent value="supported" className="rounded-b-lg border border-t-0 bg-card">
          <PostList
            query={supported}
            empty={
              <div className="space-y-3">
                <p>賛同した投稿はまだありません。</p>
                <Button asChild variant="outline"><Link to="/map">地図で探す</Link></Button>
              </div>
            }
          />
        </TabsContent>
      </Tabs>
      <DeleteDialog post={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

function DeleteDialog({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const remove = useDeletePost();
  const handleDelete = () => {
    if (!post) return;
    remove.mutate(post.id, {
      onSuccess: () => {
        toast('投稿を削除しました');
        onClose();
      },
      onError: () => toast.error('削除できませんでした。もう一度お試しください。'),
    });
  };
  return (
    <Dialog open={!!post} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>「{post?.title}」を削除しますか？</DialogTitle>
          <DialogDescription>集まった賛同とひとことも消えます。元には戻せません。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>やめる</Button>
          <Button variant="destructive" onClick={handleDelete} disabled={remove.isPending}>投稿を削除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
