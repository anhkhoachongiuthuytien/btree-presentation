export const FULL_PYTHON_SOURCE = `from __future__ import annotations
from bisect import bisect_left
from typing import Optional


class BTreeNode:
    def __init__(self, leaf: bool = True) -> None:
        self.leaf = leaf
        self.keys = []
        self.children = []


class BTree:
    def __init__(self, M: int) -> None:
        if M < 3:
            raise ValueError("M phải >= 3")
        self.M = M
        self.max_keys = M - 1
        self.min_children = (M + 1) // 2
        self.min_keys = self.min_children - 1
        self.root = BTreeNode()

    def search(
        self, key: int, node: Optional[BTreeNode] = None
    ) -> Optional[tuple[BTreeNode, int]]:
        if node is None:
            node = self.root
        i = bisect_left(node.keys, key)
        if i < len(node.keys) and node.keys[i] == key:
            return node, i
        if node.leaf:
            return None
        return self.search(key, node.children[i])

    def traverse(self) -> list[int]:
        result = []
        def _traverse(node: BTreeNode) -> None:
            for i in range(len(node.keys)):
                if not node.leaf:
                    _traverse(node.children[i])
                result.append(node.keys[i])
            if not node.leaf:
                _traverse(node.children[-1])
        _traverse(self.root)
        return result

    def insert(self, key: int) -> bool:
        if self.search(key) is not None:
            return False
        result = self._insert(self.root, key)
        if result is not None:
            promoted_key, right_node = result
            old_root = self.root
            new_root = BTreeNode(leaf=False)
            new_root.keys = [promoted_key]
            new_root.children = [old_root, right_node]
            self.root = new_root
        return True

    def _insert(
        self, node: BTreeNode, key: int
    ) -> Optional[tuple[int, BTreeNode]]:
        i = bisect_left(node.keys, key)
        if node.leaf:
            node.keys.insert(i, key)
        else:
            result = self._insert(node.children[i], key)
            if result is not None:
                promoted_key, right_node = result
                node.keys.insert(i, promoted_key)
                node.children.insert(i + 1, right_node)
        if len(node.keys) > self.max_keys:
            return self._split(node)
        return None

    def _split(self, node: BTreeNode) -> tuple[int, BTreeNode]:
        mid = len(node.keys) // 2
        promoted_key = node.keys[mid]
        right_node = BTreeNode(leaf=node.leaf)
        right_node.keys = node.keys[mid + 1:]
        node.keys = node.keys[:mid]
        if not node.leaf:
            right_node.children = node.children[mid + 1:]
            node.children = node.children[:mid + 1]
        return promoted_key, right_node

    def delete(self, key: int) -> bool:
        deleted = self._delete(self.root, key)
        if len(self.root.keys) == 0 and not self.root.leaf:
            self.root = self.root.children[0]
        return deleted

    def _get_predecessor(self, node: BTreeNode) -> int:
        current = node
        while not current.leaf:
            current = current.children[-1]
        return current.keys[-1]

    def _delete(self, node: BTreeNode, key: int) -> bool:
        i = bisect_left(node.keys, key)
        if node.leaf:
            if i < len(node.keys) and node.keys[i] == key:
                node.keys.pop(i)
                return True
            return False
        if i < len(node.keys) and node.keys[i] == key:
            predecessor = self._get_predecessor(node.children[i])
            node.keys[i] = predecessor
            deleted = self._delete(node.children[i], predecessor)
            if len(node.children[i].keys) < self.min_keys:
                self._fix_underflow(node, i)
            return deleted
        deleted = self._delete(node.children[i], key)
        if deleted and len(node.children[i].keys) < self.min_keys:
            self._fix_underflow(node, i)
        return deleted

    def _fix_underflow(self, parent: BTreeNode, index: int) -> None:
        child = parent.children[index]
        if len(child.keys) >= self.min_keys:
            return
        if index > 0 and len(parent.children[index - 1].keys) > self.min_keys:
            self._borrow_from_left(parent, index)
            return
        if (
            index + 1 < len(parent.children)
            and len(parent.children[index + 1].keys) > self.min_keys
        ):
            self._borrow_from_right(parent, index)
            return
        if index + 1 < len(parent.children):
            self._merge(parent, index)
        else:
            self._merge(parent, index - 1)

    def _borrow_from_left(self, parent: BTreeNode, index: int) -> None:
        child = parent.children[index]
        left = parent.children[index - 1]
        child.keys.insert(0, parent.keys[index - 1])
        parent.keys[index - 1] = left.keys.pop()
        if not child.leaf:
            child.children.insert(0, left.children.pop())

    def _borrow_from_right(self, parent: BTreeNode, index: int) -> None:
        child = parent.children[index]
        right = parent.children[index + 1]
        child.keys.append(parent.keys[index])
        parent.keys[index] = right.keys.pop(0)
        if not child.leaf:
            child.children.append(right.children.pop(0))

    def _merge(self, parent: BTreeNode, index: int) -> None:
        left = parent.children[index]
        right = parent.children[index + 1]
        separator = parent.keys.pop(index)
        parent.children.pop(index + 1)
        left.keys.append(separator)
        left.keys.extend(right.keys)
        if not left.leaf:
            left.children.extend(right.children)

    def print_tree(self) -> None:
        def _print(node: BTreeNode, level: int = 0) -> None:
            print("    " * level + str(node.keys))
            if not node.leaf:
                for child in node.children:
                    _print(child, level + 1)
        _print(self.root)`;

