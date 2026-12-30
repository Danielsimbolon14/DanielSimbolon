// File ini TIDAK PERLU diubah lagi.
// Setiap folder di dalam assets/ = satu project.
let projects = [];
const REPO = 'Danielsimbolon14/DanielSimbolon';
const CABANG = 'main';

async function bacaTeks(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error('File tidak ditemukan: ' + path);
  return (await res.text()).replace(/^\uFEFF/, '');
}

function bacaInfo(teks) {
  const info = { foto: [], deskripsi: '' };
  let diDeskripsi = false;
  for (const baris of teks.split(/\r?\n/)) {
    if (diDeskripsi) { info.deskripsi += baris + '\n'; continue; }
    const m = baris.match(/^\s*(judul|kategori|peran|keyword|foto|deskripsi)\s*:\s*(.*)$/i);
    if (!m) continue;
    const kunci = m[1].toLowerCase();
    const isi = m[2].trim();
    if (kunci === 'foto') { if (isi) info.foto.push(isi); }
    else if (kunci === 'deskripsi') { diDeskripsi = true; info.deskripsi = isi ? isi + '\n' : ''; }
    else info[kunci] = isi;
  }
  return info;
}

const jalur = p => p.split('/').map(encodeURIComponent).join('/');
const urut = (a, b) => a.localeCompare(b, undefined, { numeric: true });

async function loadProjects() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/git/trees/${CABANG}?recursive=1`);
  if (!res.ok) throw new Error('Daftar project belum bisa dimuat, coba lagi nanti.');
  const { tree } = await res.json();

  // kelompokkan file menurut folder di dalam assets/
  const folder = {};
  for (const item of tree) {
    const m = item.path.match(/^assets\/([^/]+)\/([^/]+)$/);
    if (item.type === 'blob' && m) (folder[m[1]] ||= []).push(m[2]);
  }

  const hasil = await Promise.all(Object.keys(folder).sort(urut).map(async nama => {
    const files = folder[nama].sort(urut);
    const dasar = `assets/${nama}/`;
    const media = files.filter(f => /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i.test(f));
    if (!media.length) return null;

    let info = { deskripsi: '' };
    const txt = files.find(f => /\.txt$/i.test(f));
    if (txt) {
      try { info = bacaInfo(await bacaTeks(jalur(dasar + txt))); }
      catch (e) { console.warn(e.message); }
    }

    const gallery = media.map(f => jalur(dasar + f));
    return {
      title: info.judul || nama,
      category: info.kategori || '',
      role: info.peran || '',
      description: info.deskripsi.trim(),
      tags: (info.keyword || '').split(',').map(t => t.trim()).filter(Boolean),
      image: gallery.find(f => !/\.(mp4|webm|mov)$/i.test(f)) || '',
      gallery
    };
  }));

  return hasil.filter(Boolean).map((p, i) => ({ id: String(i + 1).padStart(2, '0'), ...p }));
}
