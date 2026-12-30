import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
  Alignment,
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Code,
  CodeBlock,
  Essentials,
  FontBackgroundColor,
  FontColor,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageTextAlternative,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  LinkImage,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  Strikethrough,
  Table,
  TableToolbar,
  Underline
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import { blogContentStyles } from '../styles/blogContentStyles';
import { externalImageHosts } from '../utils/blogContent';
import { BlogImages, CleanPastedStyles } from '../utils/blogEditorPlugins';

const CONFIG = {
  licenseKey: 'GPL',
  plugins: [
    Alignment,
    Autoformat,
    BlockQuote,
    BlogImages,
    Bold,
    CleanPastedStyles,
    Code,
    CodeBlock,
    Essentials,
    FontBackgroundColor,
    FontColor,
    Heading,
    HorizontalLine,
    Image,
    ImageCaption,
    ImageInsert,
    ImageResize,
    ImageStyle,
    ImageTextAlternative,
    ImageToolbar,
    ImageUpload,
    Indent,
    Italic,
    Link,
    LinkImage,
    List,
    Paragraph,
    PasteFromOffice,
    RemoveFormat,
    Strikethrough,
    Table,
    TableToolbar,
    Underline
  ],
  toolbar: {
    items: [
      'undo',
      'redo',
      '|',
      'heading',
      '|',
      'bold',
      'italic',
      'underline',
      'strikethrough',
      'fontColor',
      'fontBackgroundColor',
      'removeFormat',
      '|',
      'link',
      'insertImage',
      'insertTable',
      'blockQuote',
      'codeBlock',
      'horizontalLine',
      '|',
      'alignment',
      'bulletedList',
      'numberedList',
      'outdent',
      'indent'
    ],
    shouldNotGroupWhenFull: true
  },
  // The post title is the page's h1, so pasted h1 headings become h2.
  heading: {
    options: [
      { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
      { model: 'heading2', view: 'h2', upcastAlso: ['h1'], title: 'Heading', class: 'ck-heading_heading2' },
      { model: 'heading3', view: 'h3', title: 'Subheading', class: 'ck-heading_heading3' },
      { model: 'heading4', view: 'h4', upcastAlso: ['h5', 'h6'], title: 'Small heading', class: 'ck-heading_heading4' }
    ]
  },
  image: {
    insert: { integrations: ['upload', 'url'], type: 'auto' },
    upload: { types: ['jpeg', 'png', 'gif', 'webp'] },
    styles: { options: ['inline', 'alignLeft', 'block', 'alignRight'] },
    toolbar: [
      'imageStyle:inline',
      'imageStyle:alignLeft',
      'imageStyle:block',
      'imageStyle:alignRight',
      '|',
      'toggleImageCaption',
      'imageTextAlternative',
      'linkImage'
    ]
  },
  table: { contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'] },
  link: { addTargetToExternalLinks: true, defaultProtocol: 'https://' }
};

const Wrapper = styled.div`
  .ck.ck-editor__editable_inline {
    min-height: 320px;
    max-height: 70vh;
    padding: 0.75rem 1rem;
    ${blogContentStyles}
  }

  /* Sizes from the site's global heading styles would otherwise leak into the heading menu */
  .ck.ck-heading-dropdown .ck-button__label {
    font-size: 1rem;
  }
`;

const Notice = styled.p`
  margin: 0.5rem 0 0;
  color: ${(props) => (props.$error ? '#b91c1c' : '#92400e')};
  font-size: 0.9rem;
`;

const RichTextEditor = ({ value, onChange, onBusyChange, placeholder }) => {
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const config = useMemo(() => ({ ...CONFIG, placeholder }), [placeholder]);
  const hosts = useMemo(() => externalImageHosts(value), [value]);

  const onReady = (editor) => {
    const pending = editor.plugins.get('PendingActions');
    const update = () => {
      setBusy(pending.hasAny);
      onBusyChange?.(pending.hasAny);
    };
    pending.on('change:hasAny', update);
    update();
  };

  return (
    <Wrapper>
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={value}
        onReady={onReady}
        onChange={(event, editor) => onChange(editor.getData())}
        onError={() => setLoadError(true)}
      />
      {loadError ? (
        <Notice $error role="alert">
          The editor hit a problem. Copy your text somewhere safe, then refresh the page.
        </Notice>
      ) : null}
      {busy ? <Notice role="status">Uploading images…</Notice> : null}
      {!busy && hosts.length > 0 ? (
        <Notice role="status">
          Some images are still hosted on {hosts.join(', ')} and may stop working. Replace them with your own
          uploaded copies.
        </Notice>
      ) : null}
    </Wrapper>
  );
};

export default RichTextEditor;
