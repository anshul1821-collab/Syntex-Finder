/**
 * Syntax Fixer — Custom Code Editor & Pure-Drag Highlighted Code View
 * Transparent <textarea> over syntax-highlighted <pre> mirror + synced gutter.
 * No bracket/quote auto-closing; dynamic read-only & row-slot line protection.
 */
(function (root) {
  'use strict';

  var CODE_LINE_HEIGHT = 34;
  var CODE_PAD_Y = 14;

  var C_KEYWORDS = {
    'int': true, 'return': true, 'for': true, 'if': true,
    'else': true, 'while': true, 'void': true, 'char': true,
    'float': true, 'double': true
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Highlight format specifiers (%d, %s, %c, %f, \n) inside a string literal.
   */
  function highlightStringContent(rawStr) {
    var out = '';
    var i = 0;
    while (i < rawStr.length) {
      var ch = rawStr.charAt(i);
      if (ch === '%' && i + 1 < rawStr.length && /[dscfux]/.test(rawStr.charAt(i + 1))) {
        out += '<span class="tok-format">' + escapeHtml(rawStr.slice(i, i + 2)) + '</span>';
        i += 2;
      } else if (ch === '\\' && i + 1 < rawStr.length) {
        out += '<span class="tok-format">' + escapeHtml(rawStr.slice(i, i + 2)) + '</span>';
        i += 2;
      } else {
        out += escapeHtml(ch);
        i += 1;
      }
    }
    return '<span class="tok-string">' + out + '</span>';
  }

  /**
   * Tokenize and produce syntax-highlighted HTML for one single line (or full source line-by-line),
   * tracking matching brace/paren positions for the current caret.
   */
  function findMatchingBracketPair(text, caretIdx) {
    if (caretIdx == null || caretIdx < 0) return null;
    var pairs = { '{': '}', '}': '{', '(': ')', ')': '(' };
    var openers = { '{': '}', '(': ')' };
    var closers = { '}': '{', ')': '(' };

    var checkIdx = -1;
    if (caretIdx < text.length && pairs[text.charAt(caretIdx)]) {
      checkIdx = caretIdx;
    } else if (caretIdx > 0 && pairs[text.charAt(caretIdx - 1)]) {
      checkIdx = caretIdx - 1;
    }
    if (checkIdx === -1) return null;

    var ch = text.charAt(checkIdx);
    var target = pairs[ch];
    var dir = openers[ch] ? 1 : -1;
    var depth = 0;
    var pos = checkIdx;

    // Scan skipping strings, char literals, and // or /* */ comments
    var nonCode = {};
    var si = 0;
    while (si < text.length) {
      var sc = text.charAt(si);
      if (sc === '/' && text.charAt(si + 1) === '/') {
        while (si < text.length && text.charAt(si) !== '\n') { nonCode[si] = true; si++; }
      } else if (sc === '/' && text.charAt(si + 1) === '*') {
        nonCode[si] = true; nonCode[si + 1] = true; si += 2;
        while (si < text.length && !(text.charAt(si) === '*' && text.charAt(si + 1) === '/')) { nonCode[si] = true; si++; }
        if (si < text.length) { nonCode[si] = true; nonCode[si + 1] = true; si += 2; }
      } else if (sc === '"' || sc === '\'') {
        var q = sc;
        nonCode[si] = true; si++;
        while (si < text.length && text.charAt(si) !== '\n') {
          nonCode[si] = true;
          if (text.charAt(si) === '\\' && si + 1 < text.length) {
            si++; nonCode[si] = true; si++; continue;
          }
          if (text.charAt(si) === q) { si++; break; }
          si++;
        }
      } else {
        si++;
      }
    }
    if (nonCode[checkIdx]) return null;

    while (pos >= 0 && pos < text.length) {
      if (!nonCode[pos]) {
        var c = text.charAt(pos);
        if (c === ch) depth++;
        else if (c === target) {
          depth--;
          if (depth === 0) {
            return { a: checkIdx, b: pos };
          }
        }
      }
      pos += dir;
    }
    return null;
  }

  function highlightLineHtml(lineText, lineOffset, matchPair, inBlockCommentObj) {
    var html = '';
    var i = 0;
    var len = lineText.length;

    // Check preprocessor line (if not inside block comment)
    if (!inBlockCommentObj.active && /^\s*#/.test(lineText)) {
      var commentAt = lineText.indexOf('//');
      if (commentAt !== -1) {
        html += '<span class="tok-preproc">' + escapeHtml(lineText.slice(0, commentAt)) + '</span>';
        html += '<span class="tok-comment">' + escapeHtml(lineText.slice(commentAt)) + '</span>';
      } else {
        html += '<span class="tok-preproc">' + escapeHtml(lineText) + '</span>';
      }
      return html;
    }

    while (i < len) {
      var ch = lineText.charAt(i);
      var absIdx = lineOffset + i;
      var isMatched = matchPair && (absIdx === matchPair.a || absIdx === matchPair.b);

      if (inBlockCommentObj.active) {
        var endIdx = lineText.indexOf('*/', i);
        if (endIdx === -1) {
          html += '<span class="tok-comment">' + escapeHtml(lineText.slice(i)) + '</span>';
          break;
        } else {
          html += '<span class="tok-comment">' + escapeHtml(lineText.slice(i, endIdx + 2)) + '</span>';
          inBlockCommentObj.active = false;
          i = endIdx + 2;
          continue;
        }
      }

      if (ch === '/' && lineText.charAt(i + 1) === '/') {
        html += '<span class="tok-comment">' + escapeHtml(lineText.slice(i)) + '</span>';
        break;
      }

      if (ch === '/' && lineText.charAt(i + 1) === '*') {
        var closeBlock = lineText.indexOf('*/', i + 2);
        if (closeBlock === -1) {
          inBlockCommentObj.active = true;
          html += '<span class="tok-comment">' + escapeHtml(lineText.slice(i)) + '</span>';
          break;
        } else {
          html += '<span class="tok-comment">' + escapeHtml(lineText.slice(i, closeBlock + 2)) + '</span>';
          i = closeBlock + 2;
          continue;
        }
      }

      if (ch === '"') {
        var sEnd = i + 1;
        while (sEnd < len) {
          if (lineText.charAt(sEnd) === '\\' && sEnd + 1 < len) {
            sEnd += 2;
            continue;
          }
          if (lineText.charAt(sEnd) === '"') {
            sEnd += 1;
            break;
          }
          sEnd += 1;
        }
        html += highlightStringContent(lineText.slice(i, sEnd));
        i = sEnd;
        continue;
      }

      if (ch === '\'') {
        var cEnd = i + 1;
        while (cEnd < len) {
          if (lineText.charAt(cEnd) === '\\' && cEnd + 1 < len) {
            cEnd += 2;
            continue;
          }
          if (lineText.charAt(cEnd) === '\'') {
            cEnd += 1;
            break;
          }
          cEnd += 1;
        }
        html += '<span class="tok-string">' + escapeHtml(lineText.slice(i, cEnd)) + '</span>';
        i = cEnd;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        var nEnd = i + 1;
        while (nEnd < len && /[0-9.]/.test(lineText.charAt(nEnd))) nEnd++;
        html += '<span class="tok-number">' + escapeHtml(lineText.slice(i, nEnd)) + '</span>';
        i = nEnd;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        var idEnd = i + 1;
        while (idEnd < len && /[A-Za-z0-9_]/.test(lineText.charAt(idEnd))) idEnd++;
        var word = lineText.slice(i, idEnd);
        if (C_KEYWORDS[word]) {
          html += '<span class="tok-keyword">' + escapeHtml(word) + '</span>';
        } else if (word === 'printf' || lineText.slice(idEnd).match(/^\s*\(/)) {
          html += '<span class="tok-func">' + escapeHtml(word) + '</span>';
        } else {
          html += '<span class="tok-ident">' + escapeHtml(word) + '</span>';
        }
        i = idEnd;
        continue;
      }

      if (ch === '{' || ch === '}') {
        html += '<span class="tok-brace' + (isMatched ? ' tok-brace-match' : '') + '">' + escapeHtml(ch) + '</span>';
        i += 1;
        continue;
      }

      if (ch === '(' || ch === ')') {
        html += '<span class="tok-paren' + (isMatched ? ' tok-brace-match' : '') + '">' + escapeHtml(ch) + '</span>';
        i += 1;
        continue;
      }

      if ('+-*/%=<>!&|'.indexOf(ch) !== -1) {
        html += '<span class="tok-op">' + escapeHtml(ch) + '</span>';
        i += 1;
        continue;
      }

      html += escapeHtml(ch);
      i += 1;
    }

    return html;
  }

  function getLineIndexFromPos(text, pos) {
    return text.slice(0, Math.max(0, pos)).split('\n').length - 1;
  }

  function getLineOffsets(lines) {
    var offsets = [];
    var acc = 0;
    for (var i = 0; i < lines.length; i++) {
      offsets.push(acc);
      acc += lines[i].length + 1;
    }
    return offsets;
  }

  /**
   * Create the interactive code editor (for EDIT and MIXED modes).
   */
  function createCodeEditor(container, options) {
    options = options || {};
    container.innerHTML = '';

    var shell = document.createElement('div');
    shell.className = 'editor-shell';

    var gutter = document.createElement('div');
    gutter.className = 'editor-gutter';
    gutter.setAttribute('aria-hidden', 'true');

    var viewport = document.createElement('div');
    viewport.className = 'editor-viewport';

    var lineBgLayer = document.createElement('div');
    lineBgLayer.className = 'editor-line-bg-layer';
    lineBgLayer.setAttribute('aria-hidden', 'true');

    var pre = document.createElement('pre');
    pre.className = 'editor-pre';
    pre.setAttribute('aria-hidden', 'true');

    var textarea = document.createElement('textarea');
    textarea.className = 'editor-textarea';
    textarea.setAttribute('spellcheck', 'false');
    textarea.setAttribute('autocomplete', 'off');
    textarea.setAttribute('autocorrect', 'off');
    textarea.setAttribute('autocapitalize', 'off');
    textarea.setAttribute('wrap', 'off');
    textarea.setAttribute(
      'aria-label',
      'C code editor. Press Tab to insert 4 spaces. Press Escape to leave the editor and navigate buttons.'
    );

    var slotOverlay = document.createElement('div');
    slotOverlay.className = 'slot-overlay-layer';

    viewport.appendChild(lineBgLayer);
    viewport.appendChild(pre);
    viewport.appendChild(textarea);
    viewport.appendChild(slotOverlay);

    shell.appendChild(gutter);
    shell.appendChild(viewport);
    container.appendChild(shell);

    var footerHint = document.createElement('div');
    footerHint.className = 'editor-esc-hint';
    footerHint.innerHTML = '<span>Tab = 4 spaces &bull; Enter = auto-indent &bull; Ctrl+Z / Ctrl+Y = undo/redo</span><span>Esc = exit editor</span>';
    container.appendChild(footerHint);

    // Editor internal state
    var protectedSpecs = []; // [{ initialIndex, text, isSlot, slotId }]
    var currentProtectedIndices = {};
    var slotValues = {}; // slotId -> { tileId, text, isWrong }
    var activeErrors = []; // [{ line, code, message }]
    var difficulty = options.difficulty || 'junior';
    var hintLine = null;
    var repairedLines = {};
    var phaseLineSet = null; // { lineNum: true } 1-indexed
    var lastSlotsRenderKey = '';

    var lastGoodValue = '';
    var lastGoodSelStart = 0;
    var lastGoodSelEnd = 0;

    // Fallback custom undo/redo stack (for programmatic edits if execCommand unavailable)
    var useFallbackUndo = false;
    var undoStack = [];
    var redoStack = [];

    function pushFallbackSnapshot(val, s, e) {
      var top = undoStack[undoStack.length - 1];
      if (top && top.value === val) return;
      undoStack.push({ value: val, start: s, end: e });
      if (undoStack.length > 100) undoStack.shift();
      redoStack = [];
    }

    function buildProtectedSpecs(code, readOnlyLines) {
      var lines = code.split('\n');
      var roSet = {};
      (readOnlyLines || []).forEach(function (ln) { roSet[ln - 1] = true; });
      protectedSpecs = [];
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^\s*\{\{slot:([a-zA-Z0-9_]+)\}\}\s*$/);
        if (m) {
          protectedSpecs.push({ initialIndex: i, text: lines[i], isSlot: true, slotId: m[1] });
        } else if (roSet[i]) {
          protectedSpecs.push({ initialIndex: i, text: lines[i], isSlot: false, slotId: null });
        }
      }
    }

    function matchProtectedIndices(lines) {
      var map = {};
      var cursor = 0;
      for (var p = 0; p < protectedSpecs.length; p++) {
        var spec = protectedSpecs[p];
        var found = -1;
        for (var i = cursor; i < lines.length; i++) {
          if (lines[i] === spec.text) {
            if (spec.initialIndex === 0 && i !== 0) {
              // Top read-only line must remain on line 1
              break;
            }
            found = i;
            break;
          }
        }
        if (found === -1) return null;
        map[found] = spec;
        cursor = found + 1;
      }
      return map;
    }

    function isPosTouchingProtected(selStart, selEnd, val, inputType) {
      var lines = val.split('\n');
      var offsets = getLineOffsets(lines);
      var startLine = getLineIndexFromPos(val, selStart);
      var endLine = getLineIndexFromPos(val, selEnd);

      for (var ln = startLine; ln <= endLine; ln++) {
        if (currentProtectedIndices[ln]) {
          return currentProtectedIndices[ln];
        }
      }

      if (selStart === selEnd) {
        if (inputType === 'deleteContentBackward' && startLine > 0) {
          var col = selStart - offsets[startLine];
          if (col === 0 && currentProtectedIndices[startLine - 1]) {
            return currentProtectedIndices[startLine - 1];
          }
        }
        if (inputType === 'deleteContentForward' && startLine + 1 < lines.length) {
          var lineEnd = offsets[startLine] + lines[startLine].length;
          if (selStart === lineEnd && currentProtectedIndices[startLine + 1]) {
            return currentProtectedIndices[startLine + 1];
          }
        }
      }
      return null;
    }

    function triggerProtectedFeedback(spec) {
      shell.classList.remove('anim-shake');
      void shell.offsetWidth;
      shell.classList.add('anim-shake');
      if (typeof options.onProtectedEdit === 'function') {
        options.onProtectedEdit(Boolean(spec && spec.isSlot));
      }
    }

    function updateRowSlotPositions() {
      var btns = slotOverlay.querySelectorAll('.code-row-slot');
      var lines = textarea.value.split('\n');
      var rowBySlotId = {};
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^\s*\{\{slot:([a-zA-Z0-9_]+)\}\}\s*$/);
        if (m) rowBySlotId[m[1]] = i;
      }
      for (var b = 0; b < btns.length; b++) {
        var sid = btns[b].getAttribute('data-slot-id');
        if (Object.prototype.hasOwnProperty.call(rowBySlotId, sid)) {
          var topPx = CODE_PAD_Y + rowBySlotId[sid] * CODE_LINE_HEIGHT;
          btns[b].style.top = (topPx + 3) + 'px';
        }
      }
    }

    function ensureCaretVisible() {
      if (!shell || typeof shell.clientHeight !== 'number' || !shell.clientHeight) return;
      var val = textarea.value;
      var pos = textarea.selectionStart || 0;
      var lineIdx = getLineIndexFromPos(val, pos);
      var lineStart = val.lastIndexOf('\n', pos - 1) + 1;
      var col = pos - lineStart;

      // Vertical bounds check inside single scroll container
      var yTop = CODE_PAD_Y + lineIdx * CODE_LINE_HEIGHT;
      var yBot = yTop + CODE_LINE_HEIGHT + 16;
      if (yTop < shell.scrollTop + 8) {
        shell.scrollTop = Math.max(0, yTop - 14);
      } else if (yBot > shell.scrollTop + shell.clientHeight) {
        shell.scrollTop = yBot - shell.clientHeight;
      }

      // Horizontal bounds check (approximate 9.6px char advance at 16px monospace + gutter)
      var gutterW = (gutter && gutter.offsetWidth) || 64;
      var visibleCodeW = Math.max(120, shell.clientWidth - gutterW);
      var caretX = col * 9.6 + 18;
      if (caretX < shell.scrollLeft + 24) {
        shell.scrollLeft = Math.max(0, caretX - 36);
      } else if (caretX > shell.scrollLeft + visibleCodeW - 28) {
        shell.scrollLeft = caretX - visibleCodeW + 48;
      }
    }

    function scrollToLine(lineNum) {
      if (!shell || !lineNum || lineNum < 1) return;
      if (typeof shell.clientHeight !== 'number' || !shell.clientHeight) return;
      var yTop = CODE_PAD_Y + (lineNum - 1) * CODE_LINE_HEIGHT;
      var yBot = yTop + CODE_LINE_HEIGHT + 22;
      if (yTop < shell.scrollTop + 14) {
        shell.scrollTop = Math.max(0, yTop - 14);
      } else if (yBot > shell.scrollTop + shell.clientHeight) {
        shell.scrollTop = Math.max(0, yBot - shell.clientHeight);
      }
    }

    function renderRowSlots() {
      var lines = textarea.value.split('\n');
      var slotDefs = [];
      for (var i = 0; i < lines.length; i++) {
        var m = lines[i].match(/^\s*\{\{slot:([a-zA-Z0-9_]+)\}\}\s*$/);
        if (!m) continue;
        slotDefs.push({ slotId: m[1], lineIdx: i });
      }
      var nextKey = slotDefs.map(function (sd) {
        var p = slotValues[sd.slotId];
        return sd.slotId + ':' + (p ? (p.tileId + '|' + p.text + '|' + (p.isWrong ? '1' : '0')) : '_');
      }).join(';;');

      if (nextKey === lastSlotsRenderKey && slotOverlay.querySelectorAll('.code-row-slot').length === slotDefs.length) {
        updateRowSlotPositions();
        return;
      }
      lastSlotsRenderKey = nextKey;

      slotOverlay.innerHTML = '';
      for (var sIdx = 0; sIdx < slotDefs.length; sIdx++) {
        var slotId = slotDefs[sIdx].slotId;
        var placed = slotValues[slotId];
        var topPx = CODE_PAD_Y + slotDefs[sIdx].lineIdx * CODE_LINE_HEIGHT;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'code-row-slot';
        if (placed) {
          btn.classList.add('is-filled');
          if (placed.isWrong) btn.classList.add('is-wrong');
          btn.textContent = placed.text + '   (click or drag to remove)';
          btn.setAttribute('aria-label', 'Slot ' + slotId + ' filled with ' + placed.text + '. Press Enter to remove or drop another tile.');
        } else {
          btn.textContent = '?  Drop piece here';
          btn.setAttribute('aria-label', 'Empty symbol slot ' + slotId + '. Select a tile from the tray and press Enter to place.');
        }
        btn.setAttribute('data-slot-id', slotId);
        btn.style.top = (topPx + 3) + 'px';
        slotOverlay.appendChild(btn);
      }
      if (typeof options.onSlotsRendered === 'function') {
        options.onSlotsRendered(slotOverlay);
      }
    }

    function render() {
      var val = textarea.value;
      var lines = val.split('\n');
      var activeLine = getLineIndexFromPos(val, textarea.selectionStart);
      var matchPair = findMatchingBracketPair(val, textarea.selectionStart);

      var errorByLine = {};
      for (var e = 0; e < activeErrors.length; e++) {
        var ln1 = activeErrors[e].line;
        if (!errorByLine[ln1]) errorByLine[ln1] = activeErrors[e];
      }

      var diffCfg = (root.SyntaxState && root.SyntaxState.DIFFICULTIES[difficulty]) || { markerStyle: 'standard' };
      var showSquiggle = diffCfg.markerStyle !== 'gutter';
      var showErrorTint = diffCfg.markerStyle === 'full';

      // Render Gutter, Line Backgrounds & Highlighted Pre
      var gutterHtml = '';
      var bgHtml = '';
      var preHtml = '';
      var blockCommentState = { active: false };
      var offset = 0;

      for (var i = 0; i < lines.length; i++) {
        var lineNum = i + 1;
        var lineText = lines[i];
        var isSlotLine = Boolean(currentProtectedIndices[i] && currentProtectedIndices[i].isSlot);
        var isLocked = Boolean(currentProtectedIndices[i] && !isSlotLine);
        var err = errorByLine[lineNum];
        var isHint = hintLine === lineNum;
        var isRepaired = Boolean(repairedLines[lineNum]);
        var isPhase = Boolean(phaseLineSet && phaseLineSet[lineNum]);

        // Gutter
        var gCls = 'gutter-row';
        if (i === activeLine) gCls += ' is-active';
        if (isLocked) gCls += ' is-locked';
        gutterHtml += '<div class="' + gCls + '">';
        if (err) {
          gutterHtml += '<button type="button" class="gutter-error-btn" data-err-line="' + lineNum + '" aria-label="Explain error on line ' + lineNum + '">!</button>';
        }
        gutterHtml += '<span>' + lineNum + '</span></div>';

        // Line Background
        var bgCls = 'editor-line-bg';
        if (isRepaired) bgCls += ' is-repaired';
        else if (isHint) bgCls += ' is-hint';
        else if (err && showErrorTint) bgCls += ' is-error-tint';
        else if (isLocked) bgCls += ' is-locked';
        else if (isPhase) bgCls += ' is-phase';
        else if (i === activeLine) bgCls += ' is-active';
        bgHtml += '<div class="' + bgCls + '"></div>';

        // Pre highlighted line
        var lineCls = 'code-line-wrap';
        if (err && showSquiggle) lineCls += ' has-squiggle';
        var innerHtml;
        if (isSlotLine) {
          // Keep invisible placeholder text length exact while slot widget renders above it
          innerHtml = '<span style="opacity:0">' + escapeHtml(lineText) + '</span>';
        } else {
          innerHtml = lineText.length > 0
            ? highlightLineHtml(lineText, offset, matchPair, blockCommentState)
            : '\u200B';
        }
        preHtml += '<span class="' + lineCls + '">' + innerHtml + '</span>';
        offset += lineText.length + 1;
      }

      gutter.innerHTML = gutterHtml;
      lineBgLayer.innerHTML = bgHtml;
      pre.innerHTML = preHtml;
      renderRowSlots();
      updateRowSlotPositions();
    }

    function insertTextPreservingUndo(textToInsert) {
      var s = textarea.selectionStart;
      var e = textarea.selectionEnd;
      var prevVal = textarea.value;
      pushFallbackSnapshot(prevVal, s, e);

      var ok = false;
      try {
        if (typeof document.execCommand === 'function') {
          ok = document.execCommand('insertText', false, textToInsert);
        }
      } catch (err) {
        ok = false;
      }

      if (!ok || textarea.value === prevVal) {
        useFallbackUndo = true;
        textarea.value = prevVal.slice(0, s) + textToInsert + prevVal.slice(e);
        textarea.selectionStart = textarea.selectionEnd = s + textToInsert.length;
        handleInputChange();
      }
    }

    function applyFallbackUndo(isRedo) {
      var sourceStack = isRedo ? redoStack : undoStack;
      var destStack = isRedo ? undoStack : redoStack;
      if (sourceStack.length === 0) return false;
      destStack.push({
        value: textarea.value,
        start: textarea.selectionStart,
        end: textarea.selectionEnd
      });
      var snap = sourceStack.pop();
      textarea.value = snap.value;
      textarea.selectionStart = snap.start;
      textarea.selectionEnd = snap.end;
      lastGoodValue = snap.value;
      lastGoodSelStart = snap.start;
      lastGoodSelEnd = snap.end;
      var matched = matchProtectedIndices(snap.value.split('\n'));
      if (matched) currentProtectedIndices = matched;
      render();
      if (typeof options.onChange === 'function') options.onChange(getComposedCode());
      return true;
    }

    function handleInputChange() {
      var nextVal = textarea.value;
      var lines = nextVal.split('\n');
      var matched = matchProtectedIndices(lines);

      if (!matched) {
        // Revert forbidden modification to read-only or slot line
        var prevLines = lastGoodValue.split('\n');
        var badSpec = null;
        for (var idx in currentProtectedIndices) {
          if (lines[idx] !== prevLines[idx]) {
            badSpec = currentProtectedIndices[idx];
            break;
          }
        }
        textarea.value = lastGoodValue;
        textarea.selectionStart = lastGoodSelStart;
        textarea.selectionEnd = lastGoodSelEnd;
        triggerProtectedFeedback(badSpec);
        render();
        return;
      }

      // Clear error marker for edited lines and shift markers below inserted/deleted lines
      var oldLines = lastGoodValue.split('\n');
      var lineDelta = lines.length - oldLines.length;
      if (activeErrors.length > 0 || hintLine !== null) {
        var firstDiff = 0;
        var minLen = Math.min(oldLines.length, lines.length);
        while (firstDiff < minLen && oldLines[firstDiff] === lines[firstDiff]) {
          firstDiff++;
        }
        if (activeErrors.length > 0) {
          activeErrors = activeErrors.reduce(function (acc, er) {
            var lIdx = er.line - 1;
            if (lineDelta === 0) {
              if (lines[lIdx] === oldLines[lIdx]) acc.push(er);
            } else if (lIdx < firstDiff) {
              acc.push(er);
            } else if (lIdx > firstDiff) {
              var shiftedLine = er.line + lineDelta;
              if (shiftedLine >= 1 && shiftedLine <= lines.length) {
                acc.push({ line: shiftedLine, col: er.col, code: er.code, message: er.message, isMainTypo: er.isMainTypo });
              }
            }
            return acc;
          }, []);
        }
        if (hintLine !== null && lineDelta !== 0) {
          var hIdx = hintLine - 1;
          if (hIdx === firstDiff) {
            hintLine = null;
          } else if (hIdx > firstDiff) {
            var nextH = hintLine + lineDelta;
            hintLine = (nextH >= 1 && nextH <= lines.length) ? nextH : null;
          }
        }
      }

      currentProtectedIndices = matched;
      pushFallbackSnapshot(lastGoodValue, lastGoodSelStart, lastGoodSelEnd);
      lastGoodValue = nextVal;
      lastGoodSelStart = textarea.selectionStart;
      lastGoodSelEnd = textarea.selectionEnd;
      repairedLines = {};
      render();
      ensureCaretVisible();

      if (typeof options.onFirstInteraction === 'function') options.onFirstInteraction();
      if (typeof options.onChange === 'function') options.onChange(getComposedCode());
    }

    // Event bindings
    textarea.addEventListener('beforeinput', function (ev) {
      if (typeof options.onFirstInteraction === 'function') options.onFirstInteraction();
      var type = ev.inputType || '';
      if (type === 'historyUndo' && useFallbackUndo) {
        ev.preventDefault();
        applyFallbackUndo(false);
        return;
      }
      if (type === 'historyRedo' && useFallbackUndo) {
        ev.preventDefault();
        applyFallbackUndo(true);
        return;
      }
      if (type.indexOf('insert') === 0 || type.indexOf('delete') === 0) {
        var hit = isPosTouchingProtected(textarea.selectionStart, textarea.selectionEnd, textarea.value, type);
        if (hit) {
          ev.preventDefault();
          triggerProtectedFeedback(hit);
        }
      }
    });

    textarea.addEventListener('input', handleInputChange);
    textarea.addEventListener('focus', function () {
      shell.classList.add('is-focused');
      render();
    });
    textarea.addEventListener('blur', function () {
      shell.classList.remove('is-focused');
    });
    textarea.addEventListener('click', function () {
      lastGoodSelStart = textarea.selectionStart;
      lastGoodSelEnd = textarea.selectionEnd;
      render();
      ensureCaretVisible();
    });
    textarea.addEventListener('keyup', function (ev) {
      if (ev.key.indexOf('Arrow') === 0 || ev.key === 'Home' || ev.key === 'End' || ev.key === 'PageUp' || ev.key === 'PageDown') {
        lastGoodSelStart = textarea.selectionStart;
        lastGoodSelEnd = textarea.selectionEnd;
        render();
        ensureCaretVisible();
      }
    });

    textarea.addEventListener('keydown', function (ev) {
      if (typeof options.onFirstInteraction === 'function') options.onFirstInteraction();

      // Reliable PageUp / PageDown inside single-scroll .editor-shell
      if (ev.key === 'PageUp' || ev.key === 'PageDown') {
        ev.preventDefault();
        var pgVal = textarea.value;
        var pgLines = pgVal.split('\n');
        var pgOffsets = getLineOffsets(pgLines);
        var curPos = textarea.selectionStart || 0;
        var curLine = getLineIndexFromPos(pgVal, curPos);
        var curCol = curPos - pgOffsets[curLine];
        var visLines = shell && shell.clientHeight ? Math.max(1, Math.floor(shell.clientHeight / CODE_LINE_HEIGHT) - 1) : 6;
        var dir = ev.key === 'PageDown' ? 1 : -1;
        var tgtLine = Math.max(0, Math.min(pgLines.length - 1, curLine + dir * visLines));
        var tgtCol = Math.min(curCol, pgLines[tgtLine].length);
        textarea.selectionStart = textarea.selectionEnd = pgOffsets[tgtLine] + tgtCol;
        lastGoodSelStart = lastGoodSelEnd = textarea.selectionStart;
        render();
        ensureCaretVisible();
        return;
      }

      // Esc releases focus for keyboard navigation
      if (ev.key === 'Escape') {
        ev.preventDefault();
        textarea.blur();
        return;
      }

      // Undo / Redo fallback handling when needed
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
        var k = ev.key.toLowerCase();
        if (k === 'z' && !ev.shiftKey && useFallbackUndo) {
          ev.preventDefault();
          applyFallbackUndo(false);
          return;
        }
        if ((k === 'y' || (k === 'z' && ev.shiftKey)) && useFallbackUndo) {
          ev.preventDefault();
          applyFallbackUndo(true);
          return;
        }
      }

      // Tab inserts 4 spaces
      if (ev.key === 'Tab') {
        ev.preventDefault();
        var hitTab = isPosTouchingProtected(textarea.selectionStart, textarea.selectionEnd, textarea.value, 'insertText');
        if (hitTab) {
          triggerProtectedFeedback(hitTab);
          return;
        }
        insertTextPreservingUndo('    ');
        return;
      }

      // Enter auto-indents to current line + extra 4 spaces after {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var hitEnter = isPosTouchingProtected(textarea.selectionStart, textarea.selectionEnd, textarea.value, 'insertLineBreak');
        if (hitEnter) {
          triggerProtectedFeedback(hitEnter);
          return;
        }
        var val = textarea.value;
        var pos = textarea.selectionStart;
        var lineStart = val.lastIndexOf('\n', pos - 1) + 1;
        var linePrefix = val.slice(lineStart, pos);
        var indentMatch = linePrefix.match(/^([ \t]*)/);
        var indent = indentMatch ? indentMatch[1] : '';
        var trimmed = linePrefix.replace(/\s+$/, '');
        if (trimmed.charAt(trimmed.length - 1) === '{') {
          indent += '    ';
        }
        insertTextPreservingUndo('\n' + indent);
        return;
      }

      // NOTE: Intentionally do NOT auto-close {, (, [, ", or '
    });

    gutter.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-err-line]');
      if (!btn) return;
      var ln = Number(btn.getAttribute('data-err-line'));
      for (var i = 0; i < activeErrors.length; i++) {
        if (activeErrors[i].line === ln) {
          if (typeof options.onErrorMarkerClick === 'function') {
            options.onErrorMarkerClick(activeErrors[i]);
          }
          break;
        }
      }
    });

    function getComposedCode() {
      return textarea.value.replace(/\{\{slot:([a-zA-Z0-9_]+)\}\}/g, function (_, id) {
        return slotValues[id] ? slotValues[id].text : '';
      });
    }

    function setLevel(level) {
      buildProtectedSpecs(level.starterCode, level.readOnlyLines || []);
      slotValues = {};
      activeErrors = [];
      hintLine = null;
      repairedLines = {};
      phaseLineSet = null;
      lastSlotsRenderKey = '';
      undoStack = [];
      redoStack = [];
      useFallbackUndo = false;
      textarea.value = level.starterCode;
      lastGoodValue = level.starterCode;
      lastGoodSelStart = 0;
      lastGoodSelEnd = 0;
      currentProtectedIndices = matchProtectedIndices(level.starterCode.split('\n')) || {};
      shell.scrollTop = 0;
      shell.scrollLeft = 0;
      textarea.scrollTop = 0;
      textarea.scrollLeft = 0;
      render();
    }

    function setRawCode(code) {
      textarea.value = code;
      lastGoodValue = code;
      lastGoodSelStart = Math.min(lastGoodSelStart, code.length);
      lastGoodSelEnd = Math.min(lastGoodSelEnd, code.length);
      activeErrors = [];
      hintLine = null;
      repairedLines = {};
      lastSlotsRenderKey = '';
      var matched = matchProtectedIndices(code.split('\n'));
      currentProtectedIndices = matched || {};
      render();
    }

    function setSlotValue(slotId, tileObj) {
      if (tileObj) slotValues[slotId] = tileObj;
      else delete slotValues[slotId];
      lastSlotsRenderKey = '';
      renderRowSlots();
    }

    function getSlotValues() {
      return slotValues;
    }

    function setErrors(errors, diff) {
      activeErrors = Array.isArray(errors) ? errors.slice() : [];
      if (diff) difficulty = diff;
      render();
    }

    function setDifficulty(diff) {
      difficulty = diff;
      render();
    }

    function setHintLine(ln) {
      hintLine = ln || null;
      render();
    }

    function setPhaseRange(linesList) {
      if (!linesList || linesList.length === 0) {
        phaseLineSet = null;
      } else {
        phaseLineSet = {};
        for (var p = 0; p < linesList.length; p++) {
          phaseLineSet[linesList[p]] = true;
        }
      }
      render();
    }

    function flashRepaired() {
      var lines = textarea.value.split('\n');
      repairedLines = {};
      for (var i = 1; i <= lines.length; i++) {
        repairedLines[i] = true;
      }
      render();
    }

    return {
      setLevel: setLevel,
      setRawCode: setRawCode,
      getRawCode: function () { return textarea.value; },
      getComposedCode: getComposedCode,
      setSlotValue: setSlotValue,
      getSlotValues: getSlotValues,
      setErrors: setErrors,
      setDifficulty: setDifficulty,
      setHintLine: setHintLine,
      scrollToLine: scrollToLine,
      setPhaseRange: setPhaseRange,
      flashRepaired: flashRepaired,
      getSlotContainer: function () { return slotOverlay; },
      focus: function () { textarea.focus(); },
      getTextarea: function () { return textarea; }
    };
  }

  /**
   * Create the Unified Drag-and-Drop Coding Puzzle Board (for all 10 levels).
   * Supports inline slots, full-row slots, culprit replacement chips, and ordered Arrange-the-Code blocks.
   */
  function createDragCodeView(container, options) {
    options = options || {};
    container.innerHTML = '';

    var shell = document.createElement('div');
    shell.className = 'editor-shell puzzle-board-shell';

    var gutter = document.createElement('div');
    gutter.className = 'editor-gutter';
    gutter.setAttribute('aria-hidden', 'true');

    var codeView = document.createElement('div');
    codeView.className = 'drag-code-view puzzle-board-view';

    shell.appendChild(gutter);
    shell.appendChild(codeView);
    container.appendChild(shell);

    var footerHint = document.createElement('div');
    footerHint.className = 'editor-esc-hint';
    footerHint.innerHTML = '<span>Drag a puzzle tile into a glowing slot, or tap a tile then tap a slot!</span><span>PUZZLE BOARD</span>';
    container.appendChild(footerHint);

    var currentLevel = null;
    var activePuzzle = null;
    var slotValues = {};
    var activeErrors = [];
    var hintLine = null;
    var phaseLineSet = null;
    var wrongFlashSlotId = null;
    var wrongFlashTimer = null;
    var repairedAll = false;
    var difficulty = options.difficulty || 'junior';

    function getActiveTemplate() {
      return (activePuzzle && activePuzzle.template) ? activePuzzle.template : (currentLevel ? currentLevel.starterCode : '');
    }

    function getActiveSlots() {
      return (activePuzzle && Array.isArray(activePuzzle.slots))
        ? activePuzzle.slots
        : (currentLevel && Array.isArray(currentLevel.slots) ? currentLevel.slots : []);
    }

    function getSlotDef(slotId) {
      var list = getActiveSlots();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === slotId) return list[i];
      }
      return null;
    }

    function formatDisplayCode(txt) {
      // Keep display crisp while preserving exact text in validation
      return String(txt || '').replace(/^\s{2,}/, '');
    }

    function render() {
      if (!currentLevel) return;
      var lines = getActiveTemplate().split('\n');
      var errorByLine = {};
      for (var e = 0; e < activeErrors.length; e++) {
        if (!errorByLine[activeErrors[e].line]) errorByLine[activeErrors[e].line] = activeErrors[e];
      }

      var isArrange = Boolean(activePuzzle && activePuzzle.type === 'ARRANGE_CODE');
      shell.classList.toggle('is-arrange-shell', isArrange);
      codeView.classList.toggle('is-arrange-mode', isArrange);

      var gutterHtml = '';
      codeView.innerHTML = '';
      var blockCommentState = { active: false };
      var offset = 0;

      for (var i = 0; i < lines.length; i++) {
        var lineNum = i + 1;
        var lineText = lines[i];
        var err = errorByLine[lineNum];
        var isPhase = Boolean(phaseLineSet && phaseLineSet[lineNum]);

        gutterHtml += '<div class="gutter-row' + (isPhase ? ' is-phase-num' : '') + '">';
        if (err) {
          gutterHtml += '<button type="button" class="gutter-error-btn" data-err-line="' + lineNum + '" aria-label="Explain error on line ' + lineNum + '">!</button>';
        }
        gutterHtml += '<span>' + lineNum + '</span></div>';

        var lineEl = document.createElement('div');
        lineEl.className = 'drag-code-line';
        if (isArrange) lineEl.classList.add('is-arrange-row');
        if (repairedAll) lineEl.classList.add('is-repaired');
        else if (hintLine === lineNum) lineEl.classList.add('is-hint');
        else if (isPhase) lineEl.classList.add('is-phase');
        else if (err && difficulty !== 'master') lineEl.classList.add('is-error');

        // Split line on {{slot:id}}
        var regex = /\{\{slot:([a-zA-Z0-9_]+)\}\}/g;
        var lastIdx = 0;
        var m;
        var hasContent = false;
        while ((m = regex.exec(lineText)) !== null) {
          hasContent = true;
          if (m.index > lastIdx) {
            var seg = document.createElement('span');
            seg.innerHTML = highlightLineHtml(lineText.slice(lastIdx, m.index), offset + lastIdx, null, blockCommentState);
            lineEl.appendChild(seg);
          }
          var slotId = m[1];
          var slotDef = getSlotDef(slotId);
          var kind = slotDef && slotDef.kind ? slotDef.kind : 'inline';
          var isRow = kind === 'row' || kind === 'order';
          var isCulprit = kind === 'culprit';
          var isWideCulprit = isCulprit && slotDef && String(slotDef.initialText || '').length > 10;
          var placed = slotValues[slotId];

          var slotBtn = document.createElement('button');
          slotBtn.type = 'button';
          slotBtn.className = 'drop-slot';
          if (isRow) slotBtn.classList.add('drop-slot--row');
          if (kind === 'order') slotBtn.classList.add('drop-slot--order');
          if (isCulprit) slotBtn.classList.add('drop-slot--culprit');
          if (isWideCulprit) slotBtn.classList.add('drop-slot--row');
          if (wrongFlashSlotId === slotId) slotBtn.classList.add('is-wrong', 'anim-shake');

          if (placed) {
            slotBtn.classList.add('is-filled');
            if (!placed.isWrong) slotBtn.classList.add('is-correct');
            else slotBtn.classList.add('is-wrong');
            var dispTxt = kind === 'order' ? placed.text : formatDisplayCode(placed.text);
            slotBtn.textContent = dispTxt;
            if (kind === 'order' || isRow || isWideCulprit) {
              slotBtn.innerHTML = '<span class="slot-check-dot" aria-hidden="true">✓</span> ' +
                '<span class="slot-code-text">' + highlightLineHtml(dispTxt, 0, null, { active: false }) + '</span>';
            }
            slotBtn.setAttribute('aria-label', 'Slot ' + slotId + ' filled with ' + dispTxt + '. Tap or drag out to remove.');
          } else if (isCulprit && slotDef && slotDef.initialText) {
            slotBtn.innerHTML = '<span class="culprit-badge" aria-hidden="true">!</span>' +
              '<span class="culprit-text">' + escapeHtml(slotDef.initialText) + '</span>';
            slotBtn.setAttribute('aria-label', 'Wrong code ' + slotDef.initialText + ' in slot ' + slotId + '. Drag or tap the correct replacement tile.');
          } else if (kind === 'order') {
            slotBtn.innerHTML = '<span class="order-slot-num">Line ' + lineNum + '</span>' +
              '<span class="order-slot-prompt">?  Drop code block here</span>';
            slotBtn.setAttribute('aria-label', 'Empty order slot for Line ' + lineNum + '. Drag or place a code block here.');
          } else {
            slotBtn.textContent = isRow ? '?  Drop piece here' : '?';
            slotBtn.setAttribute('aria-label', 'Empty slot ' + (slotDef && slotDef.label ? slotDef.label : slotId) + '. Drop or place a puzzle tile here.');
          }
          slotBtn.setAttribute('data-slot-id', slotId);
          lineEl.appendChild(slotBtn);

          lastIdx = m.index + m[0].length;
        }

        if (lastIdx < lineText.length) {
          hasContent = true;
          var tail = document.createElement('span');
          tail.innerHTML = highlightLineHtml(lineText.slice(lastIdx), offset + lastIdx, null, blockCommentState);
          lineEl.appendChild(tail);
        }

        if (!hasContent) {
          lineEl.innerHTML = '\u200B';
        }

        codeView.appendChild(lineEl);
        offset += lineText.length + 1;
      }

      gutter.innerHTML = gutterHtml;
      if (typeof options.onSlotsRendered === 'function') {
        options.onSlotsRendered(codeView);
      }
    }

    gutter.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-err-line]');
      if (!btn) return;
      var ln = Number(btn.getAttribute('data-err-line'));
      for (var i = 0; i < activeErrors.length; i++) {
        if (activeErrors[i].line === ln) {
          if (typeof options.onErrorMarkerClick === 'function') {
            options.onErrorMarkerClick(activeErrors[i]);
          }
          break;
        }
      }
    });

    function getComposedCode() {
      if (!currentLevel) return '';
      return getActiveTemplate().replace(/\{\{slot:([a-zA-Z0-9_]+)\}\}/g, function (_, id) {
        if (slotValues[id]) return slotValues[id].text;
        var def = getSlotDef(id);
        // Unfilled culprit slots submit their broken initial code so validator detects the exact bug
        if (def && def.kind === 'culprit' && def.initialText) return def.initialText;
        return '';
      });
    }

    function flashWrongSlot(slotId) {
      if (wrongFlashTimer) root.clearTimeout(wrongFlashTimer);
      wrongFlashSlotId = slotId;
      render();
      wrongFlashTimer = root.setTimeout(function () {
        wrongFlashTimer = null;
        wrongFlashSlotId = null;
        render();
      }, 650);
    }

    function spawnSlotSparkle(slotId) {
      if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var slotEl = codeView.querySelector('[data-slot-id="' + slotId + '"]');
      if (!slotEl) return;
      var rect = slotEl.getBoundingClientRect();
      var host = document.createElement('div');
      host.className = 'slot-sparkle-burst';
      host.style.left = (rect.left + rect.width / 2) + 'px';
      host.style.top = (rect.top + rect.height / 2) + 'px';
      var glyphs = ['✦', '★', '✧', '●', '✦', '✧'];
      for (var g = 0; g < glyphs.length; g++) {
        var sp = document.createElement('span');
        sp.className = 'slot-sparkle-particle';
        sp.textContent = glyphs[g];
        var angle = (Math.PI * 2 * g) / glyphs.length;
        sp.style.setProperty('--dx', Math.round(Math.cos(angle) * 34) + 'px');
        sp.style.setProperty('--dy', Math.round(Math.sin(angle) * 28) + 'px');
        host.appendChild(sp);
      }
      document.body.appendChild(host);
      root.setTimeout(function () {
        if (host.parentNode) host.parentNode.removeChild(host);
      }, 720);
    }

    function getPuzzleProgress() {
      var list = getActiveSlots();
      var correct = 0;
      var filled = 0;
      for (var i = 0; i < list.length; i++) {
        var sv = slotValues[list[i].id];
        if (sv) {
          filled++;
          if (sv.text === list[i].expected) correct++;
        }
      }
      return { filled: filled, correct: correct, total: list.length };
    }

    return {
      setLevel: function (lvl) {
        currentLevel = lvl;
        activePuzzle = lvl && lvl.puzzle ? lvl.puzzle : null;
        slotValues = {};
        activeErrors = [];
        hintLine = null;
        phaseLineSet = null;
        wrongFlashSlotId = null;
        repairedAll = false;
        shell.scrollTop = 0;
        shell.scrollLeft = 0;
        render();
      },
      getComposedCode: getComposedCode,
      setSlotValue: function (slotId, tileObj) {
        if (tileObj) slotValues[slotId] = tileObj;
        else delete slotValues[slotId];
        activeErrors = [];
        render();
      },
      getSlotValues: function () { return slotValues; },
      getPuzzleProgress: getPuzzleProgress,
      getScrollContainer: function () { return shell; },
      flashWrongSlot: flashWrongSlot,
      spawnSlotSparkle: spawnSlotSparkle,
      setErrors: function (errs, diff) {
        activeErrors = Array.isArray(errs) ? errs.slice() : [];
        if (diff) difficulty = diff;
        render();
      },
      setDifficulty: function (diff) { difficulty = diff; render(); },
      setHintLine: function (ln) { hintLine = ln || null; render(); },
      setPhaseRange: function (linesList) {
        if (!linesList || linesList.length === 0) {
          phaseLineSet = null;
        } else {
          phaseLineSet = {};
          for (var p = 0; p < linesList.length; p++) phaseLineSet[linesList[p]] = true;
        }
        render();
      },
      scrollToLine: function (lineNum) {
        if (!shell || !lineNum || lineNum < 1) return;
        if (typeof shell.clientHeight !== 'number' || !shell.clientHeight) return;
        var isArr = Boolean(activePuzzle && activePuzzle.type === 'ARRANGE_CODE');
        var rowH = isArr ? 52 : CODE_LINE_HEIGHT;
        var yTop = CODE_PAD_Y + (lineNum - 1) * rowH;
        var yBot = yTop + rowH + 24;
        if (yTop < shell.scrollTop + 14) {
          shell.scrollTop = Math.max(0, yTop - 14);
        } else if (yBot > shell.scrollTop + shell.clientHeight) {
          shell.scrollTop = Math.max(0, yBot - shell.clientHeight);
        }
      },
      flashRepaired: function () { repairedAll = true; render(); },
      getSlotContainer: function () { return codeView; }
    };
  }

  root.SyntaxEditor = {
    createCodeEditor: createCodeEditor,
    createDragCodeView: createDragCodeView,
    highlightLineHtml: highlightLineHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
