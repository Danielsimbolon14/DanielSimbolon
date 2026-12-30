
let projects = [];

const REPO = 'Danielsimbolon14/DanielSimbolon';
const BRANCH = 'main';

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif)$/i;

function sortNames(a, b) {
  return a.localeCompare(b, undefined, { numeric: true });
}

function encodePath(path) {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function readText(path) {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) throw new Error('File tidak ditemukan: ' + path);
  return (await response.text()).replace(/^\uFEFF/, '');
}

function readProjectInfo(content) {
  const info = {
    judul: '',
    kategori: '',
    peran: '',
    keyword: '',
    foto: [],
    deskripsi: ''
  };

  let readingDescription = false;

  for (const line of content.split(/\r?\n/)) {
    if (readingDescription) {
      info.deskripsi += line + '\n';
      continue;
    }

    const match = line.match(
      /^\s*(judul|kategori|peran|keyword|foto|deskripsi)\s*:\s*(.*)$/i
    );

    if (!match) continue;

    const key = match[1].toLowerCase();
    const value = match[2].trim();

    if (key === 'foto') {
      if (value) info.foto.push(value);
    } else if (key === 'deskripsi') {
      readingDescription = true;
      info.deskripsi = value ? value + '\n' : '';
    } else {
      info[key] = value;
    }
  }

  return info;
}

function buildGallery(folderPath, fileNames, info) {
  const available = fileNames.filter(name =>
    IMAGE_EXTENSIONS.test(name)
  );

  const cover = available.find(name =>
    name.toLowerCase() === '00-cover.jpg'
  );

  let ordered;

  if (info.foto.length > 0) {
    ordered = info.foto.filter(name => available.includes(name));
  } else {
    ordered = [...available].sort(sortNames);
  }

  if (cover) {
    ordered = ordered.filter(name => name !== cover);
    ordered.unshift(cover);
  }

  ordered = [...new Set(ordered)];

  return ordered.map(name =>
    encodePath(`${folderPath}/${name}`)
  );
}

async function loadProjects() {
  const url =
    `https://api.github.com/repos/${REPO}/git/trees/${BRANCH}?recursive=1`;

  const response = await fetch(url, { cache: 'no-cache' });

  if (!response.ok) {
    throw new Error('Project GitHub gagal dimuat.');
  }

  const data = await response.json();
  const tree = data.tree || [];
  const folders = {};

  for (const item of tree) {
    const match = item.path.match(/^assets\/([^/]+)\/([^/]+)$/);

    if (item.type === 'blob' && match) {
      const folder = match[1];
      const file = match[2];

      if (!folders[folder]) folders[folder] = [];
      folders[folder].push(file);
    }
  }

  const names = Object.keys(folders).sort(sortNames);

  const results = await Promise.all(
    names.map(async folder => {
      const files = folders[folder].sort(sortNames);
      const base = `assets/${folder}`;

      const infoFile = files.find(file =>
        file.toLowerCase() === 'info.txt'
      );

      let info = readProjectInfo('');

      if (infoFile) {
        try {
          info = readProjectInfo(
            await readText(encodePath(`${base}/${infoFile}`))
          );
        } catch (error) {
          console.warn(error);
        }
      }

      const gallery = buildGallery(base, files, info);

      if (!gallery.length) return null;

      return {
        folder,
        title: info.judul || folder,
        category: info.kategori || '',
        role: info.peran || '',
        description: info.deskripsi.trim(),
        tags: info.keyword
          .split(',')
          .map(tag => tag.trim())
          .filter(Boolean),
        image: gallery[0],
        gallery
      };
    })
  );

  return results
    .filter(Boolean)
    .map((project, index) => ({
      id: String(index + 1).padStart(2, '0'),
      ...project
    }));
}
