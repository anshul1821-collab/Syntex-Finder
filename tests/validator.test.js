/**
 * Syntax Fixer — Automated Validator Self-Test Suite
 * Runnable in Node (`node tests/validator.test.js`) AND in-browser via `#selftest`.
 */
(function (root) {
  'use strict';

  var levelsMod = (typeof module !== 'undefined' && module.exports)
    ? require('../js/levels.js')
    : root.SyntaxLevels;
  var validatorMod = (typeof module !== 'undefined' && module.exports)
    ? require('../js/validator.js')
    : root.SyntaxValidator;

  function substituteSlots(code, slotMap) {
    return String(code).replace(/\{\{slot:([a-zA-Z0-9_]+)\}\}/g, function (_, id) {
      return (slotMap && Object.prototype.hasOwnProperty.call(slotMap, id)) ? slotMap[id] : '';
    });
  }

  function makeAlternativeOne(code) {
    // Alternative 1: Allman braces, extra blank lines, int main(void), spaced printf
    return code
      .replace(/int main\(\)\s*\{/g, 'int main(void)\n{\n')
      .replace(/void ringBell\(\)\s*\{/g, 'void ringBell()\n{')
      .replace(/for\s*\(([^)]+)\)\s*\{/g, 'for ($1)\n    {')
      .replace(/if\s*\(([^)]+)\)\s*\{/g, 'if ($1)\n    {')
      .replace(/\}\s*else\s*\{/g, '}\n    else\n    {')
      .replace(/printf\(/g, 'printf ( ')
      .replace(/return 0;/g, '\n    return 0;\n');
  }

  function makeAlternativeTwo(code) {
    // Alternative 2: Harmless comments containing ; { } plus condensed spacing
    return code
      .replace('#include <stdio.h>', '#include <stdio.h> // { ; } comment check')
      .replace('return 0;', '/* harmless ; { } */\n    return 0;');
  }

  function assert(cond, detail) {
    if (!cond) throw new Error(detail || 'Assertion failed');
  }

  function sameSet(actual, expected) {
    var a = actual.slice().sort();
    var b = expected.slice().sort();
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function runAllValidatorTests() {
    var results = [];
    var validate = validatorMod.validate;
    var LEVELS = levelsMod.LEVELS;

    function record(name, levelId, fn) {
      try {
        fn();
        results.push({ name: name, levelId: levelId, passed: true, details: 'OK' });
      } catch (err) {
        results.push({ name: name, levelId: levelId, passed: false, details: err.message });
      }
    }

    // Message bank integrity check (all 17 codes, >= 2 rotating messages)
    record('Message bank contains all 17 required codes with >= 2 variants', 'ALL', function () {
      var required = [
        'MISSING_SEMI', 'UNBALANCED_LBRACE', 'UNMATCHED_RBRACE', 'MISSING_RPAREN',
        'MISSING_HEADER', 'BAD_HEADER_NAME', 'BAD_HEADER_SYNTAX', 'KEYWORD_TYPO',
        'BAD_MAIN', 'UNCLOSED_STRING', 'ELSE_WITHOUT_IF', 'MISPLACED_BRACE',
        'ANCHOR_MISSING', 'CODE_COMMENTED_OUT', 'EMPTY_SUBMISSION',
        'WRONG_SYMBOL_IN_SLOT', 'EMPTY_SLOT'
      ];
      required.forEach(function (code) {
        var list = validatorMod.MESSAGE_BANK[code];
        assert(Array.isArray(list) && list.length >= 2, 'Missing or short message list for ' + code);
        var m1 = validatorMod.pickMessage(code);
        var m2 = validatorMod.pickMessage(code);
        assert(m1 !== m2, 'Messages did not rotate for ' + code);
      });
    });

    // Partial & special scenarios map per level
    var partialCases = {
      1: {
        // 1-bug level: adding a comment without fixing ; still leaves semiPrintf
        code: '#include <stdio.h>\nint main() {\n    printf("Hello, Kingdom!\\n") // missing semi\n    return 0;\n}',
        fixed: [],
        remaining: ['semiPrintf']
      },
      2: {
        // Fix print -> printf, leave missing ) on line 5
        code: '#include <stdio.h>\nint main() {\n    printf("Printer online!\\n");\n    printf("Ink level: full!\\n";\n    return 0;\n}',
        fixed: ['printfTypo'],
        remaining: ['printfParen']
      },
      3: {
        // Place open {, leave close slot empty
        code: substituteSlots(levelsMod.getLevelById(3).starterCode, { open: '{', close: '' }),
        fixed: ['openBrace'],
        remaining: ['closeBrace']
      },
      4: {
        // Place wrong header #include <studio.h>
        code: substituteSlots(levelsMod.getLevelById(4).starterCode, { header: '#include <studio.h>' }),
        fixed: [],
        remaining: ['header']
      },
      5: {
        // Fix mian -> main and semiPrintf, leave retun
        code: '#include <stdio.h>\nint main() {\n    printf("Starting the engine!\\n");\n    retun 0;\n}',
        fixed: ['mainTypo', 'semiPrintf'],
        remaining: ['returnTypo']
      },
      6: {
        // Fix s1 and s2, leave s3 empty
        code: substituteSlots(levelsMod.getLevelById(6).starterCode, { s1: ';', s2: ';', s3: '' }),
        fixed: ['semiAge', 'semiScore'],
        remaining: ['semiPrintf']
      },
      7: {
        // Fix printf ;, leave loopClose missing
        code: '#include <stdio.h>\nint main() {\n    for (int i = 1; i <= 3; i++) {\n        printf("Count: %d\\n", i);\n\n    return 0;\n}',
        fixed: ['semiPrintf'],
        remaining: ['loopClose']
      },
      8: {
        // 1-bug level: unclosed if block with extra comment
        code: '#include <stdio.h>\nint main() {\n    int score = 75;\n    if (score >= 50) {\n        printf("You passed!\\n");\n    else {\n        printf("Try again!\\n");\n    }\n    return 0;\n}',
        fixed: [],
        remaining: ['ifClose']
      },
      9: {
        // Fix header + inte -> int, leave ; and closeIf missing
        code: substituteSlots(
          levelsMod.getLevelById(9).starterCode.replace('inte coins = 5;', 'int coins = 5;'),
          { header: '#include <stdio.h>', closeIf: '' }
        ),
        fixed: ['header', 'intTypo'],
        remaining: ['semiPrintf', 'ifClose']
      },
      10: {
        // Phase 1 fixed (hdr + main), Phase 2 & 3 still broken
        code: substituteSlots(
          levelsMod.getLevelById(10).starterCode.replace('int man()', 'int main()'),
          { header: '#include <stdio.h>', loopClose: '' }
        ),
        fixed: ['hdr', 'main'],
        remaining: ['forParen', 'loopClose', 'ifClose', 'semiTotal', 'semiUpdate', 'retKw']
      }
    };

    // Per-level suite (Levels 1-10)
    LEVELS.forEach(function (lvl) {
      // 1. Starter fails
      record('L' + lvl.id + ': Starter code fails with targeted error', lvl.id, function () {
        var starter = substituteSlots(lvl.starterCode, {});
        var res = validate(lvl.id, starter);
        assert(!res.passed, 'Starter unexpectedly passed');
        assert(res.errors.length >= 1, 'Expected at least 1 error on starter');
        assert(res.bugsRemaining.length === lvl.bugs.length, 'Expected all bugs remaining on starter, got ' + res.bugsRemaining.join(','));
      });

      // 2. Partial fix tracks bugsFixed & bugsRemaining accurately
      record('L' + lvl.id + ': Partial fix reports accurate bugsFixed & bugsRemaining', lvl.id, function () {
        var pc = partialCases[lvl.id];
        var res = validate(lvl.id, pc.code);
        assert(!res.passed, 'Partial code unexpectedly passed');
        assert(sameSet(res.bugsFixed, pc.fixed), 'Expected fixed=' + pc.fixed.join(',') + ' got=' + res.bugsFixed.join(','));
        assert(sameSet(res.bugsRemaining, pc.remaining), 'Expected remaining=' + pc.remaining.join(',') + ' got=' + res.bugsRemaining.join(','));
      });

      // 3. Canonical passes
      record('L' + lvl.id + ': Canonical solution passes', lvl.id, function () {
        var res = validate(lvl.id, lvl.canonicalCode);
        assert(res.passed, 'Canonical failed: ' + JSON.stringify(res.errors));
        assert(res.bugsRemaining.length === 0, 'Remaining bugs not empty: ' + res.bugsRemaining.join(','));
        assert(res.simulatedOutput === lvl.expectedOutput, 'Unexpected simulatedOutput');
      });

      // 4. Two alternative valid solutions pass
      record('L' + lvl.id + ': Alternative formatting (Allman + main(void) + spaces) passes', lvl.id, function () {
        var alt1 = makeAlternativeOne(lvl.canonicalCode);
        var res = validate(lvl.id, alt1);
        assert(res.passed, 'Alt1 failed: ' + JSON.stringify(res.errors));
      });

      record('L' + lvl.id + ': Alternative with comments containing ; { } passes', lvl.id, function () {
        var alt2 = makeAlternativeTwo(lvl.canonicalCode);
        var res = validate(lvl.id, alt2);
        assert(res.passed, 'Alt2 failed: ' + JSON.stringify(res.errors));
      });

      // 5. Cheats fail: empty, bare int main(){}, deleted line, commented line, altered string
      record('L' + lvl.id + ': Empty submission fails', lvl.id, function () {
        var res = validate(lvl.id, '   \n  ');
        assert(!res.passed && res.errors[0].code === 'EMPTY_SUBMISSION', 'Expected EMPTY_SUBMISSION');
      });

      record('L' + lvl.id + ': Bare int main(){} cheat fails', lvl.id, function () {
        var res = validate(lvl.id, '#include <stdio.h>\nint main() {}');
        assert(!res.passed, 'Bare int main(){} unexpectedly passed');
      });

      record('L' + lvl.id + ': Deleted required printf line fails', lvl.id, function () {
        var deleted = lvl.canonicalCode.replace(/^.*printf\(.*$/m, '');
        var res = validate(lvl.id, deleted);
        assert(!res.passed, 'Deleted printf line unexpectedly passed');
      });

      record('L' + lvl.id + ': Commented-out required code fails', lvl.id, function () {
        var commented = lvl.canonicalCode.replace(/(printf\([^\n]*)/, '// $1');
        var res = validate(lvl.id, commented);
        assert(!res.passed, 'Commented-out code unexpectedly passed');
      });

      record('L' + lvl.id + ': Altered printf string literal fails', lvl.id, function () {
        var altered = lvl.canonicalCode.replace(/printf\s*\(\s*"([^"]*)"/, 'printf("Tampered text!\\n"');
        var res = validate(lvl.id, altered);
        assert(!res.passed, 'Altered string literal unexpectedly passed');
      });
    });

    // Specific structural cheat tests & edge cases
    record('L4: Bad header variants produce specific codes', 4, function () {
      var r1 = validate(4, substituteSlots(levelsMod.getLevelById(4).starterCode, { header: '#include <studio.h>' }));
      assert(!r1.passed && r1.errors[0].code === 'BAD_HEADER_NAME', 'Expected BAD_HEADER_NAME for studio.h');

      var r2 = validate(4, substituteSlots(levelsMod.getLevelById(4).starterCode, { header: 'include <stdio.h>' }));
      assert(!r2.passed && r2.errors[0].code === 'BAD_HEADER_SYNTAX', 'Expected BAD_HEADER_SYNTAX for missing #');

      var r3 = validate(4, substituteSlots(levelsMod.getLevelById(4).starterCode, { header: '#include <stdio>' }));
      assert(!r3.passed && r3.errors[0].code === 'BAD_HEADER_SYNTAX', 'Expected BAD_HEADER_SYNTAX for missing .h');
    });

    record('L7: Cheat putting return 0; inside loop (closing } after return) fails', 7, function () {
      var cheat = [
        '#include <stdio.h>',
        'int main() {',
        '    for (int i = 1; i <= 3; i++) {',
        '        printf("Count: %d\\n", i);',
        '        return 0;',
        '    }',
        '}'
      ].join('\n');
      var res = validate(7, cheat);
      assert(!res.passed, 'L7 return-inside-loop cheat unexpectedly passed');
      assert(res.bugsRemaining.indexOf('loopClose') !== -1, 'Expected loopClose in bugsRemaining');
    });

    record('L8: Unattached else fails', 8, function () {
      var cheat = [
        '#include <stdio.h>',
        'int main() {',
        '    int score = 75;',
        '    if (score >= 50) {',
        '        printf("You passed!\\n");',
        '    }',
        '    score = 80;',
        '    else {',
        '        printf("Try again!\\n");',
        '    }',
        '    return 0;',
        '}'
      ].join('\n');
      var res = validate(8, cheat);
      assert(!res.passed, 'L8 unattached else cheat unexpectedly passed');
    });

    record('L10: Typing } on blank line instead of slot passes', 10, function () {
      var typedClose = levelsMod.getLevelById(10).starterCode
        .replace('{{slot:header}}', '#include <stdio.h>')
        .replace('int man()', 'int main()')
        .replace('int total = 0', 'int total = 0;')
        .replace('i++ {', 'i++) {')
        .replace('i * 10', 'i * 10;')
        .replace('{{slot:loopClose}}', '')
        .replace('    if (total >= 50)', '    }\n    if (total >= 50)')
        .replace('    else {', '    } else {')
        .replace('retrun 0;', 'return 0;');
      var res = validate(10, typedClose);
      assert(res.passed, 'L10 typed } solution failed: ' + JSON.stringify(res.errors));
    });

    record('L10: Return 0 pushed inside loop or else fails', 10, function () {
      var cheat = levelsMod.getLevelById(10).canonicalCode
        .replace('    }\n\n    if (total >= 50)', '    if (total >= 50)')
        .replace('    return 0;\n}', '    return 0;\n    }\n}');
      var res = validate(10, cheat);
      assert(!res.passed, 'L10 loop-swallowing-if cheat unexpectedly passed');
    });

    record('L1 & L7: No false errors from ; { } inside strings/comments or for(;;) headers', 7, function () {
      var edge = [
        '#include <stdio.h>',
        '/* { ; } unclosed-looking comment symbols */',
        'int main() {',
        '    // another } { ;',
        '    for (int i = 1; i <= 3; i++) {',
        '        printf("Count: %d\\n", i);',
        '    }',
        '    return 0;',
        '}'
      ].join('\n');
      var res = validate(7, edge);
      assert(res.passed, 'False error on comments or for(;;): ' + JSON.stringify(res.errors));
    });

    record('L3: Filling close slot before open slot credits closeBrace accurately', 3, function () {
      var code = substituteSlots(levelsMod.getLevelById(3).starterCode, { open: '', close: '}' });
      var res = validate(3, code);
      assert(!res.passed, 'Should not pass with missing open brace');
      assert(sameSet(res.bugsFixed, ['closeBrace']), 'Expected closeBrace fixed, got ' + res.bugsFixed.join(','));
      assert(sameSet(res.bugsRemaining, ['openBrace']), 'Expected openBrace remaining');
    });

    record('L10: Fixing Phase 3 bugs out of order credits Phase 3 accurately', 10, function () {
      var code = substituteSlots(
        levelsMod.getLevelById(10).starterCode
          .replace('int total = 0', 'int total = 0;')
          .replace('i * 10', 'i * 10;')
          .replace('retrun 0;', 'return 0;'),
        { header: '', loopClose: '' }
      );
      var res = validate(10, code);
      assert(!res.passed, 'Should not pass with Phase 1 & 2 remaining');
      assert(sameSet(res.bugsFixed, ['semiTotal', 'semiUpdate', 'retKw']), 'Expected Phase 3 fixed, got ' + res.bugsFixed.join(','));
    });

    record('L10: Fixing ifClose alone out of order credits ifClose independently', 10, function () {
      var code = substituteSlots(
        levelsMod.getLevelById(10).starterCode.replace('else {', '} else {'),
        { header: '', loopClose: '' }
      );
      var res = validate(10, code);
      assert(!res.passed, 'Should not pass with 7 bugs remaining');
      assert(sameSet(res.bugsFixed, ['ifClose']), 'Expected [ifClose], got ' + res.bugsFixed.join(','));
      assert(res.bugsRemaining.length === 7, 'Expected 7 remaining, got ' + res.bugsRemaining.length);
    });

    record('L10: Fixing 7 of 8 bugs leaving only loopClose reports exactly [loopClose]', 10, function () {
      var code = levelsMod.getLevelById(10).canonicalCode.replace('    }\n\n    if', '\n    if');
      var res = validate(10, code);
      assert(!res.passed, 'Should not pass without loopClose');
      assert(sameSet(res.bugsRemaining, ['loopClose']), 'Expected [loopClose], got ' + res.bugsRemaining.join(','));
    });

    record('L3: expectedOutput matches true C execution order (main prints before ringBell)', 3, function () {
      var lvl3 = levelsMod.getLevelById(3);
      assert(lvl3.expectedOutput === 'Bridge repaired!\nDing-dong!',
        'Unexpected L3 output: ' + JSON.stringify(lvl3.expectedOutput));
    });

    record('L4: Non-stdio header #include <math.h> yields BAD_HEADER_NAME', 4, function () {
      var res = validate(4, substituteSlots(levelsMod.getLevelById(4).starterCode, { header: '#include <math.h>' }));
      assert(!res.passed && res.errors[0].code === 'BAD_HEADER_NAME', 'Expected BAD_HEADER_NAME, got ' + JSON.stringify(res.errors));
    });

    record('L10: Phase 3 lines accurately include line 20 (retrun 0;)', 10, function () {
      var lvl10 = levelsMod.getLevelById(10);
      var starterLines = lvl10.starterCode.split('\n');
      var p3 = lvl10.phases[2];
      assert(p3.lines.indexOf(20) !== -1 && starterLines[19].indexOf('retrun') !== -1,
        'Phase 3 lines do not match retrun 0; on line 20: ' + JSON.stringify(p3.lines));
    });

    record('L1: #include<stdio.h> without space passes', 1, function () {
      var code = levelsMod.getLevelById(1).canonicalCode.replace('#include <stdio.h>', '#include<stdio.h>');
      var res = validate(1, code);
      assert(res.passed, '#include<stdio.h> should pass: ' + JSON.stringify(res.errors));
    });

    record('L5: Valid return(0); passes', 5, function () {
      var code = levelsMod.getLevelById(5).canonicalCode.replace('return 0;', 'return(0);');
      var res = validate(5, code);
      assert(res.passed, 'return(0); should pass: ' + JSON.stringify(res.errors));
    });

    record('L6: Colon distractor reports MISSING_SEMI instead of MISPLACED_BRACE', 6, function () {
      var code = substituteSlots(levelsMod.getLevelById(6).starterCode, { s1: ':', s2: ';', s3: ';' });
      var res = validate(6, code);
      assert(!res.passed && res.errors[0].code === 'MISSING_SEMI',
        'Expected MISSING_SEMI for colon, got ' + JSON.stringify(res.errors));
    });

    record('L6: Comma distractor reports MISSING_SEMI instead of MISPLACED_BRACE', 6, function () {
      var code = substituteSlots(levelsMod.getLevelById(6).starterCode, { s1: ',', s2: ';', s3: ';' });
      var res = validate(6, code);
      assert(!res.passed && res.errors[0].code === 'MISSING_SEMI',
        'Expected MISSING_SEMI for comma, got ' + JSON.stringify(res.errors));
    });

    record('L8: Stray semicolon after if (...) fails with MISSING_SEMI', 8, function () {
      var code = levelsMod.getLevelById(8).canonicalCode.replace('>= 50) {', '>= 50); {');
      var res = validate(8, code);
      assert(!res.passed && res.errors.some(function (e) { return e.code === 'MISSING_SEMI'; }),
        'Expected stray semicolon error on if(...); {, got ' + JSON.stringify(res.errors));
    });

    record('L1: Stray semicolon after int main(); { fails', 1, function () {
      var code = levelsMod.getLevelById(1).canonicalCode.replace('int main() {', 'int main(); {');
      var res = validate(1, code);
      assert(!res.passed && res.errors.some(function (e) { return e.code === 'MISSING_SEMI'; }),
        'Expected stray semicolon error on int main(); {, got ' + JSON.stringify(res.errors));
    });

    record('L4: Trailing block comment on #include <stdio.h> /* c */ passes', 4, function () {
      var code = levelsMod.getLevelById(4).canonicalCode.replace('#include <stdio.h>', '#include <stdio.h> /* header */');
      var res = validate(4, code);
      assert(res.passed, 'Expected #include <stdio.h> /* header */ to pass: ' + JSON.stringify(res.errors));
    });

    record('L1: Extra undeclared statement xyz = 123; fails', 1, function () {
      var code = levelsMod.getLevelById(1).canonicalCode.replace('return 0;', 'xyz = 123;\n    return 0;');
      var res = validate(1, code);
      assert(!res.passed, 'Expected undeclared identifier xyz = 123; to fail');
    });

    record('Unclosed string yields UNCLOSED_STRING without cascading garbage', 1, function () {
      var broken = '#include <stdio.h>\nint main() {\n    printf("Hello, Kingdom!\\n);\n    return 0;\n}';
      var res = validate(1, broken);
      assert(!res.passed && res.errors.length === 1 && res.errors[0].code === 'UNCLOSED_STRING',
        'Expected single UNCLOSED_STRING, got ' + JSON.stringify(res.errors));
    });

    // Level 10 Final Boss deep audit regressions (all 8 single-bug isolations, priority, duplicate return, fillCode)
    (function () {
      var l10 = levelsMod.getLevelById(10);
      var l10Unfix = {
        hdr: function (s) { return s.replace('#include <stdio.h>', ''); },
        main: function (s) { return s.replace('int main() {', 'int man() {'); },
        forParen: function (s) { return s.replace('i <= castles; i++) {', 'i <= castles; i++ {'); },
        loopClose: function (s) { return s.replace('    }\n\n    if (total >= 50)', '    \n\n    if (total >= 50)'); },
        ifClose: function (s) { return s.replace('    } else {', '    else {'); },
        semiTotal: function (s) { return s.replace('int total = 0;\n', 'int total = 0\n'); },
        semiUpdate: function (s) { return s.replace('i * 10;\n', 'i * 10\n'); },
        retKw: function (s) { return s.replace('return 0;', 'retrun 0;'); }
      };
      l10.bugs.forEach(function (bug) {
        record('L10: Single-bug isolation removing only ' + bug.id + ' yields [' + bug.id + ']', 10, function () {
          var broken = l10Unfix[bug.id](l10.canonicalCode);
          var res = validate(10, broken);
          assert(!res.passed, 'Expected failure when removing ' + bug.id);
          assert(sameSet(res.bugsRemaining, [bug.id]), 'Expected [' + bug.id + '], got ' + JSON.stringify(res.bugsRemaining));
        });
      });

      record('L10: Duplicate return 0; inside loop fails', 10, function () {
        var cheat = l10.canonicalCode.replace('total = total + i * 10;', 'total = total + i * 10;\n        return 0;');
        var res = validate(10, cheat);
        assert(!res.passed, 'Expected duplicate return 0; inside loop to fail');
      });

      record('L10: Missing ifClose prioritizes ELSE_WITHOUT_IF on line 16', 10, function () {
        var res = validate(10, l10Unfix.ifClose(l10.canonicalCode));
        assert(!res.passed && res.errors[0].code === 'ELSE_WITHOUT_IF' && res.errors[0].line === 16,
          'Expected ELSE_WITHOUT_IF@16 first, got ' + JSON.stringify(res.errors[0]));
      });

      record('L8: Missing ifClose prioritizes ELSE_WITHOUT_IF on line 8', 8, function () {
        var l8 = levelsMod.getLevelById(8);
        var res = validate(8, substituteSlots(l8.starterCode, {}));
        assert(!res.passed && res.errors[0].code === 'ELSE_WITHOUT_IF' && res.errors[0].line === 8,
          'Expected ELSE_WITHOUT_IF@8 first, got ' + JSON.stringify(res.errors[0]));
      });

      record('L10: fillCode + canonical slots matches canonicalCode exactly', 10, function () {
        var filled = substituteSlots(l10.fillCode, { header: '#include <stdio.h>', loopClose: '}' });
        assert(filled === l10.canonicalCode, 'L10 fillCode mismatch against canonicalCode');
      });
    })();

    return results;
  }

  // Node CLI execution
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runAllValidatorTests: runAllValidatorTests };
    if (require.main === module) {
      var out = runAllValidatorTests();
      var failed = out.filter(function (r) { return !r.passed; });
      out.forEach(function (r) {
        console.log((r.passed ? '[PASS] ' : '[FAIL] ') + r.name + (r.passed ? '' : ' -> ' + r.details));
      });
      console.log('\nTotal: ' + out.length + ' | Passed: ' + (out.length - failed.length) + ' | Failed: ' + failed.length);
      process.exit(failed.length > 0 ? 1 : 0);
    }
  } else {
    root.SyntaxValidatorTests = { runAllValidatorTests: runAllValidatorTests };
  }
})(typeof window !== 'undefined' ? window : globalThis);
