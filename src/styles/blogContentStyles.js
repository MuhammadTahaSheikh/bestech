import { css } from 'styled-components';

/** Shared by the public post page and the admin editor, so posts look the same in both. */
export const blogContentStyles = css`
  color: ${(props) => props.theme.colors.gray[800]};
  overflow-wrap: break-word;

  &::after {
    content: '';
    display: block;
    clear: both;
  }

  p {
    margin: 0 0 1rem;
    line-height: 1.7;
  }

  h2 {
    margin: 1.6rem 0 0.7rem;
    font-size: 1.35rem;
  }

  h3 {
    margin: 1.25rem 0 0.55rem;
    font-size: 1.1rem;
  }

  h4 {
    margin: 1.1rem 0 0.5rem;
    font-size: 1rem;
  }

  ul,
  ol {
    margin: 0 0 1rem;
    padding-left: 1.4rem;
  }

  ul {
    list-style: disc;
  }

  ol {
    list-style: decimal;
  }

  li {
    margin-bottom: 0.45rem;
    line-height: 1.7;
  }

  li > ul,
  li > ol {
    margin: 0.45rem 0 0;
  }

  a {
    color: ${(props) => props.theme.colors.primary};
    text-decoration: underline;
  }

  blockquote {
    margin: 0 0 1rem;
    padding-left: 1rem;
    border-left: 4px solid ${(props) => props.theme.colors.gray[300]};
    font-style: normal;
  }

  pre {
    margin: 0 0 1rem;
    padding: 0.9rem 1rem;
    border-radius: 8px;
    background: ${(props) => props.theme.colors.gray[900]};
    color: ${(props) => props.theme.colors.gray[50]};
    white-space: pre-wrap;
  }

  hr {
    height: 1px;
    margin: 1.5rem 0;
    border: 0;
    background: ${(props) => props.theme.colors.gray[300]};
  }

  img {
    max-width: 100%;
    height: auto;
  }

  figure.image {
    display: table;
    clear: both;
    max-width: 100%;
    margin: 1.5rem auto;
    text-align: center;
  }

  figure.image img {
    display: block;
    margin: 0 auto;
    border-radius: 8px;
  }

  figure.image_resized {
    display: block;
    box-sizing: border-box;
  }

  figure.image_resized img {
    width: 100%;
  }

  figure.image > figcaption {
    display: table-caption;
    caption-side: bottom;
    padding: 0.5rem;
    background: transparent;
    color: ${(props) => props.theme.colors.gray[600]};
    font-size: 0.9rem;
  }

  figure.image_resized > figcaption {
    display: block;
  }

  .image-style-align-left {
    float: left;
    clear: none;
    max-width: 50%;
    margin: 0.4rem 1.5rem 1rem 0;
  }

  .image-style-align-right {
    float: right;
    clear: none;
    max-width: 50%;
    margin: 0.4rem 0 1rem 1.5rem;
  }

  figure.table {
    display: block;
    width: auto;
    max-width: 100%;
    margin: 1.5rem 0;
    overflow-x: auto;
  }

  figure.table table {
    width: 100%;
    border-collapse: collapse;
  }

  figure.table th,
  figure.table td {
    min-width: 6rem;
    padding: 0.6rem 0.75rem;
    border: 1px solid ${(props) => props.theme.colors.gray[300]};
    text-align: left;
    vertical-align: top;
  }

  figure.table th {
    background: ${(props) => props.theme.colors.gray[100]};
    font-weight: 600;
  }

  td > p:last-child,
  th > p:last-child {
    margin-bottom: 0;
  }

  @media (max-width: ${(props) => props.theme.breakpoints.sm}) {
    .image-style-align-left,
    .image-style-align-right {
      float: none;
      max-width: 100%;
      margin: 1.25rem auto;
    }

    figure.image_resized {
      width: 100% !important;
    }
  }
`;
