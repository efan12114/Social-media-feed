import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, gql } from '@apollo/client';
import { motion, AnimatePresence as _AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Loader2, Send } from 'lucide-react';

const AnimatePresence = _AnimatePresence as React.FC<any>;

const GET_POSTS = gql`
  query GetPosts($offset: Int, $limit: Int) {
    posts(offset: $offset, limit: $limit) {
      id
      content
      likes
      isLiked
      commentCount
      author { username }
    }
  }
`;

const Feed: React.FC = () => {
  const [localStats, setLocalStats] = useState<Record<string, any>>({});
  const [activeCommentBox, setActiveCommentBox] = useState<string | null>(null);

  const { data, loading, fetchMore } = useQuery(GET_POSTS, {
    variables: { offset: 0, limit: 5 },
    notifyOnNetworkStatusChange: true,
  });

  const handleScroll = useCallback(() => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 && !loading) {
      fetchMore({ variables: { offset: data?.posts.length || 0 } });
    }
  }, [data, loading, fetchMore]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const toggleLike = (id: string, initialLikes: number) => {
    const current = localStats[id] || { likes: initialLikes, liked: false };
    setLocalStats({ ...localStats, [id]: { ...current, liked: !current.liked, likes: current.liked ? current.likes - 1 : current.likes + 1 } });
  };

  if (loading && !data) return <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" /></div>;

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <AnimatePresence>
        {data?.posts.map((post: any, index: number) => {
          const stats = localStats[post.id] || { likes: post.likes, liked: post.isLiked };
          
          return (
            <motion.article
              key={post.id}
              layout
              // Enhanced Slide Animation Logic
              initial={{ opacity: 0, y: 50 }} 
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: 0.8,        // Slower duration (0.8s)
                delay: (index % 5) * 0.1, // Stagger effect for visibility
                ease: "easeOut"
              }}
              style={{ backgroundColor: 'white', borderRadius: '15px', padding: '1.5rem', marginBottom: '1rem', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}
            >
              <div style={{ fontWeight: 'bold', color: '#2563eb', marginBottom: '0.5rem' }}>@{post.author.username}</div>
              <p style={{ color: '#374151', marginBottom: '1rem' }}>{post.content}</p>
              
              <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid #f3f4f6', paddingTop: '1rem' }}>
                <button onClick={() => toggleLike(post.id, post.likes)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: stats.liked ? '#ef4444' : '#6b7280' }}>
                  <Heart size={20} fill={stats.liked ? "currentColor" : "none"} /> {stats.likes}
                </button>
                
                <button onClick={() => setActiveCommentBox(activeCommentBox === post.id ? null : post.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280' }}>
                  <MessageCircle size={20} /> {post.commentCount}
                </button>

                <button onClick={() => alert('Link copied!')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 'auto', color: '#6b7280' }}>
                  <Share2 size={20} />
                </button>
              </div>

              {activeCommentBox === post.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', overflow: 'hidden' }}>
                  <input type="text" placeholder="Add a comment..." style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }} />
                  <button onClick={() => { alert('Commented!'); setActiveCommentBox(null); }} style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '0.5rem' }}><Send size={16}/></button>
                </motion.div>
              )}
            </motion.article>
          );
        })}
      </AnimatePresence>
      {loading && <div style={{ textAlign: 'center', padding: '1rem' }}><Loader2 className="animate-spin" style={{ margin: '0 auto' }} /></div>}
    </div>
  );
};

export default Feed;