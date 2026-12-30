import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link, useParams } from 'react-router-dom';
import { assetUrl, fetchBlogs } from '../utils/blogApi';
import { blogContentToHtml } from '../utils/blogContent';
import { blogContentStyles } from '../styles/blogContentStyles';

// Navbar width without its side padding.
const contentWidth = ({ theme }) =>
  `calc(${theme.layout.containerMaxWidth} - 2 * ${theme.layout.containerPadding})`;

const Page = styled.div`
  min-height: 100vh;
  /* Side padding matches the navbar so the post lines up with the logo and booking button */
  padding: 2rem ${(props) => props.theme.layout.containerPadding} 4rem;
  background: ${(props) => props.theme.colors.gray[50]};

  @media (max-width: ${(props) => props.theme.breakpoints.lg}) {
    padding: 2rem 1.5rem 4rem;
  }

  @media (max-width: ${(props) => props.theme.breakpoints.md}) {
    padding: 2rem 1rem 4rem;
  }

  @media (max-width: ${(props) => props.theme.breakpoints.sm}) {
    padding: 1.5rem 0.75rem 3rem;
  }
`;

const Container = styled.article`
  max-width: ${contentWidth};
  margin: 0 auto;
  background: ${(props) => props.theme.colors.white};
  border-radius: 16px;
  box-shadow: ${(props) => props.theme.shadows.md};
  overflow: hidden;
`;

const Back = styled(Link)`
  display: inline-block;
  margin: 0 0 1rem;
  color: ${(props) => props.theme.colors.primary};
  font-weight: 600;
`;

const Cover = styled.img`
  width: 100%;
  height: auto;
  max-height: 80vh;
  object-fit: contain;
  display: block;
  background: ${(props) => props.theme.colors.gray[100]};
`;

const Body = styled.div`
  padding: 1.5rem 1.5rem 2.25rem;

  @media (min-width: ${(props) => props.theme.breakpoints.md}) {
    padding: 2rem 2.25rem 2.75rem;
  }
`;

const Meta = styled.p`
  margin: 0 0 0.75rem;
  color: ${(props) => props.theme.colors.gray[500]};
  font-size: 0.95rem;
`;

const Title = styled.h1`
  margin-bottom: 1.25rem;
  font-size: clamp(1.75rem, 4vw, 2.4rem);
`;

const Content = styled.div`
  ${blogContentStyles}
`;

const Wrap = styled.div`
  max-width: ${contentWidth};
  margin: 0 auto;
`;

const Message = styled.p`
  text-align: center;
  color: ${(props) => (props.$error ? '#b91c1c' : props.theme.colors.gray[600])};
  background: ${(props) => props.theme.colors.white};
  border-radius: 12px;
  padding: 2rem;
  box-shadow: ${(props) => props.theme.shadows.sm};
`;

const getDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

const BlogPost = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchBlogs();
        const match = (Array.isArray(data) ? data : []).find((item) => item.slug === slug);
        if (!cancelled) {
          setPost(match || null);
          setError(match ? '' : 'This post is not available.');
        }
      } catch (e) {
        if (!cancelled) {
          setPost(null);
          setError(e.message || 'Could not load this post.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <Page>
      <Wrap>
        <Back to="/blog">← Back to blog</Back>
      </Wrap>
      {loading ? <Message>Loading post…</Message> : null}
      {!loading && error ? <Message $error>{error}</Message> : null}
      {!loading && post ? (
        <Container>
          {post.coverImage ? <Cover src={assetUrl(post.coverImage)} alt={post.title} /> : null}
          <Body>
            <Meta>
              {post.category} · {post.author} · {getDate(post.createdAt)}
            </Meta>
            <Title>{post.title}</Title>
            <Content dangerouslySetInnerHTML={{ __html: blogContentToHtml(post.content) }} />
          </Body>
        </Container>
      ) : null}
    </Page>
  );
};

export default BlogPost;
