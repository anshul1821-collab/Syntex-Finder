/**
 * Syntax Fixer — Educational C Syntax Checker (Pure, Zero DOM, Node-compatible)
 * Note: This checks C syntax for the 10 missions; it does NOT compile or execute C.
 */
(function (root) {
  'use strict';

  var levelsModule = (typeof module !== 'undefined' && module.exports)
    ? require('./levels.js')
    : root.SyntaxLevels;

  var KEYWORDS = {
    'int': true,
    'return': true,
    'for': true,
    'if': true,
    'else': true,
    'while': true,
    'void': true,
    'char': true,
    'float': true,
    'double': true
  };

  var VOCABULARY = ['printf', 'main', 'return', 'int', 'for', 'else', 'if', 'while', 'void'];

  var MESSAGE_BANK = {
    MISSING_SEMI: [
      'Oops! Every C statement needs a semicolon ; at the end. Can you spot where it went?',
      'A statement finished without a semicolon ; — check the end of the highlighted line!'
    ],
    UNBALANCED_LBRACE: [
      'Your opening curly brace { is waiting for its closing partner }!',
      'One of your code blocks opened with { and never closed with }.'
    ],
    UNMATCHED_RBRACE: [
      'Whoa, there is an extra closing brace } with no opening { to match it!',
      'That } has no partner { before it — check your curly brace pairs.'
    ],
    MISSING_RPAREN: [
      'A parenthesis ( is still open! Add its matching ) partner.',
      'Check your parentheses () — one side is missing a matching bracket!'
    ],
    MISSING_HEADER: [
      'printf needs the standard input/output header! Add #include <stdio.h> at the top.',
      'Where is the printf toolbox? Put #include <stdio.h> on line 1!'
    ],
    BAD_HEADER_NAME: [
      'Check the header spelling carefully! printf lives inside <stdio.h>.',
      'Watch out for that header name — C uses <stdio.h> (Standard Input/Output) for printf.'
    ],
    BAD_HEADER_SYNTAX: [
      'Header lines need # at the front and <stdio.h> with .h inside angle brackets!',
      'Almost! Make sure the header reads exactly #include <stdio.h> at the very top.'
    ],
    KEYWORD_TYPO: [
      'Close! Check that word spelling carefully — C is picky about exact names.',
      'Tiny spelling slip detected! Look closely at the highlighted identifier.'
    ],
    BAD_MAIN: [
      'Every C program needs a proper starting point: int main() { ... }.',
      'Check your main() function declaration — it should look like int main().'
    ],
    UNCLOSED_STRING: [
      'A text string opened with " is missing its closing " quote on that line!',
      'Look for an unclosed quotation mark " — text strings must begin and end with ".'
    ],
    ELSE_WITHOUT_IF: [
      'An else block must come right after a closed if { ... } block!',
      'Close the if block with } right before else so C knows where if ends.'
    ],
    MISPLACED_BRACE: [
      'Your braces balance, but a statement ended up in the wrong block! Check where { and } wrap.',
      'Careful with block placement — make sure loops and if-blocks close before the next section.'
    ],
    ANCHOR_MISSING: [
      'You deleted or altered the clues instead of fixing them, detective! Keep the original statements.',
      'Some required mission code or text is missing — use Reset Code if you need a fresh look!'
    ],
    CODE_COMMENTED_OUT: [
      'Commenting out clues hides them instead of repairing them, detective! Remove the // or /* */.',
      'Nice try, detective, but commented-out lines cannot power the kingdom! Fix the code instead.'
    ],
    EMPTY_SUBMISSION: [
      'The workspace is empty! Bring the code back or press Reset Code to start repairing.',
      'Nothing to check yet, detective — repair the mission code first!'
    ],
    WRONG_SYMBOL_IN_SLOT: [
      'That symbol does not fit this slot, detective! Try another tile from the tray.',
      'Hmm, that tile looks out of place here — check what the code around the slot needs.'
    ],
    EMPTY_SLOT: [
      'One of the glowing slots is still empty! Pick a tile from the tray to fill it.',
      'Don\'t leave a slot blank — drag or select a symbol tile for every slot!'
    ]
  };

  var messageCursor = {};

  function pickMessage(code, detail) {
    var list = MESSAGE_BANK[code] || ['Check this line carefully, detective!'];
    var idx = messageCursor[code] || 0;
    messageCursor[code] = (idx + 1) % list.length;
    var base = list[idx];
    return detail ? (detail + ' ' + base) : base;
  }

  function resetMessageRotation() {
    messageCursor = {};
  }

  /**
   * Damerau-Levenshtein distance (treats adjacent swap as cost 1).
   */
  function damerauLevenshtein(a, b) {
    var m = a.length;
    var n = b.length;
    var d = [];
    var i, j, cost;
    for (i = 0; i <= m; i++) {
      d[i] = new Array(n + 1);
      d[i][0] = i;
    }
    for (j = 0; j <= n; j++) {
      d[0][j] = j;
    }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + cost
        );
        if (
          i > 1 &&
          j > 1 &&
          a.charAt(i - 1) === b.charAt(j - 2) &&
          a.charAt(i - 2) === b.charAt(j - 1)
        ) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[m][n];
  }

  function levenshtein(a, b) {
    var m = a.length;
    var n = b.length;
    var d = [];
    var i, j, cost;
    for (i = 0; i <= m; i++) {
      d[i] = new Array(n + 1);
      d[i][0] = i;
    }
    for (j = 0; j <= n; j++) {
      d[0][j] = j;
    }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + cost
        );
      }
    }
    return d[m][n];
  }

  /**
   * Tokenize C source text with line & column tracking.
   */
  function tokenize(source) {
    var src = String(source || '').replace(/\r\n?/g, '\n');
    var tokens = [];
    var len = src.length;
    var i = 0;
    var line = 1;
    var col = 1;
    var lineHasCode = false;

    function advance(ch) {
      if (ch === '\n') {
        line += 1;
        col = 1;
        lineHasCode = false;
      } else {
        col += 1;
      }
    }

    while (i < len) {
      var ch = src.charAt(i);

      // Horizontal whitespace
      if (ch === ' ' || ch === '\t') {
        advance(ch);
        i += 1;
        continue;
      }

      // Newline
      if (ch === '\n') {
        advance(ch);
        i += 1;
        continue;
      }

      // Line comment //
      if (ch === '/' && src.charAt(i + 1) === '/') {
        var cLine = line;
        var cCol = col;
        var start = i;
        while (i < len && src.charAt(i) !== '\n') {
          advance(src.charAt(i));
          i += 1;
        }
        tokens.push({
          type: 'COMMENT',
          value: src.slice(start, i),
          line: cLine,
          col: cCol
        });
        continue;
      }

      // Block comment /* ... */
      if (ch === '/' && src.charAt(i + 1) === '*') {
        var bcLine = line;
        var bcCol = col;
        var bcStart = i;
        advance('/');
        advance('*');
        i += 2;
        while (i < len && !(src.charAt(i) === '*' && src.charAt(i + 1) === '/')) {
          advance(src.charAt(i));
          i += 1;
        }
        if (i < len) {
          advance('*');
          advance('/');
          i += 2;
        }
        tokens.push({
          type: 'COMMENT',
          value: src.slice(bcStart, i),
          line: bcLine,
          col: bcCol
        });
        continue;
      }

      // Preprocessor directive (# at start of non-whitespace line)
      if (ch === '#' && !lineHasCode) {
        var pLine = line;
        var pCol = col;
        var pStart = i;
        while (i < len && src.charAt(i) !== '\n') {
          // Stop before an inline // or /* comment on the preprocessor line
          if (src.charAt(i) === '/' && (src.charAt(i + 1) === '/' || src.charAt(i + 1) === '*')) {
            break;
          }
          advance(src.charAt(i));
          i += 1;
        }
        tokens.push({
          type: 'PREPROC',
          value: src.slice(pStart, i).trim(),
          line: pLine,
          col: pCol
        });
        lineHasCode = true;
        continue;
      }

      lineHasCode = true;

      // String literal "..."
      if (ch === '"') {
        var sLine = line;
        var sCol = col;
        var sStart = i;
        advance('"');
        i += 1;
        var closed = false;
        while (i < len) {
          var sc = src.charAt(i);
          if (sc === '\n') {
            break;
          }
          if (sc === '\\' && i + 1 < len && src.charAt(i + 1) !== '\n') {
            advance(sc);
            advance(src.charAt(i + 1));
            i += 2;
            continue;
          }
          if (sc === '"') {
            advance('"');
            i += 1;
            closed = true;
            break;
          }
          advance(sc);
          i += 1;
        }
        tokens.push({
          type: closed ? 'STRING' : 'UNCLOSED_STRING',
          value: src.slice(sStart, i),
          line: sLine,
          col: sCol
        });
        continue;
      }

      // Char literal '...'
      if (ch === '\'') {
        var chLine = line;
        var chCol = col;
        var chStart = i;
        advance('\'');
        i += 1;
        var chClosed = false;
        while (i < len) {
          var cc = src.charAt(i);
          if (cc === '\n') break;
          if (cc === '\\' && i + 1 < len && src.charAt(i + 1) !== '\n') {
            advance(cc);
            advance(src.charAt(i + 1));
            i += 2;
            continue;
          }
          if (cc === '\'') {
            advance('\'');
            i += 1;
            chClosed = true;
            break;
          }
          advance(cc);
          i += 1;
        }
        tokens.push({
          type: chClosed ? 'CHAR' : 'UNCLOSED_STRING',
          value: src.slice(chStart, i),
          line: chLine,
          col: chCol
        });
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch)) {
        var nLine = line;
        var nCol = col;
        var nStart = i;
        while (i < len && /[0-9.]/.test(src.charAt(i))) {
          advance(src.charAt(i));
          i += 1;
        }
        tokens.push({
          type: 'NUMBER',
          value: src.slice(nStart, i),
          line: nLine,
          col: nCol
        });
        continue;
      }

      // Identifiers & Keywords
      if (/[A-Za-z_]/.test(ch)) {
        var idLine = line;
        var idCol = col;
        var idStart = i;
        while (i < len && /[A-Za-z0-9_]/.test(src.charAt(i))) {
          advance(src.charAt(i));
          i += 1;
        }
        var word = src.slice(idStart, i);
        tokens.push({
          type: KEYWORDS[word] ? 'KEYWORD' : 'IDENTIFIER',
          value: word,
          line: idLine,
          col: idCol
        });
        continue;
      }

      // Multi-char operators
      var two = src.slice(i, i + 2);
      if (
        two === '++' || two === '--' || two === '<=' || two === '>=' ||
        two === '==' || two === '!=' || two === '&&' || two === '||' ||
        two === '+=' || two === '-=' || two === '*=' || two === '/='
      ) {
        var opLine = line;
        var opCol = col;
        advance(two.charAt(0));
        advance(two.charAt(1));
        i += 2;
        tokens.push({
          type: 'OP',
          value: two,
          line: opLine,
          col: opCol
        });
        continue;
      }

      // Punctuation
      if ('(){}[];,:?'.indexOf(ch) !== -1) {
        var puLine = line;
        var puCol = col;
        advance(ch);
        i += 1;
        tokens.push({
          type: 'PUNCT',
          value: ch,
          line: puLine,
          col: puCol
        });
        continue;
      }

      // Single-char operators & miscellaneous symbols
      var sOpLine = line;
      var sOpCol = col;
      advance(ch);
      i += 1;
      tokens.push({
        type: 'OP',
        value: ch,
        line: sOpLine,
        col: sOpCol
      });
    }

    return tokens;
  }

  function normalizePreproc(val) {
    return val
      .replace(/^#\s+/, '#')
      .replace(/\s+/g, ' ')
      .replace(/^(#include)</, '$1 <')
      .replace(/<\s+/g, '<')
      .replace(/\s+>/g, '>')
      .trim();
  }

  function isValidStdioHeader(normVal) {
    return /^#include\s*<stdio\.h>$/.test(normVal);
  }

  function isMainLikeName(name) {
    return name === 'main' || name === 'mian' || name === 'man' || name === 'maim' || name === 'amin';
  }

  /**
   * Determine the block kind for an opening `{` looking backwards at previous tokens.
   */
  function inferBlockKind(stmtTokens, idx, lastClosedParenKind) {
    if (idx <= 0) return 'block';
    var prev = stmtTokens[idx - 1];
    if (prev.type === 'KEYWORD' && prev.value === 'else') return 'else';
    if (prev.value === ')') {
      if (lastClosedParenKind === 'forHeader') return 'for';
      if (lastClosedParenKind === 'whileHeader') return 'while';
      if (lastClosedParenKind === 'ifHeader') return 'if';
      // Check backwards before matching `(`
      var pDepth = 1;
      var k = idx - 2;
      while (k >= 0 && pDepth > 0) {
        if (stmtTokens[k].value === ')') pDepth++;
        else if (stmtTokens[k].value === '(') pDepth--;
        k--;
      }
      if (k >= 0) {
        var head = stmtTokens[k];
        if (head.value === 'for') return 'for';
        if (head.value === 'while') return 'while';
        if (head.value === 'if') return 'if';
        if (head.type === 'IDENTIFIER' && isMainLikeName(head.value)) return 'main';
        if (head.type === 'IDENTIFIER' || head.type === 'KEYWORD') return 'func';
      }
    }
    // Check unclosed `(` like `for (int i = 1; i <= castles; i++ {`
    for (var j = idx - 1; j >= Math.max(0, idx - 24); j--) {
      var tk = stmtTokens[j];
      if (tk.value === '}' || tk.value === '{') break;
      if (tk.value === 'for') return 'for';
      if (tk.value === 'while') return 'while';
      if (tk.value === 'if') return 'if';
      if (tk.type === 'IDENTIFIER' && isMainLikeName(tk.value) && j + 1 < idx && stmtTokens[j + 1].value === '(') {
        return 'main';
      }
    }
    return 'block';
  }

  /**
   * Detect headerless `include <stdio.h>` token span so it won't confuse semicolon/typo checks.
   */
  function findBareIncludeSpans(codeTokens) {
    var skipIndices = {};
    var bareIncludes = [];
    for (var i = 0; i < codeTokens.length; i++) {
      var t = codeTokens[i];
      if (t.type === 'IDENTIFIER' && t.value === 'include') {
        var next = codeTokens[i + 1];
        if (next && next.value === '<') {
          var end = i + 1;
          var parts = ['include'];
          while (end < codeTokens.length && codeTokens[end].line === t.line) {
            parts.push(codeTokens[end].value);
            if (codeTokens[end].value === '>') {
              break;
            }
            end++;
          }
          for (var s = i; s <= Math.min(end, codeTokens.length - 1); s++) {
            skipIndices[s] = true;
          }
          bareIncludes.push({
            line: t.line,
            col: t.col,
            text: parts.join('')
          });
        }
      }
    }
    return { skipIndices: skipIndices, bareIncludes: bareIncludes };
  }

  function findClosestKeyword(word, prevTok, nextTok) {
    if (!word || word.length < 3) return null;
    var best = null;
    var bestScore = 999;
    var i, cand, dDam, dLev;

    for (i = 0; i < VOCABULARY.length; i++) {
      cand = VOCABULARY[i];
      dDam = damerauLevenshtein(word, cand);
      dLev = levenshtein(word, cand);
      var qualifies = dDam <= 1 || (word.length >= 4 && cand.length >= 4 && dLev <= 2);
      if (!qualifies) continue;

      var score = dDam * 10 + dLev;
      // Context tie-breakers
      if (cand === 'main' && prevTok && prevTok.value === 'int' && nextTok && nextTok.value === '(') score -= 5;
      if (cand === 'printf' && nextTok && nextTok.value === '(') score -= 5;
      if (cand === 'return' && nextTok && (nextTok.type === 'NUMBER' || nextTok.value === ';')) score -= 5;
      if (cand === 'int' && nextTok && nextTok.type === 'IDENTIFIER') score -= 4;

      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  }

  function isTypeTypoDeclaration(stmtTokens, idx) {
    var curr = stmtTokens[idx];
    var next = stmtTokens[idx + 1];
    var after = stmtTokens[idx + 2];
    if (!curr || !next) return false;
    if (curr.type !== 'IDENTIFIER' || next.type !== 'IDENTIFIER') return false;
    if (curr.line !== next.line) return false;
    if (after && (after.value === '=' || after.value === ';' || after.value === '(')) {
      var match = findClosestKeyword(curr.value, stmtTokens[idx - 1], next);
      if (match === 'int' || match === 'void' || match === 'return') return true;
    }
    return false;
  }

  /**
   * Evaluate independent bug detectors for a given level.
   */
  function evaluateBugs(level, info) {
    var codeTokens = info.codeTokens;
    var stmtTokens = info.stmtTokens;
    var fixed = [];
    var remaining = [];

    function hasValidHeader() {
      return info.hasValidHeader && !info.headerAfterFunc;
    }

    function hasIdent(name) {
      for (var i = 0; i < stmtTokens.length; i++) {
        if (stmtTokens[i].value === name) return true;
      }
      return false;
    }

    function hasExactCall(fnName, stringArg) {
      for (var i = 0; i < stmtTokens.length - 3; i++) {
        if (stmtTokens[i].value === fnName && stmtTokens[i + 1].value === '(') {
          if (!stringArg) return true;
          if (stmtTokens[i + 2].type === 'STRING' && stmtTokens[i + 2].value === stringArg) {
            return true;
          }
        }
      }
      return false;
    }

    function callHasSemi(fnName, stringArg) {
      for (var i = 0; i < stmtTokens.length - 3; i++) {
        if (stmtTokens[i].value === fnName && stmtTokens[i + 1].value === '(') {
          if (stringArg && !(stmtTokens[i + 2] && stmtTokens[i + 2].value === stringArg)) continue;
          var depth = 1;
          var j = i + 2;
          while (j < stmtTokens.length && depth > 0) {
            if (stmtTokens[j].value === '(') depth++;
            else if (stmtTokens[j].value === ')') depth--;
            else if (stmtTokens[j].value === ';') return false; // ; arrived before )
            j++;
          }
          if (depth === 0 && stmtTokens[j] && stmtTokens[j].value === ';') {
            return true;
          }
        }
      }
      return false;
    }

    function callHasClosingParen(fnName, stringArg) {
      for (var i = 0; i < stmtTokens.length - 3; i++) {
        if (stmtTokens[i].value === fnName && stmtTokens[i + 1].value === '(') {
          if (stringArg && !(stmtTokens[i + 2] && stmtTokens[i + 2].value === stringArg)) continue;
          var depth = 1;
          var j = i + 2;
          while (j < stmtTokens.length && depth > 0) {
            if (stmtTokens[j].value === '(') depth++;
            else if (stmtTokens[j].value === ')') depth--;
            else if (stmtTokens[j].value === ';' || stmtTokens[j].value === '{' || stmtTokens[j].value === '}') {
              return false;
            }
            j++;
          }
          if (depth === 0) return true;
        }
      }
      return false;
    }

    function sequenceHasSemi(seq) {
      for (var i = 0; i <= stmtTokens.length - seq.length - 1; i++) {
        var matched = true;
        for (var k = 0; k < seq.length; k++) {
          if (stmtTokens[i + k].value !== seq[k]) {
            matched = false;
            break;
          }
        }
        if (matched) {
          return stmtTokens[i + seq.length].value === ';';
        }
      }
      return false;
    }

    function hasAnchorAt(text, depth, parentKind) {
      for (var i = 0; i < stmtTokens.length; i++) {
        var t = stmtTokens[i];
        if (t.value === text && t.depth === depth && t.parentKind === parentKind) {
          return true;
        }
      }
      return false;
    }

    function hasValidMainDecl() {
      for (var i = 0; i < stmtTokens.length - 4; i++) {
        var t = stmtTokens[i];
        if (t.depth === 0 && t.value === 'int' && stmtTokens[i + 1].value === 'main' && stmtTokens[i + 2].value === '(') {
          if (stmtTokens[i + 3].value === ')' && stmtTokens[i + 4] && stmtTokens[i + 4].value === '{') return true;
          if (stmtTokens[i + 3].value === 'void' && stmtTokens[i + 4].value === ')' && stmtTokens[i + 5] && stmtTokens[i + 5].value === '{') return true;
        }
      }
      return false;
    }

    function hasBalancedBraces() {
      return info.braceBalanceOk;
    }

    function forHeaderClosed() {
      for (var i = 0; i < stmtTokens.length - 2; i++) {
        if (stmtTokens[i].value === 'for' && stmtTokens[i + 1].value === '(') {
          var depth = 1;
          var semis = 0;
          var j = i + 2;
          while (j < stmtTokens.length && depth > 0) {
            if (stmtTokens[j].value === '(') depth++;
            else if (stmtTokens[j].value === ')') depth--;
            else if (stmtTokens[j].value === ';') semis++;
            else if (stmtTokens[j].value === '{' || stmtTokens[j].value === '}') return false;
            j++;
          }
          if (depth === 0 && semis === 2 && stmtTokens[j] && stmtTokens[j].value === '{') {
            return true;
          }
          return false;
        }
      }
      return false;
    }

    function hasValidIfElseAttachment(requireMainDepth) {
      var foundElse = false;
      for (var i = 0; i < stmtTokens.length; i++) {
        if (stmtTokens[i].value === 'else') {
          foundElse = true;
          var tk = stmtTokens[i];
          if (!tk.validElseAttachment) return false;
          if (requireMainDepth && !(tk.depth === 1 && tk.parentKind === 'main')) {
            return false;
          }
        }
      }
      return foundElse;
    }

    function checkBug(bugId) {
      switch (level.id) {
        case 1:
          if (bugId === 'semiPrintf') return callHasSemi('printf', '"Hello, Kingdom!\\n"');
          break;
        case 2:
          if (bugId === 'printfTypo') return !hasIdent('print') && hasExactCall('printf', '"Printer online!\\n"');
          if (bugId === 'printfParen') return callHasClosingParen('printf', '"Ink level: full!\\n"');
          break;
        case 3:
          if (bugId === 'openBrace') return sequenceHasSemi(['void', 'ringBell', '(', ')']) === false && (function () {
            for (var i = 0; i < stmtTokens.length - 4; i++) {
              if (stmtTokens[i].value === 'void' && stmtTokens[i + 1].value === 'ringBell' &&
                  stmtTokens[i + 2].value === '(' && stmtTokens[i + 3].value === ')' && stmtTokens[i + 4].value === '{') {
                return true;
              }
            }
            return false;
          })();
          if (bugId === 'closeBrace') return info.unclosedBlocksAtEof === 0 && hasAnchorAt('return', 1, 'main');
          break;
        case 4:
          if (bugId === 'header') return hasValidHeader();
          break;
        case 5:
          if (bugId === 'mainTypo') return hasValidMainDecl() && !hasIdent('mian');
          if (bugId === 'semiPrintf') return callHasSemi('printf', '"Starting the engine!\\n"');
          if (bugId === 'returnTypo') return !hasIdent('retun') && (sequenceHasSemi(['return', '0']) || sequenceHasSemi(['return', '(', '0', ')']));
          break;
        case 6:
          if (bugId === 'semiAge') return sequenceHasSemi(['int', 'age', '=', '12']);
          if (bugId === 'semiScore') return sequenceHasSemi(['int', 'score', '=', '40']);
          if (bugId === 'semiPrintf') return callHasSemi('printf', '"%d\\n"');
          break;
        case 7:
          if (bugId === 'semiPrintf') return callHasSemi('printf', '"Count: %d\\n"');
          if (bugId === 'loopClose') {
            return hasBalancedBraces() &&
              hasAnchorAt('"Count: %d\\n"', 2, 'for') &&
              hasAnchorAt('return', 1, 'main');
          }
          break;
        case 8:
          if (bugId === 'ifClose') return hasBalancedBraces() && hasValidIfElseAttachment(true);
          break;
        case 9:
          if (bugId === 'header') return hasValidHeader();
          if (bugId === 'intTypo') return !hasIdent('inte') && sequenceHasSemi(['int', 'coins', '=', '5']);
          if (bugId === 'semiPrintf') return callHasSemi('printf', '"Coins: %d\\n"');
          if (bugId === 'ifClose') {
            return hasBalancedBraces() &&
              hasAnchorAt('"Rich!\\n"', 2, 'if') &&
              hasAnchorAt('return', 1, 'main');
          }
          break;
        case 10:
          if (bugId === 'hdr') return hasValidHeader();
          if (bugId === 'main') return hasValidMainDecl() && !hasIdent('man');
          if (bugId === 'forParen') return forHeaderClosed();
          if (bugId === 'loopClose') {
            return hasAnchorAt('total', 2, 'for') &&
              hasAnchorAt('"Castle %d: %d points\\n"', 2, 'for') &&
              hasAnchorAt('if', 1, 'main');
          }
          if (bugId === 'ifClose') return hasValidIfElseAttachment(false);
          if (bugId === 'semiTotal') return sequenceHasSemi(['int', 'total', '=', '0']);
          if (bugId === 'semiUpdate') return sequenceHasSemi(['total', '=', 'total', '+', 'i', '*', '10']);
          if (bugId === 'retKw') return !hasIdent('retrun') && (sequenceHasSemi(['return', '0']) || sequenceHasSemi(['return', '(', '0', ')']));
          break;
      }
      return false;
    }

    for (var i = 0; i < level.bugs.length; i++) {
      var b = level.bugs[i];
      if (checkBug(b.id)) fixed.push(b.id);
      else remaining.push(b.id);
    }

    // Ensure unused local var warning avoidance
    void codeTokens;
    return { fixed: fixed, remaining: remaining };
  }

  /**
   * Main educational validation entry point.
   */
  function validate(levelId, sourceText) {
    var level = levelsModule && levelsModule.getLevelById ? levelsModule.getLevelById(levelId) : null;
    if (!level) {
      return {
        passed: false,
        errors: [{ line: 1, col: 1, code: 'EMPTY_SUBMISSION', message: 'Unknown mission ID.' }],
        warnings: [],
        simulatedOutput: '',
        bugsFixed: [],
        bugsRemaining: []
      };
    }

    var allBugIds = level.bugs.map(function (b) { return b.id; });
    var raw = String(sourceText || '');
    if (raw.trim().length === 0) {
      return {
        passed: false,
        errors: [{ line: 1, col: 1, code: 'EMPTY_SUBMISSION', message: pickMessage('EMPTY_SUBMISSION') }],
        warnings: [],
        simulatedOutput: '',
        bugsFixed: [],
        bugsRemaining: allBugIds
      };
    }

    var tokens = tokenize(raw);
    var errors = [];
    var warnings = [];

    // 1. Check unclosed strings first (stop cascading garbage errors)
    for (var u = 0; u < tokens.length; u++) {
      if (tokens[u].type === 'UNCLOSED_STRING') {
        errors.push({
          line: tokens[u].line,
          col: tokens[u].col,
          code: 'UNCLOSED_STRING',
          message: pickMessage('UNCLOSED_STRING')
        });
        return {
          passed: false,
          errors: errors,
          warnings: warnings,
          simulatedOutput: '',
          bugsFixed: [],
          bugsRemaining: allBugIds
        };
      }
    }

    var comments = [];
    var codeTokens = [];
    for (var tIdx = 0; tIdx < tokens.length; tIdx++) {
      if (tokens[tIdx].type === 'COMMENT') comments.push(tokens[tIdx]);
      else codeTokens.push(tokens[tIdx]);
    }

    if (codeTokens.length === 0) {
      return {
        passed: false,
        errors: [{
          line: comments[0] ? comments[0].line : 1,
          col: 1,
          code: 'CODE_COMMENTED_OUT',
          message: pickMessage('CODE_COMMENTED_OUT')
        }],
        warnings: warnings,
        simulatedOutput: '',
        bugsFixed: [],
        bugsRemaining: allBugIds
      };
    }

    // 2. Inspect headers (PREPROC and bare include <...>)
    var bareScan = findBareIncludeSpans(codeTokens);
    var hasValidHeader = false;
    var headerAfterFunc = false;
    var seenFunctionToken = false;
    var headerErrorEmitted = false;
    var stmtTokens = [];

    for (var cIdx = 0; cIdx < bareScan.bareIncludes.length; cIdx++) {
      var bi = bareScan.bareIncludes[cIdx];
      headerErrorEmitted = true;
      errors.push({
        line: bi.line,
        col: bi.col,
        code: 'BAD_HEADER_SYNTAX',
        message: pickMessage('BAD_HEADER_SYNTAX', 'It looks like # is missing before include.')
      });
    }

    for (var k = 0; k < codeTokens.length; k++) {
      if (bareScan.skipIndices[k]) continue;
      var tok = codeTokens[k];
      if (tok.type === 'PREPROC') {
        var norm = normalizePreproc(tok.value);
        if (isValidStdioHeader(norm)) {
          if (seenFunctionToken) {
            headerAfterFunc = true;
            headerErrorEmitted = true;
            errors.push({
              line: tok.line,
              col: tok.col,
              code: 'BAD_HEADER_SYNTAX',
              message: pickMessage('BAD_HEADER_SYNTAX', 'Put #include <stdio.h> at the very top before functions.')
            });
          } else {
            hasValidHeader = true;
          }
        } else if (/^#include\s*<\s*stdlib\.h\s*>$/.test(norm)) {
          headerErrorEmitted = true;
          errors.push({
            line: tok.line,
            col: tok.col,
            code: 'BAD_HEADER_NAME',
            message: 'That\'s a real header, but printf lives in stdio.h.'
          });
        } else if (/^#include\s*<\s*studio\.h\s*>$/.test(norm) || /^#include\s*<\s*[a-z_][a-z0-9_]*\.h\s*>$/.test(norm)) {
          headerErrorEmitted = true;
          errors.push({
            line: tok.line,
            col: tok.col,
            code: 'BAD_HEADER_NAME',
            message: pickMessage('BAD_HEADER_NAME')
          });
        } else {
          headerErrorEmitted = true;
          errors.push({
            line: tok.line,
            col: tok.col,
            code: 'BAD_HEADER_SYNTAX',
            message: pickMessage('BAD_HEADER_SYNTAX')
          });
        }
      } else {
        if (tok.value === 'int' || tok.value === 'void') {
          seenFunctionToken = true;
        }
        stmtTokens.push({
          type: tok.type,
          value: tok.value,
          line: tok.line,
          col: tok.col,
          depth: 0,
          parentKind: 'top',
          parenDepthBefore: 0,
          parenDepthAfter: 0,
          parenGroupKind: null,
          validElseAttachment: false
        });
      }
    }

    var usesPrintf = false;
    for (var p = 0; p < stmtTokens.length; p++) {
      if (stmtTokens[p].value === 'printf') {
        usesPrintf = true;
        break;
      }
    }
    if (usesPrintf && !hasValidHeader && !headerErrorEmitted) {
      errors.push({
        line: 1,
        col: 1,
        code: 'MISSING_HEADER',
        message: pickMessage('MISSING_HEADER')
      });
    }

    // 3. Parentheses, Braces, Block Stack & Else Attachment
    var parenStack = [];
    var blockStack = [];
    var lastClosedParenKind = null;
    var prevWasRBrace = false;
    var lastClosedBlockKind = null;
    var braceBalanceOk = true;

    for (var s = 0; s < stmtTokens.length; s++) {
      var st = stmtTokens[s];
      st.depth = blockStack.length;
      st.parentKind = blockStack.length > 0 ? blockStack[blockStack.length - 1].kind : 'top';
      st.parenDepthBefore = parenStack.length;

      if (st.value === '(') {
        var prevT = s > 0 ? stmtTokens[s - 1] : null;
        var pKind = 'exprParen';
        if (prevT && prevT.value === 'for') pKind = 'forHeader';
        else if (prevT && prevT.value === 'if') pKind = 'ifHeader';
        else if (prevT && prevT.value === 'while') pKind = 'whileHeader';
        else if (
          prevT &&
          blockStack.length === 0 &&
          (prevT.type === 'IDENTIFIER' || prevT.value === 'main') &&
          s >= 2 &&
          (stmtTokens[s - 2].value === 'int' || stmtTokens[s - 2].value === 'void')
        ) {
          pKind = 'funcHeader';
        }
        parenStack.push({ line: st.line, col: st.col, kind: pKind, semiCount: 0 });
        st.parenDepthAfter = parenStack.length;
        prevWasRBrace = false;
        continue;
      }

      if (st.value === ')') {
        if (parenStack.length === 0) {
          errors.push({
            line: st.line,
            col: st.col,
            code: 'MISSING_RPAREN',
            message: pickMessage('MISSING_RPAREN', 'Extra closing ) with no matching (. ')
          });
          st.parenDepthAfter = 0;
        } else {
          var poppedParen = parenStack.pop();
          st.parenGroupKind = poppedParen.kind;
          lastClosedParenKind = poppedParen.kind;
          st.parenDepthAfter = parenStack.length;
          if (poppedParen.kind === 'forHeader' && poppedParen.semiCount !== 2) {
            errors.push({
              line: poppedParen.line,
              col: poppedParen.col,
              code: 'MISSING_SEMI',
              message: pickMessage('MISSING_SEMI', 'A for(...) header needs two semicolons inside ().')
            });
          }
          if (
            (poppedParen.kind === 'ifHeader' || poppedParen.kind === 'forHeader' || poppedParen.kind === 'whileHeader' || poppedParen.kind === 'funcHeader') &&
            stmtTokens[s + 1] && stmtTokens[s + 1].value === ';' &&
            stmtTokens[s + 2] && stmtTokens[s + 2].value === '{'
          ) {
            var hdrLabel = poppedParen.kind === 'funcHeader' ? 'function header' : poppedParen.kind.replace('Header', '');
            errors.push({
              line: stmtTokens[s + 1].line,
              col: stmtTokens[s + 1].col,
              code: 'MISSING_SEMI',
              message: 'Remove the extra semicolon ; right after ' + hdrLabel + ' so its { } block stays attached!'
            });
          }
        }
        prevWasRBrace = false;
        continue;
      }

      if (st.value === ';') {
        if (parenStack.length > 0) {
          var topP = parenStack[parenStack.length - 1];
          if (topP.kind === 'forHeader') {
            topP.semiCount += 1;
          } else {
            errors.push({
              line: topP.line,
              col: topP.col,
              code: 'MISSING_RPAREN',
              message: pickMessage('MISSING_RPAREN')
            });
            parenStack.pop();
          }
        }
        st.parenDepthAfter = parenStack.length;
        prevWasRBrace = false;
        continue;
      }

      if (st.value === '{') {
        while (parenStack.length > 0) {
          var unclosedP = parenStack.pop();
          lastClosedParenKind = unclosedP.kind;
          errors.push({
            line: unclosedP.line,
            col: unclosedP.col,
            code: 'MISSING_RPAREN',
            message: pickMessage('MISSING_RPAREN')
          });
        }
        var bKind = inferBlockKind(stmtTokens, s, lastClosedParenKind);
        blockStack.push({ kind: bKind, line: st.line, col: st.col });
        st.parenDepthAfter = 0;
        prevWasRBrace = false;
        lastClosedParenKind = null;
        continue;
      }

      if (st.value === '}') {
        while (parenStack.length > 0) {
          var unclosedP2 = parenStack.pop();
          errors.push({
            line: unclosedP2.line,
            col: unclosedP2.col,
            code: 'MISSING_RPAREN',
            message: pickMessage('MISSING_RPAREN')
          });
        }
        st.parenDepthAfter = 0;
        if (blockStack.length === 0) {
          braceBalanceOk = false;
          errors.push({
            line: st.line,
            col: st.col,
            code: 'UNMATCHED_RBRACE',
            message: pickMessage('UNMATCHED_RBRACE')
          });
          prevWasRBrace = false;
          lastClosedBlockKind = null;
        } else {
          var closedBlk = blockStack.pop();
          st.depth = blockStack.length;
          st.parentKind = blockStack.length > 0 ? blockStack[blockStack.length - 1].kind : 'top';
          prevWasRBrace = true;
          lastClosedBlockKind = closedBlk.kind;
        }
        continue;
      }

      if (st.type === 'KEYWORD' && st.value === 'else') {
        if (prevWasRBrace && lastClosedBlockKind === 'if') {
          st.validElseAttachment = true;
        } else {
          st.validElseAttachment = false;
          errors.push({
            line: st.line,
            col: st.col,
            code: 'ELSE_WITHOUT_IF',
            message: pickMessage('ELSE_WITHOUT_IF')
          });
        }
      }

      st.parenDepthAfter = parenStack.length;
      prevWasRBrace = false;
    }

    while (parenStack.length > 0) {
      var remP = parenStack.pop();
      errors.push({
        line: remP.line,
        col: remP.col,
        code: 'MISSING_RPAREN',
        message: pickMessage('MISSING_RPAREN')
      });
    }
    var unclosedBlocksAtEof = blockStack.length;
    while (blockStack.length > 0) {
      braceBalanceOk = false;
      var remB = blockStack.pop();
      errors.push({
        line: remB.line,
        col: remB.col,
        code: 'UNBALANCED_LBRACE',
        message: pickMessage('UNBALANCED_LBRACE')
      });
    }

    // 4. Main function check
    var hasExactMain = false;
    var hasMainTypo = false;
    for (var m = 0; m < stmtTokens.length; m++) {
      var mt = stmtTokens[m];
      if (mt.depth === 0 && mt.value === 'main') {
        var prevM = stmtTokens[m - 1];
        var nextM = stmtTokens[m + 1];
        if (prevM && prevM.value === 'int' && nextM && nextM.value === '(') {
          if (
            (stmtTokens[m + 2] && stmtTokens[m + 2].value === ')') ||
            (stmtTokens[m + 2] && stmtTokens[m + 2].value === 'void' && stmtTokens[m + 3] && stmtTokens[m + 3].value === ')')
          ) {
            hasExactMain = true;
          }
        }
      }
      if (mt.depth === 0 && mt.type === 'IDENTIFIER' && mt.value !== 'main' && isMainLikeName(mt.value)) {
        hasMainTypo = true;
      }
    }
    if (!hasExactMain && !hasMainTypo) {
      errors.push({
        line: 1,
        col: 1,
        code: 'BAD_MAIN',
        message: pickMessage('BAD_MAIN')
      });
    }

    // 5. Missing Semicolons at parenDepth == 0
    for (var i = 0; i < stmtTokens.length - 1; i++) {
      var cur = stmtTokens[i];
      var nxt = stmtTokens[i + 1];
      if (cur.parenDepthAfter !== 0) continue;

      var canEndStmt = (
        cur.type === 'IDENTIFIER' ||
        cur.type === 'NUMBER' ||
        cur.type === 'STRING' ||
        cur.type === 'CHAR' ||
        cur.value === '++' ||
        cur.value === '--' ||
        (cur.value === ')' && cur.parenGroupKind === 'exprParen')
      );
      if (!canEndStmt) continue;

      // Never treat a type typo like `inte coins = 5;` as missing a semicolon between inte & coins
      if (isTypeTypoDeclaration(stmtTokens, i)) continue;

      // Never demand ; after `void ringBell()` / `int main()` even if missing `{`
      if (cur.value === ')' && cur.parenGroupKind === 'funcHeader') continue;

      var afterNxt = stmtTokens[i + 2];
      var isWrongEndPunct = (
        nxt.value === ':' ||
        (nxt.value === ',' && afterNxt && (
          afterNxt.value === '}' ||
          afterNxt.value === 'int' ||
          afterNxt.value === 'void' ||
          afterNxt.value === 'return' ||
          afterNxt.value === 'printf' ||
          afterNxt.value === 'for' ||
          afterNxt.value === 'if'
        ))
      );
      if (isWrongEndPunct) {
        errors.push({
          line: cur.line,
          col: nxt.col,
          code: 'MISSING_SEMI',
          message: 'Use a semicolon ; instead of ' + nxt.value + ' at the end of this statement!'
        });
        continue;
      }

      var startsNextOrCloses = (
        nxt.value === '}' ||
        nxt.type === 'IDENTIFIER' ||
        nxt.type === 'KEYWORD'
      );
      if (startsNextOrCloses) {
        errors.push({
          line: cur.line,
          col: cur.col,
          code: 'MISSING_SEMI',
          message: pickMessage('MISSING_SEMI')
        });
      }
    }

    // 6. Keyword / Identifier Typo Detection & Undeclared Identifier Check
    var knownMap = { 'printf': true, 'main': true };
    var kList = level.knownIdentifiers || [];
    for (var ki = 0; ki < kList.length; ki++) knownMap[kList[ki]] = true;
    var aList = level.allowedExtraTokens || [];
    for (var ai = 0; ai < aList.length; ai++) knownMap[aList[ai]] = true;

    var declaredVars = {};
    for (var dv = 0; dv < stmtTokens.length - 1; dv++) {
      var dt = stmtTokens[dv];
      var dn = stmtTokens[dv + 1];
      if ((dt.value === 'int' || dt.value === 'float' || dt.value === 'double' || dt.value === 'char' || dt.value === 'void') && dn.type === 'IDENTIFIER') {
        declaredVars[dn.value] = true;
      }
    }

    for (var t = 0; t < stmtTokens.length; t++) {
      var tk = stmtTokens[t];
      if (tk.type !== 'IDENTIFIER') continue;
      if (knownMap[tk.value]) continue;

      var suggestion = findClosestKeyword(tk.value, stmtTokens[t - 1], stmtTokens[t + 1]);
      if (suggestion) {
        errors.push({
          line: tk.line,
          col: tk.col,
          code: 'KEYWORD_TYPO',
          isMainTypo: suggestion === 'main',
          message: pickMessage('KEYWORD_TYPO', 'Did you mean ' + suggestion + ' instead of ' + tk.value + '?')
        });
      } else if (!declaredVars[tk.value]) {
        errors.push({
          line: tk.line,
          col: tk.col,
          code: 'ANCHOR_MISSING',
          message: 'Unknown name "' + tk.value + '" does not belong in this mission! Keep only the mission code.'
        });
      }
    }

    // 7. Non-bug canonical ordered-subsequence check + Commented-out detection
    var normPlayerTokens = [];
    for (var np = 0; np < codeTokens.length; np++) {
      if (bareScan.skipIndices[np]) continue;
      var cTok = codeTokens[np];
      if (cTok.type === 'PREPROC') {
        normPlayerTokens.push({ value: normalizePreproc(cTok.value), line: cTok.line, col: cTok.col });
      } else {
        normPlayerTokens.push({ value: cTok.value, line: cTok.line, col: cTok.col });
      }
    }

    var cursor = 0;
    var missingAnchors = [];
    var nonBugList = level.nonBugTokens || [];
    for (var nb = 0; nb < nonBugList.length; nb++) {
      var expectedTok = nonBugList[nb];
      var foundIdx = -1;
      for (var scan = cursor; scan < normPlayerTokens.length; scan++) {
        if (normPlayerTokens[scan].value === expectedTok) {
          foundIdx = scan;
          break;
        }
      }
      if (foundIdx === -1) {
        missingAnchors.push(expectedTok);
      } else {
        cursor = foundIdx + 1;
      }
    }

    if (missingAnchors.length > 0) {
      // Check if any missing anchor was hidden inside comments
      var commentedLine = null;
      for (var cm = 0; cm < comments.length; cm++) {
        for (var ma = 0; ma < missingAnchors.length; ma++) {
          var needle = missingAnchors[ma];
          if (needle.length >= 2 && comments[cm].value.indexOf(needle) !== -1) {
            commentedLine = comments[cm].line;
            break;
          }
        }
        if (commentedLine !== null) break;
      }
      if (commentedLine !== null) {
        errors.push({
          line: commentedLine,
          col: 1,
          code: 'CODE_COMMENTED_OUT',
          message: pickMessage('CODE_COMMENTED_OUT')
        });
      } else {
        errors.push({
          line: 1,
          col: 1,
          code: 'ANCHOR_MISSING',
          message: pickMessage('ANCHOR_MISSING')
        });
      }
    }

    // Check extra unexpected string literals or printf calls (prevents tampering/duplicating)
    var canonTokens = tokenize(level.canonicalCode);
    var canonStrings = 0;
    var canonPrintfs = 0;
    var canonReturns = 0;
    for (var cs = 0; cs < canonTokens.length; cs++) {
      if (canonTokens[cs].type === 'STRING') canonStrings++;
      if (canonTokens[cs].value === 'printf') canonPrintfs++;
      if (canonTokens[cs].value === 'return') canonReturns++;
    }
    var playerStrings = 0;
    var playerPrintfs = 0;
    var playerReturns = 0;
    for (var ps = 0; ps < stmtTokens.length; ps++) {
      if (stmtTokens[ps].type === 'STRING') playerStrings++;
      if (stmtTokens[ps].value === 'printf') playerPrintfs++;
      if (stmtTokens[ps].value === 'return') playerReturns++;
    }
    if (playerStrings > canonStrings || playerPrintfs > canonPrintfs || playerReturns > canonReturns) {
      errors.push({
        line: 1,
        col: 1,
        code: 'ANCHOR_MISSING',
        message: pickMessage('ANCHOR_MISSING', 'Extra statements or text do not belong in this mission!')
      });
    }

    // 8. Structural depth/parent anchors (catches balanced-but-misplaced braces)
    var levelAnchors = level.anchors || [];
    for (var an = 0; an < levelAnchors.length; an++) {
      var anc = levelAnchors[an];
      var foundAnywhere = false;
      var foundAtExpected = false;
      var wrongLine = 1;
      for (var si = 0; si < stmtTokens.length; si++) {
        var stA = stmtTokens[si];
        if (stA.value === anc.text) {
          foundAnywhere = true;
          if (stA.depth === anc.depth && stA.parentKind === anc.parentKind) {
            foundAtExpected = true;
            break;
          } else {
            wrongLine = stA.line;
          }
        }
      }
      if (foundAnywhere && !foundAtExpected) {
        errors.push({
          line: wrongLine,
          col: 1,
          code: 'MISPLACED_BRACE',
          message: braceBalanceOk
            ? pickMessage('MISPLACED_BRACE')
            : 'Close the block above with } so this line sits in the right place!'
        });
      }
    }

    // 9. Per-level bug tracking (bugsFixed / bugsRemaining)
    var bugStatus = evaluateBugs(level, {
      codeTokens: codeTokens,
      stmtTokens: stmtTokens,
      hasValidHeader: hasValidHeader,
      headerAfterFunc: headerAfterFunc,
      braceBalanceOk: braceBalanceOk,
      unclosedBlocksAtEof: unclosedBlocksAtEof
    });

    // Guarantee failing check if a level bug remains even if generic checks passed
    if (bugStatus.remaining.length > 0 && errors.length === 0) {
      var firstId = bugStatus.remaining[0];
      var bugObj = null;
      for (var bi2 = 0; bi2 < level.bugs.length; bi2++) {
        if (level.bugs[bi2].id === firstId) {
          bugObj = level.bugs[bi2];
          break;
        }
      }
      errors.push({
        line: bugObj ? bugObj.lineHint : 1,
        col: 1,
        code: 'MISPLACED_BRACE',
        message: bugObj ? bugObj.targetHint : pickMessage('MISPLACED_BRACE')
      });
    }

    // 10. Deduplicate & Prioritize Errors: header -> main -> braces -> semicolons -> typos -> anchors
    var priorityMap = {
      EMPTY_SUBMISSION: 1,
      UNCLOSED_STRING: 2,
      CODE_COMMENTED_OUT: 3,
      ANCHOR_MISSING: 4,
      MISSING_HEADER: 10,
      BAD_HEADER_NAME: 11,
      BAD_HEADER_SYNTAX: 12,
      BAD_MAIN: 20,
      ELSE_WITHOUT_IF: 29,
      MISPLACED_BRACE: 30,
      UNBALANCED_LBRACE: 31,
      UNMATCHED_RBRACE: 32,
      MISSING_RPAREN: 34,
      MISSING_SEMI: 40,
      KEYWORD_TYPO: 50
    };

    var seenErr = {};
    var deduped = [];
    for (var eIdx = 0; eIdx < errors.length; eIdx++) {
      var err = errors[eIdx];
      var key = err.code + ':' + err.line;
      if (!seenErr[key]) {
        seenErr[key] = true;
        deduped.push(err);
      }
    }

    deduped.sort(function (a, b) {
      var pa = a.isMainTypo ? 21 : (priorityMap[a.code] || 99);
      var pb = b.isMainTypo ? 21 : (priorityMap[b.code] || 99);
      if (pa !== pb) return pa - pb;
      return a.line - b.line;
    });

    var passed = deduped.length === 0 && bugStatus.remaining.length === 0;
    return {
      passed: passed,
      errors: deduped,
      warnings: warnings,
      simulatedOutput: passed ? level.expectedOutput : '',
      bugsFixed: bugStatus.fixed,
      bugsRemaining: bugStatus.remaining
    };
  }

  var api = {
    validate: validate,
    tokenize: tokenize,
    MESSAGE_BANK: MESSAGE_BANK,
    pickMessage: pickMessage,
    resetMessageRotation: resetMessageRotation,
    levenshtein: levenshtein,
    damerauLevenshtein: damerauLevenshtein
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SyntaxValidator = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
