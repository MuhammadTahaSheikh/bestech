import React from 'react';
import styled from 'styled-components';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Kept outside the component: Quill rebuilds the editor whenever these change identity.
const MODULES = {
  toolbar: [
    [{ header: [2, 3, 4, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    ['blockquote', 'code-block', 'link'],
    ['clean']
  ],
  clipboard: { matchVisual: false }
};

// Images are left out on purpose: Quill embeds them as base64 inside the post content.
const FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'color',
  'background',
  'list',
  'indent',
  'align',
  'blockquote',
  'code-block',
  'link'
];

const Wrapper = styled.div`
  .ql-toolbar.ql-snow {
    border-color: ${(props) => props.theme.colors.gray[300]};
    border-radius: 8px 8px 0 0;
  }

  .ql-container.ql-snow {
    border-color: ${(props) => props.theme.colors.gray[300]};
    border-radius: 0 0 8px 8px;
    font-family: inherit;
    font-size: 1rem;
  }

  .ql-editor {
    min-height: 260px;
    max-height: 600px;
    overflow-y: auto;
    line-height: 1.7;
    color: ${(props) => props.theme.colors.gray[900]};
  }

  .ql-editor p,
  .ql-editor ul,
  .ql-editor ol {
    margin-bottom: 0.75rem;
  }

  .ql-editor.ql-blank::before {
    font-style: normal;
    color: ${(props) => props.theme.colors.gray[500]};
  }

  .ql-tooltip {
    z-index: 5;
  }
`;

const RichTextEditor = ({ value, onChange, placeholder }) => (
  <Wrapper>
    <ReactQuill
      theme="snow"
      value={value}
      onChange={onChange}
      modules={MODULES}
      formats={FORMATS}
      placeholder={placeholder}
    />
  </Wrapper>
);

export default RichTextEditor;