export const PYTHON_LINES = FULL_PYTHON_SOURCE.split('\n');

const PY_KEYWORDS = new Set([
  'from', 'import', 'class', 'def', 'if', 'else', 'elif', 'return',
  'while', 'for', 'in', 'and', 'or', 'not', 'is', 'raise', 'as',
  'pass', 'break', 'continue', 'with', 'try', 'except', 'lambda',
]);

const PY_CONSTANTS = new Set([
  'None', 'True', 'False',
]);

const PY_CLASSES = new Set([
  'BTreeNode', 'BTree', 'ValueError', 'Optional', 'int', 'bool', 'list', 'str', 'dict', 'tuple', 'annotations',
]);

const PY_BUILTINS = new Set([
  'print', 'len', 'range', 'bisect_left', 'enumerate', 'min', 'max', 'abs', 'sorted', 'zip',
]);

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function highlightPythonLine(rawLine: string): string {
  // Split comment outside strings
  let commentIdx = -1;
  let inQuote: string | null = null;
  for (let i = 0; i < rawLine.length; i++) {
    const ch = rawLine[i];
    if (inQuote) {
      if (ch === inQuote && rawLine[i - 1] !== '\\') inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '#') {
      commentIdx = i;
      break;
    }
  }

  const codePart = commentIdx >= 0 ? rawLine.slice(0, commentIdx) : rawLine;
  const commentPart = commentIdx >= 0 ? rawLine.slice(commentIdx) : '';

  const tokenRegex =
    /("(?:[^"\\]|\\.)*(?:"|$)|'(?:[^'\\]|\\.)*(?:'|$)|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b|->|==|!=|<=|>=|\/\/|\+=|-=|[=<>+\-*/]|[()[\]{}]|[.,:])/g;

  let out = '';
  let lastIndex = 0;
  let prevWord = '';
  let prevNonSpace = '';
  let parenDepth = 0;
  let inDefSig = false;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    const between = codePart.slice(lastIndex, match.index);
    out += escapeHtml(between);
    const trimmedBetween = between.trim();
    if (trimmedBetween) {
      prevNonSpace = trimmedBetween[trimmedBetween.length - 1];
    }

    const tok = match[0];
    const afterRest = codePart.slice(match.index + tok.length);
    const nextTrimmed = afterRest.trimStart();
    const nextChar = nextTrimmed[0] ?? '';

    if (tok.startsWith('"') || tok.startsWith("'")) {
      out += `<span class="py-str">${escapeHtml(tok)}</span>`;
      prevWord = '';
    } else if (/^\d/.test(tok)) {
      out += `<span class="py-num">${tok}</span>`;
      prevWord = '';
    } else if (/^(?:->|==|!=|<=|>=|\/\/|\+=|-=|[=<>+\-*/])$/.test(tok)) {
      out += `<span class="py-op">${escapeHtml(tok)}</span>`;
      prevWord = '';
    } else if (/^[()[\]{}]$/.test(tok)) {
      if (tok === '(') parenDepth++;
      else if (tok === ')') {
        parenDepth = Math.max(0, parenDepth - 1);
        if (parenDepth === 0) inDefSig = false;
      }
      const brCls = tok === '[' || tok === ']' ? 'py-br-sq' : 'py-br';
      out += `<span class="${brCls}">${tok}</span>`;
      prevWord = '';
    } else if (tok === '.' || tok === ',' || tok === ':') {
      out += `<span class="py-punc">${tok}</span>`;
      prevWord = '';
    } else {
      // Identifier
      let cls = 'py-var';
      if (tok === 'self') {
        cls = 'py-self';
      } else if (PY_KEYWORDS.has(tok)) {
        cls = 'py-kw';
        if (tok === 'def') inDefSig = true;
      } else if (PY_CONSTANTS.has(tok)) {
        cls = 'py-const';
      } else if (prevWord === 'def') {
        cls = 'py-def';
      } else if (prevWord === 'class' || PY_CLASSES.has(tok)) {
        cls = 'py-cls';
      } else if (PY_BUILTINS.has(tok)) {
        cls = 'py-bi';
      } else if (nextChar === '(') {
        cls = 'py-fn';
      } else if (prevNonSpace === '.') {
        cls = 'py-prop';
      } else if (
        prevWord === 'for' ||
        (inDefSig && parenDepth > 0 && prevNonSpace !== ':') ||
        (parenDepth > 0 && ((nextChar === '=' && !nextTrimmed.startsWith('==')) || nextChar === ':'))
      ) {
        cls = 'py-param';
      }
      out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
      prevWord = tok;
    }

    prevNonSpace = tok[tok.length - 1];
    lastIndex = match.index + tok.length;
  }
  out += escapeHtml(codePart.slice(lastIndex));

  if (commentPart) {
    out += `<span class="py-cmt">${escapeHtml(commentPart)}</span>`;
  }
  return out || '&nbsp;';
}

