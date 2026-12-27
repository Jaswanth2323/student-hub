import { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Plus, Flag, Database, Send, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { PageHeader, EmptyState } from '../components/ui/Common';
import { Modal } from '../components/ui/Modal';
import { formatRelativeTime } from '../lib/utils';
import type { CommunityPost, CommunityComment } from '../types';

const POST_CATEGORIES: CommunityPost['category'][] = [
  'General',
  'Doubt Q&A',
  'Programming',
  'UPSC',
  'Placements',
  'Study Group',
  'Resources',
];

export function CommunityPage() {
  const { user, workspace, syncStatus } = useApp();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [activePost, setActivePost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);
  const [reportReason, setReportReason] = useState('');

  // Create post fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CommunityPost['category']>('Doubt Q&A');
  const [body, setBody] = useState('');

  const canUseDb = Boolean(user && supabase && syncStatus === 'synced-v2');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    if (!canUseDb || !supabase) {
      setPosts([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('community_posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && data) {
      setPosts(data as CommunityPost[]);
    }
    setLoading(false);
  }, [canUseDb]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const openComments = async (post: CommunityPost) => {
    setActivePost(post);
    if (!canUseDb || !supabase) return;
    const { data } = await supabase
      .from('community_comments')
      .select('*')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true });
    setComments((data ?? []) as CommunityComment[]);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseDb || !supabase || !user) return;
    if (title.trim().length < 3 || body.trim().length < 5) {
      showToast('Please enter a descriptive title and message.', 'error');
      return;
    }
    const { error } = await supabase.from('community_posts').insert({
      author_id: user.id,
      author_name: workspace.profile.full_name || 'Student',
      author_role: workspace.profile.education_level,
      category,
      title: title.trim(),
      body: body.trim(),
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTitle('');
    setBody('');
    setCreateOpen(false);
    showToast('Discussion published to Student Community!', 'success');
    void loadPosts();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !canUseDb || !supabase || !user || !commentText.trim()) return;
    const { error } = await supabase.from('community_comments').insert({
      post_id: activePost.id,
      author_id: user.id,
      author_name: workspace.profile.full_name || 'Student',
      body: commentText.trim(),
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setCommentText('');
    void openComments(activePost);
  };

  const handleDeletePost = async (postId: string) => {
    if (!canUseDb || !supabase || !user) return;
    await supabase.from('community_posts').delete().eq('id', postId).eq('author_id', user.id);
    showToast('Post deleted.', 'info');
    void loadPosts();
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || !canUseDb || !supabase || !user || reportReason.trim().length < 3) return;
    await supabase.from('content_reports').insert({
      reporter_id: user.id,
      target_type: 'post',
      target_id: reportTarget.id,
      reason: reportReason.trim(),
    });
    setReportTarget(null);
    setReportReason('');
    showToast('Report submitted for moderation review.', 'success');
  };

  const visiblePosts = posts.filter((p) => categoryFilter === 'All' || p.category === categoryFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Community"
        title="Student Community"
        subtitle="Ask subject doubts, share genuine study resources, join study groups, and report inappropriate content."
        actions={
          <button
            type="button"
            disabled={!canUseDb}
            onClick={() => setCreateOpen(true)}
            className="sh-btn-primary"
          >
            <Plus className="h-4 w-4" />
            New Discussion
          </button>
        }
      />

      {!canUseDb && (
        <div
          className="flex items-start gap-3 rounded-2xl border p-4 text-xs text-[var(--text-secondary)]"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
        >
          <Database className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <div className="text-sm font-semibold text-[var(--text)]">
              Live Supabase Community Requires Sign-In &amp; Schema Migration
            </div>
            <p className="mt-1">
              Student Hub intentionally does not populate fake community posts pretending to be real students. Sign in with a verified Supabase account and run{' '}
              <code>supabase/migrations/20261227000001_student_hub_schema.sql</code> in Supabase SQL Editor to enable real authenticated posts, comments, and moderation reports.
            </p>
          </div>
        </div>
      )}

      {/* Filter pills */}
      <div className="h-scroll-strip">
        {['All', ...POST_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: categoryFilter === cat ? 'var(--accent)' : 'var(--border)',
              backgroundColor: categoryFilter === cat ? 'var(--accent-soft)' : 'var(--surface-solid)',
              color: categoryFilter === cat ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-[var(--text-muted)]">
          Loading community discussions…
        </div>
      ) : visiblePosts.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={canUseDb ? 'No discussions yet' : 'Real community feed is waiting for connection'}
          description={
            canUseDb
              ? 'Be the first student to start a helpful question or study group discussion!'
              : 'Once authenticated with the migrated Supabase tables, genuine peer posts will appear here.'
          }
          action={
            canUseDb ? (
              <button type="button" onClick={() => setCreateOpen(true)} className="sh-btn-primary">
                Start First Discussion
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {visiblePosts.map((post) => (
            <article key={post.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                    >
                      {post.category}
                    </span>
                    <span className="font-semibold text-[var(--text)]">{post.author_name}</span>
                    <span>· {post.author_role}</span>
                    <span>· {formatRelativeTime(post.created_at)}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[var(--text)]">{post.title}</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                    {post.body}
                  </p>
                </div>
                {user?.id === post.author_id && (
                  <button
                    type="button"
                    onClick={() => void handleDeletePost(post.id)}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Delete post"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-4 flex items-center gap-4 border-t pt-3 text-xs" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => void openComments(post)}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Comments
                </button>
                <button
                  type="button"
                  onClick={() => setReportTarget(post)}
                  className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-red-500"
                >
                  <Flag className="h-3.5 w-3.5" /> Report
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create post modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Start a Discussion">
        <form onSubmit={handleCreatePost} className="space-y-4">
          <select value={category} onChange={(e) => setCategory(e.target.value as CommunityPost['category'])} className="sh-select">
            {POST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Clear, specific title" className="sh-input" />
          <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share your question, study notes, or group details..." className="sh-textarea" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="sh-btn-secondary">Cancel</button>
            <button type="submit" className="sh-btn-primary">Publish</button>
          </div>
        </form>
      </Modal>

      {/* Comments modal */}
      <Modal open={Boolean(activePost)} onClose={() => setActivePost(null)} title={activePost?.title || 'Comments'}>
        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No replies yet. Add a helpful response below.</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="rounded-xl border p-3 text-xs" style={{ borderColor: 'var(--border)' }}>
                <div className="font-semibold text-[var(--text)]">
                  {c.author_name} <span className="font-normal text-[var(--text-muted)]">· {formatRelativeTime(c.created_at)}</span>
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">{c.body}</p>
              </div>
            ))
          )}
          <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
            <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Write a reply..." className="sh-input flex-1" />
            <button type="submit" className="sh-btn-primary">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </Modal>

      {/* Report modal */}
      <Modal open={Boolean(reportTarget)} onClose={() => setReportTarget(null)} title="Report Content" maxWidthClass="max-w-sm">
        <form onSubmit={handleReport} className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">Help keep Student Hub safe and respectful.</p>
          <textarea rows={3} value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Describe the issue (spam, harassment, misinformation)..." className="sh-textarea" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportTarget(null)} className="sh-btn-secondary">Cancel</button>
            <button type="submit" className="sh-btn-primary">Submit Report</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
