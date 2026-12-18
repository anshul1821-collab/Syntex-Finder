/**
 * Syntax Fixer — Level Definitions (Levels 1–10)
 * Pure data + bug detector descriptors. Zero DOM access; Node-compatible.
 */
(function (root) {
  'use strict';

  var LEVELS = [
    {
      id: 1,
      title: 'The Missing Semicolon',
      kingdomDistrict: 'Welcome Gate',
      story: 'The Welcome Gate sign went dark! The Glitch nibbled away a tiny punctuation mark at the end of a command.',
      instructions: 'Find the line that prints the welcome greeting and add the missing semicolon (;) at the end.',
      mode: 'EDIT',
      parSeconds: 45,
      readOnlyLines: [1],
      knownIdentifiers: [],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    printf("Hello, Kingdom!\\n")',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    printf("Hello, Kingdom!\\n");',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [],
      tray: [],
      nonBugTokens: [
        '#include <stdio.h>', 'int', 'main', '(', ')', '{',
        'printf', '(', '"Hello, Kingdom!\\n"', ')',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: 'printf', depth: 1, parentKind: 'main' },
        { text: '"Hello, Kingdom!\\n"', depth: 1, parentKind: 'main' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'semiPrintf',
          phase: 1,
          label: 'Missing semicolon after printf',
          lineHint: 4,
          targetHint: 'Look at the end of line 4: printf("Hello, Kingdom!\\n") needs a ; right after ).'
        }
      ],
      hints: [
        'Look at the line containing printf — every C command needs a finisher.',
        'Check line 4 closely. Something small is missing right after the closing parenthesis )!',
        'Add a semicolon ; at the very end of line 4: printf("Hello, Kingdom!\\n");'
      ],
      whyItWorks: 'In C, almost every instruction is a statement that must end with a semicolon (;). Without it, the checker cannot tell where the printf command stops and return 0 starts!',
      detectiveNote: 'Every C statement usually ends with a semicolon.',
      expectedOutput: 'Hello, Kingdom!'
    },

    {
      id: 2,
      title: 'The Broken Printer',
      kingdomDistrict: 'Printer Workshop',
      story: 'The Royal Printer is sputtering! Two mistakes slipped into its printing instructions.',
      instructions: 'Repair both bugs: spell the print function correctly and close the missing parenthesis.',
      mode: 'EDIT',
      parSeconds: 60,
      readOnlyLines: [1],
      knownIdentifiers: [],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    print("Printer online!\\n");',
        '    printf("Ink level: full!\\n";',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    printf("Printer online!\\n");',
        '    printf("Ink level: full!\\n");',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [],
      tray: [],
      nonBugTokens: [
        '#include <stdio.h>', 'int', 'main', '(', ')', '{',
        '(', '"Printer online!\\n"', ')', ';',
        'printf', '(', '"Ink level: full!\\n"', ';',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: '"Printer online!\\n"', depth: 1, parentKind: 'main' },
        { text: '"Ink level: full!\\n"', depth: 1, parentKind: 'main' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'printfTypo',
          phase: 1,
          label: 'Function name typo (print -> printf)',
          lineHint: 4,
          targetHint: 'On line 4, change print to printf (with an f at the end for formatted print!).'
        },
        {
          id: 'printfParen',
          phase: 1,
          label: 'Missing closing ) on second printf',
          lineHint: 5,
          targetHint: 'On line 5, add a closing ) right after the string and before the semicolon ;.'
        }
      ],
      hints: [
        'Check both lines that try to display text — one has a spelling slip and one has an unclosed bracket.',
        'Line 4 says print instead of printf, and line 5 opens ( without closing it before ;.',
        'Change print to printf on line 4, and add ) before ; on line 5: printf("Ink level: full!\\n");'
      ],
      whyItWorks: 'C\'s standard output function is spelled printf ("print formatted"), never just print. Also, every opening parenthesis ( around arguments needs its matching closing ) before the semicolon.',
      detectiveNote: 'printf needs the right function name, with an f, and the right brackets.',
      expectedOutput: 'Printer online!\nInk level: full!'
    },

    {
      id: 3,
      title: 'The Lost Braces',
      kingdomDistrict: 'The Bridge',
      story: 'The drawbridge controls are disconnected! Two curly braces flew off the bridge blueprint.',
      instructions: 'Drag the right curly braces from the symbol tray into the two glowing slots.',
      mode: 'DRAG',
      parSeconds: 60,
      readOnlyLines: [],
      knownIdentifiers: ['ringBell'],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'void ringBell() {{slot:open}}',
        '    printf("Ding-dong!\\n");',
        '}',
        '',
        'int main() {',
        '    printf("Bridge repaired!\\n");',
        '    ringBell();',
        '    return 0;',
        '{{slot:close}}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'void ringBell() {',
        '    printf("Ding-dong!\\n");',
        '}',
        '',
        'int main() {',
        '    printf("Bridge repaired!\\n");',
        '    ringBell();',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [
        {
          id: 'open',
          kind: 'inline',
          expected: '{',
          label: 'Opening brace for ringBell',
          distractorFeedback: {
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Parentheses () wrap inputs, not code blocks. Choose an opening curly brace {' },
            ']': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Square brackets [] are not curly braces! Pick { to open ringBell.' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A semicolon ; ends a statement, not a function header! Pick { instead.' },
            '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That brace points the wrong way! Use { to open ringBell, and } to close main.' }
          }
        },
        {
          id: 'close',
          kind: 'inline',
          expected: '}',
          label: 'Closing brace for main',
          distractorFeedback: {
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: ') is a parenthesis, not a curly brace! main needs } at the end.' },
            ']': { code: 'WRONG_SYMBOL_IN_SLOT', message: '] is a square bracket! A C block always ends with }.' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'return 0 already has its semicolon; main needs a closing }.' },
            '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That opens a new block instead of closing main! Use } here.' }
          }
        }
      ],
      tray: ['{', '}', ')', ';', ']'],
      nonBugTokens: [
        '#include <stdio.h>', 'void', 'ringBell', '(', ')',
        'printf', '(', '"Ding-dong!\\n"', ')', ';', '}',
        'int', 'main', '(', ')', '{',
        'printf', '(', '"Bridge repaired!\\n"', ')', ';',
        'ringBell', '(', ')', ';', 'return', '0', ';'
      ],
      anchors: [
        { text: '"Ding-dong!\\n"', depth: 1, parentKind: 'func' },
        { text: '"Bridge repaired!\\n"', depth: 1, parentKind: 'main' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'openBrace',
          phase: 1,
          label: 'Missing { to open ringBell()',
          lineHint: 3,
          targetHint: 'Line 3 starts the ringBell() function—drop an opening curly brace { into the first slot.'
        },
        {
          id: 'closeBrace',
          phase: 1,
          label: 'Missing } to close main()',
          lineHint: 11,
          targetHint: 'Line 11 ends main()—drop a closing curly brace } into the bottom slot.'
        }
      ],
      hints: [
        'Every function in C is wrapped inside a matching pair of curly braces.',
        'Look at lines 3 and 11: ringBell() needs a partner to open, and main() needs a partner to close.',
        'Place { in the top slot after void ringBell(), and } in the bottom slot after return 0;.'
      ],
      whyItWorks: 'Curly braces { and } group all statements belonging to a function together. Whenever you open a block with {, you must eventually pair it with a closing }.',
      detectiveNote: 'Opening { and closing } braces always come in pairs.',
      expectedOutput: 'Bridge repaired!\nDing-dong!'
    },

    {
      id: 4,
      title: 'The Missing Header',
      kingdomDistrict: 'The Library',
      story: 'The Grand Library catalog cannot recognize printf! Its toolbox line was stolen.',
      instructions: 'Drag the exact #include line into the top slot so the program has access to printf.',
      mode: 'DRAG',
      parSeconds: 45,
      readOnlyLines: [],
      knownIdentifiers: [],
      allowedExtraTokens: ['void'],
      starterCode: [
        '{{slot:header}}',
        '',
        'int main() {',
        '    printf("Library opened!\\n");',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    printf("Library opened!\\n");',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [
        {
          id: 'header',
          kind: 'row',
          expected: '#include <stdio.h>',
          label: 'Header include line',
          distractorFeedback: {
            '#include <studio.h>': {
              code: 'BAD_HEADER_NAME',
              message: 'Watch that sneaky letter u! It is stdio.h (Standard Input/Output), not studio.h.'
            },
            'include <stdio.h>': {
              code: 'BAD_HEADER_SYNTAX',
              message: 'Almost! Preprocessor directives in C must begin with a # sign.'
            },
            '#include <stdio>': {
              code: 'BAD_HEADER_SYNTAX',
              message: 'Close! C header filenames need .h at the end: #include <stdio.h>.'
            }
          }
        }
      ],
      tray: [
        '#include <stdio.h>',
        '#include <studio.h>',
        'include <stdio.h>',
        '#include <stdio>'
      ],
      nonBugTokens: [
        'int', 'main', '(', ')', '{',
        'printf', '(', '"Library opened!\\n"', ')', ';',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: '"Library opened!\\n"', depth: 1, parentKind: 'main' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'header',
          phase: 1,
          label: 'Missing valid #include <stdio.h>',
          lineHint: 1,
          targetHint: 'Drop #include <stdio.h> (with #, stdio, and .h) into the top header slot.'
        }
      ],
      hints: [
        'printf lives inside C\'s standard input/output toolbox.',
        'Check line 1: a valid header needs #, the word include, and <stdio.h> spelled without a u.',
        'Choose #include <stdio.h> and place it in the top slot.'
      ],
      whyItWorks: '#include tells C to bring in a ready-made toolbox before checking your code. "stdio" stands for Standard Input/Output, which is the toolbox that defines printf so your program can print text!',
      detectiveNote: 'printf requires #include <stdio.h>.',
      expectedOutput: 'Library opened!'
    },

    {
      id: 5,
      title: 'The Broken Main Function',
      kingdomDistrict: 'The Engine Room',
      story: 'The Engine Room refuses to start! The Glitch scrambled the starting line and two pieces inside.',
      instructions: 'Fix all 3 bugs: repair main, add the missing semicolon, and fix the return keyword.',
      mode: 'EDIT',
      parSeconds: 90,
      readOnlyLines: [1],
      knownIdentifiers: [],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int mian() {',
        '    printf("Starting the engine!\\n")',
        '    retun 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    printf("Starting the engine!\\n");',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [],
      tray: [],
      nonBugTokens: [
        '#include <stdio.h>', 'int', '(', ')', '{',
        'printf', '(', '"Starting the engine!\\n"', ')',
        '0', ';', '}'
      ],
      anchors: [
        { text: '"Starting the engine!\\n"', depth: 1, parentKind: 'main' },
        { text: '0', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'mainTypo',
          phase: 1,
          label: 'Typo in main (mian -> main)',
          lineHint: 3,
          targetHint: 'Line 3 says int mian() — swap the letters to spell int main().'
        },
        {
          id: 'semiPrintf',
          phase: 1,
          label: 'Missing semicolon after printf',
          lineHint: 4,
          targetHint: 'Add a semicolon ; at the end of line 4 after ).'
        },
        {
          id: 'returnTypo',
          phase: 1,
          label: 'Typo in return (retun -> return)',
          lineHint: 5,
          targetHint: 'Line 5 says retun 0; — add the missing r to spell return 0;.'
        }
      ],
      hints: [
        'Check the function name at the start, the end of the printf line, and the final keyword.',
        'Lines 3, 4, and 5 each hold one clue: mian, a missing ;, and retun.',
        'Fix line 3 to int main() {, add ; at the end of line 4, and change retun to return on line 5.'
      ],
      whyItWorks: 'Every C program starts executing at the main() function—if main is misspelled, the engine has no starting point! And just like printf, keywords like return must be spelled exactly right.',
      detectiveNote: 'main() is where every C program starts, so spell it correctly.',
      expectedOutput: 'Starting the engine!'
    },

    {
      id: 6,
      title: 'The Confused Variables',
      kingdomDistrict: 'Variable Vault',
      story: 'Inside the Variable Vault, age and score numbers are spilling everywhere without statement endings!',
      instructions: 'Place the correct punctuation tile in all 3 slots to seal the variable declarations and printf.',
      mode: 'DRAG',
      parSeconds: 60,
      readOnlyLines: [],
      knownIdentifiers: ['age', 'score'],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int age = 12 {{slot:s1}}',
        '    int score = 40 {{slot:s2}}',
        '    printf("%d\\n", age + score) {{slot:s3}}',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int age = 12 ;',
        '    int score = 40 ;',
        '    printf("%d\\n", age + score) ;',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [
        {
          id: 's1',
          kind: 'inline',
          expected: ';',
          label: 'End of int age = 12',
          distractorFeedback: {
            ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a colon! Variable declarations in C end with a semicolon ;.' },
            ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A comma separates items in a list, while a statement needs a semicolon ;!' }
          }
        },
        {
          id: 's2',
          kind: 'inline',
          expected: ';',
          label: 'End of int score = 40',
          distractorFeedback: {
            ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A colon won\'t end a C variable line—pick a semicolon ;!' },
            ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Not a comma! int score = 40 needs a semicolon ; at the end.' }
          }
        },
        {
          id: 's3',
          kind: 'inline',
          expected: ';',
          label: 'End of printf line',
          distractorFeedback: {
            ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a colon, a different symbol! printf ends with a semicolon ;.' },
            ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Notice there is already a comma inside printf; the end needs a semicolon ;.' }
          }
        }
      ],
      tray: [';', ';', ';', ':', ','],
      nonBugTokens: [
        '#include <stdio.h>', 'int', 'main', '(', ')', '{',
        'int', 'age', '=', '12',
        'int', 'score', '=', '40',
        'printf', '(', '"%d\\n"', ',', 'age', '+', 'score', ')',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: 'age', depth: 1, parentKind: 'main' },
        { text: 'score', depth: 1, parentKind: 'main' },
        { text: '"%d\\n"', depth: 1, parentKind: 'main' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'semiAge',
          phase: 1,
          label: 'Missing semicolon after int age = 12',
          lineHint: 4,
          targetHint: 'Drop a semicolon ; into slot 1 at the end of line 4.'
        },
        {
          id: 'semiScore',
          phase: 1,
          label: 'Missing semicolon after int score = 40',
          lineHint: 5,
          targetHint: 'Drop a semicolon ; into slot 2 at the end of line 5.'
        },
        {
          id: 'semiPrintf',
          phase: 1,
          label: 'Missing semicolon after printf',
          lineHint: 6,
          targetHint: 'Drop a semicolon ; into slot 3 at the end of line 6.'
        }
      ],
      hints: [
        'Notice that declaring a variable (like int age = 12) is a C statement too!',
        'Watch out for the colon : and comma , distractors on lines 4, 5, and 6.',
        'Place the three ; tiles into all three slots on lines 4, 5, and 6.'
      ],
      whyItWorks: 'Both variable declarations (int age = 12;) and function calls (printf(...);) are complete statements in C, so each one needs its own semicolon at the end.',
      detectiveNote: 'Declarations like int age = 12; also end with a semicolon.',
      expectedOutput: '52'
    },

    {
      id: 7,
      title: 'The Loop Disaster',
      kingdomDistrict: 'Clockwork Factory',
      story: 'The Clockwork counter is stuck spinning forever because the loop never closes!',
      instructions: 'Fix the printf semicolon and close the for loop with } BEFORE return 0;.',
      mode: 'EDIT',
      parSeconds: 100,
      readOnlyLines: [1],
      knownIdentifiers: ['i'],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    for (int i = 1; i <= 3; i++) {',
        '        printf("Count: %d\\n", i)',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    for (int i = 1; i <= 3; i++) {',
        '        printf("Count: %d\\n", i);',
        '    }',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [],
      tray: [],
      nonBugTokens: [
        '#include <stdio.h>', 'int', 'main', '(', ')', '{',
        'for', '(', 'int', 'i', '=', '1', ';', 'i', '<=', '3', ';', 'i', '++', ')', '{',
        'printf', '(', '"Count: %d\\n"', ',', 'i', ')',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: '"Count: %d\\n"', depth: 2, parentKind: 'for' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'semiPrintf',
          phase: 1,
          label: 'Missing semicolon after printf inside loop',
          lineHint: 5,
          targetHint: 'Add ; at the end of line 5: printf("Count: %d\\n", i);'
        },
        {
          id: 'loopClose',
          phase: 1,
          label: 'Missing } closing the for loop before return 0;',
          lineHint: 6,
          targetHint: 'Type } on line 6 to close the for loop before return 0; runs!'
        }
      ],
      hints: [
        'The loop starts with { on line 4, so where should its repeating section stop?',
        'Line 5 needs a ;, and line 6 needs a closing brace before return 0; so return 0 stays outside the loop.',
        'Put ; at the end of line 5, and put } on line 6 right above return 0;.'
      ],
      whyItWorks: 'A loop\'s curly braces { } wrap only the lines that should repeat. By closing } right after printf and before return 0;, the loop counts 1, 2, 3 and then main finishes cleanly!',
      detectiveNote: 'A loop\'s braces wrap exactly the lines that repeat.',
      expectedOutput: 'Count: 1\nCount: 2\nCount: 3'
    },

    {
      id: 8,
      title: 'The If-Else Mystery',
      kingdomDistrict: 'Crossroads Signal Tower',
      story: 'The signal tower switches are confused—the else path crashed straight into the if branch!',
      instructions: 'Close the if block properly before the else keyword.',
      mode: 'EDIT',
      parSeconds: 100,
      readOnlyLines: [1],
      knownIdentifiers: ['score'],
      allowedExtraTokens: ['void'],
      starterCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int score = 75;',
        '',
        '    if (score >= 50) {',
        '        printf("You passed!\\n");',
        '    else {',
        '        printf("Try again!\\n");',
        '    }',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int score = 75;',
        '',
        '    if (score >= 50) {',
        '        printf("You passed!\\n");',
        '    } else {',
        '        printf("Try again!\\n");',
        '    }',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [],
      tray: [],
      nonBugTokens: [
        '#include <stdio.h>', 'int', 'main', '(', ')', '{',
        'int', 'score', '=', '75', ';',
        'if', '(', 'score', '>=', '50', ')', '{',
        'printf', '(', '"You passed!\\n"', ')', ';',
        'else', '{',
        'printf', '(', '"Try again!\\n"', ')', ';', '}',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: '"You passed!\\n"', depth: 2, parentKind: 'if' },
        { text: 'else', depth: 1, parentKind: 'main' },
        { text: '"Try again!\\n"', depth: 2, parentKind: 'else' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'ifClose',
          phase: 1,
          label: 'Missing } before else',
          lineHint: 8,
          targetHint: 'Add a closing } right before else (like } else { or on its own line above else).'
        }
      ],
      hints: [
        'An else block can only start after the matching if block has finished.',
        'Look right above line 8 (else {): the if block opened on line 6 never closed!',
        'Change line 8 to } else { (or add } on the line right before else {).'
      ],
      whyItWorks: 'In an if-else fork, the if branch and the else branch are two separate blocks. Closing the if block with } right before else tells C where the "true" path ends and the "otherwise" path begins.',
      detectiveNote: 'An else must follow a properly closed if block.',
      expectedOutput: 'You passed!'
    },

    {
      id: 9,
      title: 'The Mixed-Up Program',
      kingdomDistrict: 'Academy Tower',
      story: 'The Academy Tower has 4 tangled bugs—both missing tiles and typed mistakes!',
      instructions: 'Drag the right header and closing brace into the two slots, AND type fixes for the typo and missing semicolon.',
      mode: 'MIXED',
      parSeconds: 180,
      readOnlyLines: [],
      knownIdentifiers: ['coins'],
      allowedExtraTokens: ['void'],
      starterCode: [
        '{{slot:header}}',
        '',
        'int main() {',
        '    inte coins = 5;',
        '',
        '    printf("Coins: %d\\n", coins)',
        '',
        '    if (coins > 3) {',
        '        printf("Rich!\\n");',
        '    {{slot:closeIf}}',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      fillCode: [
        '{{slot:header}}',
        '',
        'int main() {',
        '    int coins = 5;',
        '',
        '    printf("Coins: %d\\n", coins);',
        '',
        '    if (coins > 3) {',
        '        printf("Rich!\\n");',
        '    {{slot:closeIf}}',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int coins = 5;',
        '',
        '    printf("Coins: %d\\n", coins);',
        '',
        '    if (coins > 3) {',
        '        printf("Rich!\\n");',
        '    }',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [
        {
          id: 'header',
          kind: 'row',
          expected: '#include <stdio.h>',
          label: 'Header include slot',
          distractorFeedback: {
            '#include <stdlib.h>': {
              code: 'BAD_HEADER_NAME',
              message: 'That\'s a real header, but printf lives in stdio.h.'
            },
            '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A closing brace cannot start the file—the top needs a #include header!' },
            '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Curly braces belong inside functions; the top needs #include <stdio.h>!' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top line needs #include <stdio.h> for printf.' },
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top line needs #include <stdio.h> for printf.' }
          }
        },
        {
          id: 'closeIf',
          kind: 'row',
          expected: '}',
          label: 'Closing brace for if block',
          distractorFeedback: {
            '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The if block already opened with { — now it needs } to close!' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Use } to close the if block before return 0;.' },
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a parenthesis! Blocks close with a curly brace }.' },
            '#include <stdio.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Headers go at the very top of the file, not inside main()!' },
            '#include <stdlib.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Headers go at the top of the file—this slot needs } to close the if block.' }
          }
        }
      ],
      tray: ['#include <stdio.h>', '#include <stdlib.h>', '}', '{', ';', ')'],
      nonBugTokens: [
        'int', 'main', '(', ')', '{',
        'coins', '=', '5', ';',
        'printf', '(', '"Coins: %d\\n"', ',', 'coins', ')',
        'if', '(', 'coins', '>', '3', ')', '{',
        'printf', '(', '"Rich!\\n"', ')', ';',
        'return', '0', ';', '}'
      ],
      anchors: [
        { text: 'coins', depth: 1, parentKind: 'main' },
        { text: '"Coins: %d\\n"', depth: 1, parentKind: 'main' },
        { text: '"Rich!\\n"', depth: 2, parentKind: 'if' },
        { text: 'return', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'header',
          phase: 1,
          label: 'Missing #include <stdio.h>',
          lineHint: 1,
          targetHint: 'Drag #include <stdio.h> into the top header slot (not stdlib.h!).'
        },
        {
          id: 'intTypo',
          phase: 1,
          label: 'Keyword typo (inte -> int)',
          lineHint: 4,
          targetHint: 'On line 4, fix inte coins = 5; to int coins = 5;.'
        },
        {
          id: 'semiPrintf',
          phase: 1,
          label: 'Missing semicolon after printf',
          lineHint: 6,
          targetHint: 'Add ; at the end of line 6: printf("Coins: %d\\n", coins);'
        },
        {
          id: 'ifClose',
          phase: 1,
          label: 'Missing } closing the if block',
          lineHint: 10,
          targetHint: 'Drag } into the lower slot to close the if (coins > 3) block.'
        }
      ],
      hints: [
        'Work from top to bottom: header first, then braces, then statements and spelling.',
        'Check the top slot, line 4 (inte), line 6 (missing ;), and the lower slot closing if.',
        'Put #include <stdio.h> in slot 1, } in slot 2, change inte to int on line 4, and add ; at line 6.'
      ],
      whyItWorks: 'Great detectives inspect in layers: header toolbox first, then matching { } blocks, then semicolons, and finally keyword spelling. Fixing all four brings the Academy Tower online!',
      detectiveNote: 'Check in order: header -> braces -> statements -> spelling.',
      expectedOutput: 'Coins: 5\nRich!'
    },

    {
      id: 10,
      title: 'The Final Boss: The Glitch',
      kingdomDistrict: 'Whole Kingdom + Castle',
      story: 'The Glitch has infected the Royal Castle Mainframe with 8 bugs across 3 defensive phases! Repair all 8 bugs to banish The Glitch forever.',
      instructions: 'Use both the Symbol Tray and direct code editing to break all 3 phases of The Glitch\'s defenses.',
      mode: 'MIXED',
      parSeconds: 420,
      readOnlyLines: [],
      knownIdentifiers: ['castles', 'total', 'i'],
      allowedExtraTokens: ['void'],
      isBoss: true,
      phases: [
        { id: 1, name: "Phase 1: The Glitch's Shield", lines: [1, 3], bugIds: ['hdr', 'main'] },
        { id: 2, name: "Phase 2: The Glitch's Loop-Trap", lines: [9, 12, 16], bugIds: ['forParen', 'loopClose', 'ifClose'] },
        { id: 3, name: "Phase 3: The Glitch's Core", lines: [5, 10, 20], bugIds: ['semiTotal', 'semiUpdate', 'retKw'] }
      ],
      starterCode: [
        '{{slot:header}}',
        '',
        'int man() {',
        '    int castles = 3;',
        '    int total = 0',
        '',
        '    printf("Counting castle points...\\n");',
        '',
        '    for (int i = 1; i <= castles; i++ {',
        '        total = total + i * 10',
        '        printf("Castle %d: %d points\\n", i, total);',
        '    {{slot:loopClose}}',
        '',
        '    if (total >= 50) {',
        '        printf("The kingdom is safe!\\n");',
        '    else {',
        '        printf("The Glitch is winning!\\n");',
        '    }',
        '',
        '    retrun 0;',
        '}'
      ].join('\n'),
      fillCode: [
        '{{slot:header}}',
        '',
        'int main() {',
        '    int castles = 3;',
        '    int total = 0;',
        '',
        '    printf("Counting castle points...\\n");',
        '',
        '    for (int i = 1; i <= castles; i++) {',
        '        total = total + i * 10;',
        '        printf("Castle %d: %d points\\n", i, total);',
        '    {{slot:loopClose}}',
        '',
        '    if (total >= 50) {',
        '        printf("The kingdom is safe!\\n");',
        '    } else {',
        '        printf("The Glitch is winning!\\n");',
        '    }',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      canonicalCode: [
        '#include <stdio.h>',
        '',
        'int main() {',
        '    int castles = 3;',
        '    int total = 0;',
        '',
        '    printf("Counting castle points...\\n");',
        '',
        '    for (int i = 1; i <= castles; i++) {',
        '        total = total + i * 10;',
        '        printf("Castle %d: %d points\\n", i, total);',
        '    }',
        '',
        '    if (total >= 50) {',
        '        printf("The kingdom is safe!\\n");',
        '    } else {',
        '        printf("The Glitch is winning!\\n");',
        '    }',
        '',
        '    return 0;',
        '}'
      ].join('\n'),
      slots: [
        {
          id: 'header',
          kind: 'row',
          expected: '#include <stdio.h>',
          label: 'Top header slot',
          distractorFeedback: {
            '#include <studio.h>': {
              code: 'BAD_HEADER_NAME',
              message: 'Careful! That\'s studio.h — printf needs #include <stdio.h>.'
            },
            '#include <stdlib.h>': {
              code: 'BAD_HEADER_NAME',
              message: 'That\'s a real header, but printf lives in stdio.h.'
            },
            '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top slot needs the #include <stdio.h> header.' },
            '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top slot needs #include <stdio.h>.' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top slot needs #include <stdio.h>.' },
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The top slot needs #include <stdio.h>.' }
          }
        },
        {
          id: 'loopClose',
          kind: 'row',
          expected: '}',
          label: 'Closing brace for for loop',
          distractorFeedback: {
            '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'The for loop opened on line 9 — now it needs } to close!' },
            ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A semicolon cannot close a loop block; use }!' },
            ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a parenthesis! Close the loop block with }.' },
            '#include <stdio.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Headers belong at the very top of the program!' },
            '#include <studio.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That header belongs nowhere near the loop—drop } here!' },
            '#include <stdlib.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Headers belong at the top—this slot needs } to close the loop!' }
          }
        }
      ],
      tray: ['#include <stdio.h>', '#include <studio.h>', '}', '{', ';', ')'],
      nonBugTokens: [
        'int', '(', ')', '{',
        'int', 'castles', '=', '3', ';',
        'int', 'total', '=', '0',
        'printf', '(', '"Counting castle points...\\n"', ')', ';',
        'for', '(', 'int', 'i', '=', '1', ';', 'i', '<=', 'castles', ';', 'i', '++', '{',
        'total', '=', 'total', '+', 'i', '*', '10',
        'printf', '(', '"Castle %d: %d points\\n"', ',', 'i', ',', 'total', ')', ';',
        'if', '(', 'total', '>=', '50', ')', '{',
        'printf', '(', '"The kingdom is safe!\\n"', ')', ';',
        'else', '{',
        'printf', '(', '"The Glitch is winning!\\n"', ')', ';', '}',
        '0', ';', '}'
      ],
      anchors: [
        { text: '"Counting castle points...\\n"', depth: 1, parentKind: 'main' },
        { text: 'total', depth: 2, parentKind: 'for' },
        { text: '"Castle %d: %d points\\n"', depth: 2, parentKind: 'for' },
        { text: 'if', depth: 1, parentKind: 'main' },
        { text: '"The kingdom is safe!\\n"', depth: 2, parentKind: 'if' },
        { text: 'else', depth: 1, parentKind: 'main' },
        { text: '"The Glitch is winning!\\n"', depth: 2, parentKind: 'else' },
        { text: '0', depth: 1, parentKind: 'main' }
      ],
      bugs: [
        {
          id: 'hdr',
          phase: 1,
          label: 'Missing #include <stdio.h>',
          lineHint: 1,
          targetHint: 'Drag #include <stdio.h> into the top header slot.'
        },
        {
          id: 'main',
          phase: 1,
          label: 'Typo in main (man -> main)',
          lineHint: 3,
          targetHint: 'On line 3, fix int man() to int main().'
        },
        {
          id: 'forParen',
          phase: 2,
          label: 'Missing ) on for header',
          lineHint: 9,
          targetHint: 'On line 9, close the for parenthesis right after i++: for (int i = 1; i <= castles; i++) {'
        },
        {
          id: 'loopClose',
          phase: 2,
          label: 'Missing } closing the for loop',
          lineHint: 12,
          targetHint: 'Close the for loop after line 11 by dragging } into the loop slot (or typing } right above if).'
        },
        {
          id: 'ifClose',
          phase: 2,
          label: 'Missing } before else',
          lineHint: 16,
          targetHint: 'On line 16, close the if block before else: } else {'
        },
        {
          id: 'semiTotal',
          phase: 3,
          label: 'Missing semicolon after int total = 0',
          lineHint: 5,
          targetHint: 'Add ; at the end of line 5: int total = 0;'
        },
        {
          id: 'semiUpdate',
          phase: 3,
          label: 'Missing semicolon after total = total + i * 10',
          lineHint: 10,
          targetHint: 'Add ; at the end of line 10: total = total + i * 10;'
        },
        {
          id: 'retKw',
          phase: 3,
          label: 'Typo in return (retrun -> return)',
          lineHint: 20,
          targetHint: 'On line 20, fix retrun 0; to return 0;.'
        }
      ],
      hints: [
        'Tackle The Glitch phase by phase: check the header and main(), then loop & if-else brackets, then semicolons and return.',
        'Scan for missing closing brackets on lines 9, 12, and 16, plus missing semicolons on lines 5 and 10.',
        'Fixes: #include <stdio.h> in top slot, man->main, ; on lines 5 & 10, ) after i++, } in loop slot, } before else, retrun->return.'
      ],
      whyItWorks: 'You just repaired an entire C program from header to return! When every header, brace pair, parenthesis, semicolon, and keyword works together, the program flows cleanly from start to finish.',
      detectiveNote: 'Small syntax mistakes can break a whole program, and a careful detective finds them all!',
      expectedOutput: [
        'Counting castle points...',
        'Castle 1: 10 points',
        'Castle 2: 30 points',
        'Castle 3: 60 points',
        'The kingdom is safe!'
      ].join('\n')
    }
  ];

  function getLevelById(id) {
    var num = Number(id);
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === num) return LEVELS[i];
    }
    return null;
  }

  var api = {
    LEVELS: LEVELS,
    getLevelById: getLevelById
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SyntaxLevels = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
