import DOMPurify from 'dompurify';

// Rich text from the editor always starts with one of these block tags.
const HTML_START = /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|figure|table|hr|div)[\s>]/i;

const isBulletLine = (line) => /^[•\-*]\s+/.test(line);

function headingLevel(line) {
  if (!line || isBulletLine(line) || line.length > 110) return 0;
  if (/^Way \d+\b/.test(line)) return 2;
  if (/^(Before you export|Frequently asked questions|Final thoughts)\b/.test(line)) return 2;
  if (line.endsWith(':') && line.length <= 80) return 3;
  if (line.endsWith('?') && line.length <= 90 && !line.includes('. ')) return 3;
  return 0;
}

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function plainTextToHtml(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line) {
      index += 1;
      continue;
    }

    if (isBulletLine(line)) {
      const items = [];
      while (index < lines.length && isBulletLine(lines[index])) {
        items.push(`<li>${escapeHtml(lines[index].replace(/^[•\-*]\s+/, ''))}</li>`);
        index += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    const level = headingLevel(line);
    if (level) {
      blocks.push(`<h${level}>${escapeHtml(line)}</h${level}>`);
      index += 1;
      continue;
    }

    const paragraph = [];
    while (
      index < lines.length &&
      lines[index] &&
      !isBulletLine(lines[index]) &&
      !headingLevel(lines[index])
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push(`<p>${escapeHtml(paragraph.join(' '))}</p>`);
  }

  return blocks.join('');
}

/** Sanitized HTML for a post. Posts saved before the rich text editor are plain text and get converted. */
export function blogContentToHtml(content) {
  const value = String(content || '');
  const html = HTML_START.test(value) ? value : plainTextToHtml(value);
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target'] });
}

/** True when editor HTML has no visible text or images. */
export function isBlogContentEmpty(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  return !doc.body.textContent.trim() && !doc.querySelector('img');
}

/** Other websites that a post's images are loaded from. */
export function externalImageHosts(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const own = [window.location.host, new URL(process.env.REACT_APP_API_BASE || '/api', window.location.origin).host];
  const hosts = Array.from(doc.querySelectorAll('img[src]'), (img) => {
    try {
      const url = new URL(img.getAttribute('src'), window.location.origin);
      return /^https?:$/.test(url.protocol) ? url.host : '';
    } catch {
      return '';
    }
  });
  return Array.from(new Set(hosts)).filter((host) => host && !own.includes(host));
}
