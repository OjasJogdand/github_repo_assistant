import Parser from 'tree-sitter';
import JavaScript from 'tree-sitter-javascript';
import Python from 'tree-sitter-python';
import TypeScriptGrammar from 'tree-sitter-typescript';
import path from 'node:path';

const typescript = TypeScriptGrammar.typescript;
const tsx = TypeScriptGrammar.tsx;

const nodeTypesByExtension = {
  '.js': ['function_declaration', 'class_declaration', 'method_definition'],
  '.jsx': ['function_declaration', 'class_declaration', 'method_definition'],
  '.ts': ['function_declaration', 'class_declaration', 'method_definition'],
  '.tsx': ['function_declaration', 'class_declaration', 'method_definition'],
  '.py': ['function_definition', 'class_definition'],
};

const languageByExtension = {
  '.js': JavaScript,
  '.jsx': JavaScript,
  '.ts': typescript,
  '.tsx': tsx,
  '.py': Python,
};

// Get the Tree-sitter language for a file extension
export function getLanguage(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return languageByExtension[extension] || null;
}

// Get the node types we want to turn into chunks
export function getNodeTypes(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return nodeTypesByExtension[extension] || [];
}

// Split text by line count when Tree-sitter cannot help
export function splitByLines(content, filePath, size = 80) {
  const lines = content.split('\n');
  const chunks = [];

  for (let index = 0; index < lines.length; index += size) {
    const chunkLines = lines.slice(index, index + size);
    chunks.push({
      filePath,
      language: pathToLanguage(filePath),
      startLine: index + 1,
      endLine: Math.min(index + size, lines.length),
      content: chunkLines.join('\n'),
      chunkType: 'lines',
    });
  }

  return chunks;
}

// Convert a file extension into a short language name
const pathToLanguage = (filePath) => {
  const extension = path.extname(filePath).toLowerCase();
  return extension.replace('.', '') || 'text';
};

// Turn one repository file into chunks
export function chunkRepositoryFile(file) {
  const language = getLanguage(file.path);
  if (!language) {
    return splitByLines(file.content, file.path);
  }

  try {
    const parser = new Parser();
    parser.setLanguage(language);
    const tree = parser.parse(file.content);
    const rootNode = tree.rootNode;
    const chunks = [];
    collectChunks(rootNode, file.content, file.path, getNodeTypes(file.path), chunks);

    if (chunks.length > 0) {
      return chunks;
    }

    return splitByLines(file.content, file.path);
  } catch (error) {
    return splitByLines(file.content, file.path);
  }
}

// Collect interesting Tree-sitter nodes
function collectChunks(node, content, filePath, nodeTypes, chunks) {
  if (nodeTypes.includes(node.type)) {
    chunks.push({
      filePath,
      language: pathToLanguage(filePath),
      startLine: node.startPosition.row + 1,
      endLine: node.endPosition.row + 1,
      content: content.slice(node.startIndex, node.endIndex),
      chunkType: node.type,
    });
  }

  for (const child of node.namedChildren) {
    collectChunks(child, content, filePath, nodeTypes, chunks);
  }
}