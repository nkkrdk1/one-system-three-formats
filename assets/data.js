// Data layer: Supabase when configured, otherwise a local demo store.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const BUCKET = 'submissions';
export const FORMATS = [
  { key: 'poster', label: 'A3 poster', w: 842, h: 1191 },
  { key: 'story', label: 'Story', w: 1080, h: 1920 },
  { key: 'square', label: 'Square post', w: 1080, h: 1080 },
];
// Everything a student uploads: the three formats + a screenshot of the properties panel.
export const UPLOADS = [
  ...FORMATS,
  { key: 'properties', label: 'Properties panel', note: 'Screenshot, any size' },
];

export const isDemo = !SUPABASE_URL || !SUPABASE_ANON_KEY;

let clientPromise;
function client() {
  if (!clientPromise) {
    clientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
  }
  return clientPromise;
}

// ---------- public API ----------

export async function listSubmissions() {
  if (isDemo) return demoList();
  const sb = await client();
  const { data, error } = await sb
    .from('submissions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  const url = (path) => sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  return data.map((row) => ({
    id: row.id,
    contributor: row.contributor,
    figmaUrl: row.figma_url,
    createdAt: row.created_at,
    images: {
      poster: url(row.poster_path),
      story: url(row.story_path),
      square: url(row.square_path),
      properties: row.properties_path ? url(row.properties_path) : null,
    },
  }));
}

export async function createSubmission({ contributor, figmaUrl, files }) {
  if (isDemo) return demoCreate({ contributor, figmaUrl, files });
  const sb = await client();
  const id = crypto.randomUUID();
  const paths = {};
  const uploaded = [];
  try {
    for (const { key } of UPLOADS) {
      const file = files[key];
      const ext = (file.name.split('.').pop() || 'png').toLowerCase();
      const path = `${id}/${key}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      uploaded.push(path);
      paths[key] = path;
    }
    const { error } = await sb.from('submissions').insert({
      id,
      contributor,
      figma_url: figmaUrl,
      poster_path: paths.poster,
      story_path: paths.story,
      square_path: paths.square,
      properties_path: paths.properties,
    });
    if (error) throw error;
  } catch (err) {
    // Anonymous users cannot delete, so orphaned files are left for the teacher to clean up.
    console.error('Upload failed', err, uploaded);
    throw err;
  }
}

// ---------- demo mode (localStorage) ----------

const DEMO_KEY = 'ostf-demo-submissions';

function demoList() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_KEY)) || [];
  } catch {
    return [];
  }
}

async function demoCreate({ contributor, figmaUrl, files }) {
  const images = {};
  for (const { key } of UPLOADS) images[key] = await shrink(files[key], 900);
  const list = demoList();
  list.unshift({
    id: crypto.randomUUID(),
    contributor,
    figmaUrl,
    createdAt: new Date().toISOString(),
    images,
  });
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(list));
  } catch {
    throw new Error('Demo storage is full. Connect Supabase (see README) to store real uploads.');
  }
}

// Downscale to keep demo data inside the localStorage quota.
async function shrink(file, max) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