export interface CodeBlockOptions {
  title: string;
  startLine: number; // 1-based inclusive
  endLine: number;   // 1-based inclusive
  highlightLines?: number[];
  compact?: boolean;
  zoomable?: boolean;
  blockId?: string;
}

export function renderPythonWindow(opts: CodeBlockOptions): string {
  const hl = new Set(opts.highlightLines ?? []);
  const linesHtml: string[] = [];
  for (let ln = opts.startLine; ln <= opts.endLine; ln++) {
    const raw = PYTHON_LINES[ln - 1] ?? '';
    const isHl = hl.has(ln);
    linesHtml.push(
      `<div class="code-line${isHl ? ' is-hl' : ''}" data-line="${ln}">` +
        `<span class="code-ln">${ln}</span>` +
        `<span class="code-txt">${highlightPythonLine(raw)}</span>` +
      `</div>`,
    );
  }
  const zoomAttr = opts.zoomable !== false
    ? ` data-zoom-code="true" data-zoom-title="${escapeHtml(opts.title)}" data-zoom-start="${opts.startLine}" data-zoom-end="${opts.endLine}"`
    : '';
  const idAttr = opts.blockId ? ` id="${opts.blockId}"` : '';
  return `
    <div class="code-win${opts.compact ? ' code-win--compact' : ''}"${idAttr}${zoomAttr} tabindex="${opts.zoomable !== false ? '0' : '-1'}" role="${opts.zoomable !== false ? 'button' : 'region'}" aria-label="Cửa sổ mã ${escapeHtml(opts.title)} (nhấn để phóng to)">
      <div class="code-win__bar">
        <span class="code-dots"><i></i><i></i><i></i></span>
        <span class="code-win__title">${escapeHtml(opts.title)}</span>
        ${opts.zoomable !== false ? '<span class="code-win__hint"><svg class="ui-ico-xs" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 8.8 7.2M6.5 13.5h-4v-4M2.5 13.5l4.7-4.7"/></svg> Phóng to</span>' : ''}
      </div>
      <div class="code-win__body">${linesHtml.join('')}</div>
    </div>
  `;
}

export function updateCodeHighlight(container: Element | null, highlightLines: number[]): void {
  if (!container) return;
  const hl = new Set(highlightLines);
  container.querySelectorAll<HTMLElement>('.code-line').forEach((row) => {
    const ln = Number(row.dataset.line);
    row.classList.toggle('is-hl', hl.has(ln));
  });
}
