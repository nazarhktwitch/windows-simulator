import { ExplorerStructure, findExplorerNode, listExplorerEntries } from './state.js';

// Simple in-memory FS API backed by ExplorerStructure

export function readDirByExplorerPath(pathArray) {
  const [, ...rest] = pathArray;
  const node = findExplorerNode(rest, ExplorerStructure);
  return listExplorerEntries(node);
}

export function readFileMeta(pathArray, fileName) {
  const { files } = readDirByExplorerPath(pathArray);
  return files.find((f) => f.name === fileName) || null;
}

export function writeFileToFolder(pathArray, fileMeta) {
  const [, ...rest] = pathArray;
  const node = findExplorerNode(rest, ExplorerStructure);
  if (!node.files) node.files = [];
  node.files.push(fileMeta);
  return fileMeta;
}
