import { ExplorerStructure, findExplorerNode, listExplorerEntries } from './state.js';

const knownPhotoFiles = ['8marta.jpg', 'bisnes.jpg', 'cena.jpg', 'otnoshenia.jpg', 'vietnam.jpg', 'wolk1.jpg', 'wolk2.jpg'];

async function checkPhotoExists(filename) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = `images/photos/${filename}`;
  });
}

async function getAvailablePhotos() {
  const photos = [];
  for (const filename of knownPhotoFiles) {
    const exists = await checkPhotoExists(filename);
    if (exists) {
      const size = Math.floor(Math.random() * 1500000 + 1000000);
      photos.push({ name: filename, size: `${(size / 1024 / 1024).toFixed(1)} MB` });
    }
  }
  return photos;
}

export async function syncPhotosFolder() {
  const picturesPath = ['This PC', 'Local Disk (C:)', 'Users', 'NazarHK', 'Pictures'];
  const [, ...rest] = picturesPath;
  const node = findExplorerNode(rest, ExplorerStructure);
  if (node) {
    const photos = await getAvailablePhotos();
    node.files = photos;
  }
}

export function readDirByExplorerPath(pathArray) {
  const [, ...rest] = pathArray;
  const node = findExplorerNode(rest, ExplorerStructure);
  return listExplorerEntries(node);
}

export function readFileMeta(pathArray, fileName) {
  const { files } = readDirByExplorerPath(pathArray);
  const file = files.find((f) => f.name === fileName);
  if (file && typeof window !== 'undefined' && window.localStorage) {
    const storedContent = window.localStorage.getItem(`notepad_${fileName}`);
    if (storedContent) {
      return { ...file, content: storedContent };
    }
  }
  return file || null;
}

export function writeFileToFolder(pathArray, fileMeta) {
  const [, ...rest] = pathArray;
  const node = findExplorerNode(rest, ExplorerStructure);
  if (!node.files) node.files = [];
  const existingIndex = node.files.findIndex((f) => f.name === fileMeta.name);
  if (existingIndex !== -1) {
    node.files[existingIndex] = fileMeta;
  } else {
    node.files.push(fileMeta);
  }
  return fileMeta;
}
