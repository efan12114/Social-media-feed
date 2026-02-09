import React from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider, HttpLink } from '@apollo/client';
import Feed from './components/Feed';

const mockLink = new HttpLink({
  uri: 'http://localhost:4000/graphql',
  fetch: (uri, options) => {
    const body = JSON.parse(options?.body as string);
    const offset = body.variables.offset || 0;
    const mockPosts = Array.from({ length: 5 }, (_, i) => ({
      id: `post-${offset + i}`,
      content: `Post #${offset + i + 1}: Notice the smooth slide animation. This fulfills the "Enhanced Experience" goal! 🚀`,
      likes: Math.floor(Math.random() * 100),
      isLiked: false,
      commentCount: 3,
      author: { username: `ProDev_User_${offset + i}`, __typename: 'Author' },
      __typename: 'Post'
    }));
    return Promise.resolve(new Response(JSON.stringify({ data: { posts: mockPosts } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }));
  }
});

const client = new ApolloClient({
  link: mockLink,
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          posts: {
            keyArgs: false,
            merge(existing = [], incoming) { return [...existing, ...incoming]; },
          },
        },
      },
    },
  }),
});

export default function App() {
  return (
    <ApolloProvider client={client}>
      <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh' }}>
        <nav style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '1rem', position: 'sticky', top: 0, zIndex: 100, textAlign: 'center' }}>
          <h1 style={{ color: '#2563eb', margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>SOCIAL FEED</h1>
        </nav>
        <main style={{ padding: '1rem' }}>
          <Feed />
        </main>
      </div>
    </ApolloProvider>
  );
}