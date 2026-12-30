import {
  ClipboardPipeline,
  FileRepository,
  ImageUtils,
  Notification,
  PendingActions,
  Plugin,
  ViewUpcastWriter
} from 'ckeditor5';
import { copyGoogleDocsImage, uploadBlogImage } from './blogApi';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const GOOGLE_IMAGE = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i;

/** Uploads inserted images, and copies images pasted from Google Docs because their links expire. */
export class BlogImages extends Plugin {
  static get requires() {
    return [FileRepository, ImageUtils, Notification, PendingActions];
  }

  static get pluginName() {
    return 'BlogImages';
  }

  init() {
    const { editor } = this;
    this.copies = new Set();

    editor.plugins.get(FileRepository).createUploadAdapter = (loader) => {
      const controller = new AbortController();
      return {
        upload: async () => {
          // CKEditor shows the user only errors that are plain strings.
          const file = await loader.file;
          if (file.size > MAX_IMAGE_BYTES) {
            return Promise.reject('Image must be 5MB or less.');
          }
          try {
            return { default: await uploadBlogImage(file, controller.signal) };
          } catch (e) {
            return Promise.reject(e.name === 'AbortError' ? 'aborted' : e.message);
          }
        },
        abort: () => controller.abort()
      };
    };

    this.listenTo(editor.model.document, 'change:data', () => this.copyGoogleImages());
  }

  findImages(src) {
    const { model, plugins } = this.editor;
    const utils = plugins.get(ImageUtils);
    const range = model.createRangeIn(model.document.getRoot());
    return Array.from(range.getItems()).filter(
      (item) => utils.isImage(item) && (src ? item.getAttribute('src') === src : true)
    );
  }

  copyGoogleImages() {
    this.findImages().forEach((image) => {
      const src = image.getAttribute('src') || '';
      if (GOOGLE_IMAGE.test(src) && !this.copies.has(src)) {
        this.copies.add(src);
        this.copyImage(src);
      }
    });
  }

  async copyImage(src) {
    const { editor } = this;
    const pending = editor.plugins.get(PendingActions);
    const action = pending.add('Copying images');
    try {
      const url = await copyGoogleDocsImage(src);
      if (editor.state === 'destroyed') return;
      editor.model.enqueueChange({ isUndoable: false }, (writer) => {
        this.findImages(src).forEach((image) => writer.setAttribute('src', url, image));
      });
      // Undo can bring the old link back, so allow it to be copied again.
      this.copies.delete(src);
    } catch (e) {
      if (editor.state === 'destroyed') return;
      editor.plugins
        .get(Notification)
        .showWarning(`${e.message} Please add that image with the image button.`, {
          title: 'Image not copied',
          namespace: 'upload'
        });
    } finally {
      if (editor.state !== 'destroyed') pending.remove(action);
    }
  }
}

const isOfficeHtml = (html) =>
  /docs-internal-guid|urn:schemas-microsoft-com|class="?Mso|content="?(Word|Microsoft)/i.test(html);

const isDefaultColor = (color) =>
  /^(black|windowtext|#000|#000000|rgb\(0,0,0\)|rgba\(0,0,0,1\))$/i.test(color.replace(/\s/g, ''));

const isBlankBackground = (color) =>
  /^(transparent|white|#fff|#ffffff|rgb\(255,255,255\)|rgba\(0,0,0,0\))$/i.test(color.replace(/\s/g, ''));

/**
 * Drops colours that come along with pasted text. Colours chosen in Word or Google Docs are kept;
 * colours from other websites are not. Text copied inside this editor is left alone.
 */
export class CleanPastedStyles extends Plugin {
  static get requires() {
    return [ClipboardPipeline];
  }

  static get pluginName() {
    return 'CleanPastedStyles';
  }

  init() {
    const { editor } = this;
    this.listenTo(
      editor.plugins.get(ClipboardPipeline),
      'inputTransformation',
      (event, data) => {
        if (data.sourceEditorId) return;
        const office = isOfficeHtml(data.dataTransfer?.getData('text/html') || '');
        const writer = new ViewUpcastWriter(editor.editing.view.document);

        for (const { item } of writer.createRangeIn(data.content)) {
          if (!item.is('element')) continue;
          const color = item.getStyle('color');
          const background = item.getStyle('background-color');
          if (color && (!office || isDefaultColor(color))) {
            writer.removeStyle('color', item);
          }
          if (background && (!office || isBlankBackground(background))) {
            writer.removeStyle('background-color', item);
          }
        }
      },
      // After PasteFromOffice (high), before the content is converted and inserted (low).
      { priority: 'normal' }
    );
  }
}
