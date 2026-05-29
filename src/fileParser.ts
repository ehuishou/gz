import JSZip from 'jszip';

export interface ParsedDocument {
  name: string;
  text: string;
  images: { mimeType: string; base64: string }[];
  base64Pdf?: string;
}

export async function parseDocument(file: File): Promise<ParsedDocument> {
  const name = file.name.toLowerCase();

  if (name.endsWith('.md') || name.endsWith('.txt') || file.type.startsWith('text/')) {
    const text = await file.text();
    return { name: file.name, text, images: [] };
  }

  if (name.endsWith('.pdf')) {
    const base64 = await toBase64(file);
    return { name: file.name, text: '', images: [], base64Pdf: base64.split(',')[1] };
  }

  if (name.endsWith('.docx')) {
    return { name: file.name, ...(await parseDocx(file)) };
  }

  if (name.endsWith('.pptx')) {
    return { name: file.name, ...(await parsePptx(file)) };
  }

  if (file.type.startsWith('image/')) {
    const base64 = await toBase64(file);
    return {
      name: file.name,
      text: '',
      images: [
        {
          mimeType: file.type,
          base64: base64.split(',')[1],
        },
      ],
    };
  }

  throw new Error(`不支持的文件格式 / Unsupported file format: ${file.name}`);
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function extractTextFromXml(xml: string): string {
  const withNewlines = xml.replace(/<(w:p|a:p)[\s>]/g, '\n');
  const stripped = withNewlines.replace(/<[^>]+>/g, ' ');
  const decoded = stripped
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
  return decoded.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
}

function getMimeType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpeg') || lower.endsWith('.jpg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

async function parseDocx(file: File) {
  const zip = new JSZip();
  const loaded = await zip.loadAsync(file);

  let text = '';
  if (loaded.file('word/document.xml')) {
    const xml = await loaded.file('word/document.xml')!.async('string');
    text = extractTextFromXml(xml);
  }

  const images = [];
  for (const [path, fileEntry] of Object.entries(loaded.files)) {
    if (path.startsWith('word/media/') && !fileEntry.dir) {
      const base64 = await fileEntry.async('base64');
      images.push({ mimeType: getMimeType(path), base64 });
    }
  }

  return { text, images };
}

async function parsePptx(file: File) {
  const zip = new JSZip();
  const loaded = await zip.loadAsync(file);

  let text = '';
  const slideRegex = /^ppt\/slides\/slide\d+\.xml$/i;
  for (const [path, fileEntry] of Object.entries(loaded.files)) {
    if (slideRegex.test(path)) {
      const xml = await fileEntry.async('string');
      text += extractTextFromXml(xml) + '\n';
    }
  }

  const images = [];
  for (const [path, fileEntry] of Object.entries(loaded.files)) {
    if (path.startsWith('ppt/media/') && !fileEntry.dir) {
      const base64 = await fileEntry.async('base64');
      images.push({ mimeType: getMimeType(path), base64 });
    }
  }

  return { text, images };
}
