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
      instructions: 'Drag the missing semicolon (;) from the tray into the glowing slot at the end of the printf line.',
      mode: 'DRAG',
      puzzle: {
        type: 'MISSING_SYNTAX',
        badge: 'Find the Missing Syntax',
        difficultyTier: 'Beginner',
        template: [
          '#include <stdio.h>',
          '',
          'int main() {',
          '    printf("Hello, Kingdom!\\n"){{slot:semiPrintf}}',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'semiPrintf',
            bugId: 'semiPrintf',
            kind: 'inline',
            line: 4,
            expected: ';',
            label: 'Missing semicolon after printf',
            distractorFeedback: {
              '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A curly brace } closes a whole block, not a single printf line! Try the semicolon ;.' },
              '{': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A curly brace { opens a new block! This line just needs ; to end.' },
              '#include': { code: 'WRONG_SYMBOL_IN_SLOT', message: '#include belongs at the very top of a C program, not after printf!' },
              'return': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'return sends a value back from main(). Here we need ; to finish printf.' }
            }
          }
        ],
        tray: [
          { text: ';', category: 'punct' },
          { text: '}', category: 'brace' },
          { text: '{', category: 'brace' },
          { text: '#include', category: 'header' },
          { text: 'return', category: 'keyword' }
        ]
      },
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
        'Look carefully at the end of the printf statement.',
        'In C, almost every statement ends with a semicolon (;).',
        'Try dragging the ; tile into the highlighted empty slot on line 4!'
      ],
      whyItWorks: 'Great job, detective! You added a semicolon (;). In C programming, a semicolon tells the checker and real compilers where a statement ends.',
      detectiveNote: 'Every C statement usually ends with a semicolon.',
      expectedOutput: 'Hello, Kingdom!'
    },

    {
      id: 2,
      title: 'The Broken Printer',
      kingdomDistrict: 'Printer Workshop',
      story: 'The Royal Printer is sputtering! Two mistakes slipped into its printing instructions.',
      instructions: 'Replace the wrong print command and drop the missing closing parenthesis ) into the glowing slot.',
      mode: 'DRAG',
      puzzle: {
        type: 'FIX_WRONG',
        badge: 'Fix the Wrong Code',
        difficultyTier: 'Beginner',
        template: [
          '#include <stdio.h>',
          '',
          'int main() {',
          '    {{slot:printfTypo}}("Printer online!\\n");',
          '    printf("Ink level: full!\\n"{{slot:printfParen}};',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'printfTypo',
            bugId: 'printfTypo',
            kind: 'culprit',
            line: 4,
            initialText: 'print',
            expected: 'printf',
            label: 'Wrong print function name',
            distractorFeedback: {
              'print': { code: 'KEYWORD_TYPO', message: 'That\'s the sneaky broken spelling! C needs printf with an f at the end.' },
              ')': { code: 'WRONG_SYMBOL_IN_SLOT', message: ') closes brackets! Line 4 needs the right print function name: printf.' },
              ';': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Semicolons go at the end of lines. Pick printf for line 4!' },
              ']': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Square brackets [] aren\'t a print function! Look for printf.' },
              '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: '} closes a block, while line 4 needs printf.' }
            }
          },
          {
            id: 'printfParen',
            bugId: 'printfParen',
            kind: 'inline',
            line: 5,
            expected: ')',
            label: 'Missing closing parenthesis',
            distractorFeedback: {
              'printf': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'printf is already at the start of line 5! What closes ( ?' },
              'print': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'print is misspelled and belongs nowhere here — we need ) to close (.' },
              ';': { code: 'MISSING_RPAREN', message: 'There is already a ; right next to it! First close the ( with ).' },
              ']': { code: 'MISSING_RPAREN', message: '] is a square bracket, not a curved parenthesis )!' },
              '}': { code: 'MISSING_RPAREN', message: '} is a curly brace! Match ( with ).' }
            }
          }
        ],
        tray: [
          { text: 'printf', category: 'func' },
          { text: ')', category: 'punct' },
          { text: 'print', category: 'culprit' },
          { text: ';', category: 'punct' },
          { text: ']', category: 'brace' },
          { text: '}', category: 'brace' }
        ]
      },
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
        'Check both printing lines — one word is missing a letter and one bracket is still open.',
        'Line 4 shows a highlighted wrong word (print), and line 5 opens ( without closing it.',
        'Drop printf onto line 4\'s culprit slot, and drop ) into line 5\'s glowing slot!'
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
      puzzle: {
        type: 'MISSING_SYNTAX',
        badge: 'Find the Missing Syntax',
        difficultyTier: 'Beginner',
        template: [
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
        slots: [
          {
            id: 'open',
            bugId: 'openBrace',
            kind: 'inline',
            line: 3,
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
            bugId: 'closeBrace',
            kind: 'inline',
            line: 11,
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
        tray: [
          { text: '{', category: 'brace' },
          { text: '}', category: 'brace' },
          { text: ')', category: 'punct' },
          { text: ';', category: 'punct' },
          { text: ']', category: 'brace' }
        ]
      },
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
      instructions: 'Swap out the sneaky misspelled header on line 1 with the correct #include <stdio.h> tile!',
      mode: 'DRAG',
      puzzle: {
        type: 'FIND_CULPRIT',
        badge: 'Find the Syntax Culprit',
        difficultyTier: 'Beginner',
        template: [
          '{{slot:header}}',
          '',
          'int main() {',
          '    printf("Library opened!\\n");',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'header',
            bugId: 'header',
            kind: 'culprit',
            line: 1,
            initialText: '#include <studio.h>',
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
              },
              '#include <math.h>': {
                code: 'BAD_HEADER_NAME',
                message: 'math.h is for maths formulas — printf lives inside #include <stdio.h>!'
              }
            }
          }
        ],
        tray: [
          { text: '#include <stdio.h>', category: 'header' },
          { text: '#include <studio.h>', category: 'culprit' },
          { text: 'include <stdio.h>', category: 'header' },
          { text: '#include <stdio>', category: 'header' },
          { text: '#include <math.h>', category: 'header' }
        ]
      },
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
      instructions: 'Arrange the shuffled C code blocks in the right order to build a working Engine Room program! Watch out for sneaky typo blocks.',
      mode: 'DRAG',
      puzzle: {
        type: 'ARRANGE_CODE',
        badge: 'Arrange the Code',
        difficultyTier: 'Beginner',
        template: [
          '{{slot:l1}}',
          '{{slot:l2}}',
          '{{slot:l3}}',
          '{{slot:l4}}',
          '{{slot:l5}}'
        ].join('\n'),
        slots: [
          {
            id: 'l1',
            bugId: 'mainTypo',
            kind: 'order',
            line: 1,
            expected: '#include <stdio.h>',
            label: 'Line 1: Header line',
            distractorFeedback: {
              'int main() {': { code: 'MISSING_HEADER', message: 'Every C program loads its #include toolbox BEFORE int main()!' },
              'int mian() {': { code: 'KEYWORD_TYPO', message: 'Watch the spelling — and the header #include <stdio.h> comes first!' },
              'retun 0;': { code: 'KEYWORD_TYPO', message: 'That\'s a misspelled return line. Start with #include <stdio.h>!' }
            }
          },
          {
            id: 'l2',
            bugId: 'mainTypo',
            kind: 'order',
            line: 2,
            expected: 'int main() {',
            label: 'Line 2: Starting function',
            distractorFeedback: {
              'int mian() {': { code: 'BAD_MAIN', message: 'Sneaky culprit! mian is misspelled — pick int main() { with the right spelling.' },
              '    printf("Starting the engine!\\n");': { code: 'BAD_MAIN', message: 'Commands go INSIDE int main() { ... }. Place int main() { first!' }
            }
          },
          {
            id: 'l3',
            bugId: 'semiPrintf',
            kind: 'order',
            line: 3,
            expected: '    printf("Starting the engine!\\n");',
            label: 'Line 3: Print command',
            distractorFeedback: {
              '    return 0;': { code: 'MISPLACED_BRACE', message: 'Print the message BEFORE returning 0 from main()!' },
              'retun 0;': { code: 'KEYWORD_TYPO', message: 'That\'s a sneaky typo AND out of order — drag the printf line here!' }
            }
          },
          {
            id: 'l4',
            bugId: 'returnTypo',
            kind: 'order',
            line: 4,
            expected: '    return 0;',
            label: 'Line 4: Return statement',
            distractorFeedback: {
              'retun 0;': { code: 'KEYWORD_TYPO', message: 'Almost! Watch the missing r — pick return 0; spelled right!' },
              '}': { code: 'MISPLACED_BRACE', message: 'Put return 0; BEFORE the final closing brace }!' }
            }
          },
          {
            id: 'l5',
            bugId: 'mainTypo',
            kind: 'order',
            line: 5,
            expected: '}',
            label: 'Line 5: Closing brace',
            distractorFeedback: {
              'retun 0;': { code: 'KEYWORD_TYPO', message: 'The last line closes main() with a curly brace }!' },
              'int mian() {': { code: 'BAD_MAIN', message: 'Line 5 needs } to close the program!' }
            }
          }
        ],
        tray: [
          { text: '    return 0;', category: 'keyword' },
          { text: '}', category: 'brace' },
          { text: 'int mian() {', category: 'culprit' },
          { text: '    printf("Starting the engine!\\n");', category: 'func' },
          { text: '#include <stdio.h>', category: 'header' },
          { text: 'retun 0;', category: 'culprit' },
          { text: 'int main() {', category: 'keyword' }
        ]
      },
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
        'Build the program from top to bottom: toolbox header, then main(), then printf, then return, then closing }.',
        'Watch out for the two sneaky typo tiles: int mian() { and retun 0;!',
        'Order: #include <stdio.h> → int main() { → printf("Starting the engine!\\n"); → return 0; → }.'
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
      instructions: 'Complete the program by dragging the right ending punctuation into all 3 glowing slots!',
      mode: 'DRAG',
      puzzle: {
        type: 'COMPLETE_CODE',
        badge: 'Complete the Code',
        difficultyTier: 'Intermediate',
        template: [
          '#include <stdio.h>',
          '',
          'int main() {',
          '    int age = 12 {{slot:s1}}',
          '    int score = 40 {{slot:s2}}',
          '    printf("%d\\n", age + score) {{slot:s3}}',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 's1',
            bugId: 'semiAge',
            kind: 'inline',
            line: 4,
            expected: ';',
            label: 'End of int age = 12',
            distractorFeedback: {
              ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a colon! Variable declarations in C end with a semicolon ;.' },
              ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A comma separates items in a list, while a statement needs a semicolon ;!' },
              '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: '} closes a whole block! Put ; at the end of int age = 12.' }
            }
          },
          {
            id: 's2',
            bugId: 'semiScore',
            kind: 'inline',
            line: 5,
            expected: ';',
            label: 'End of int score = 40',
            distractorFeedback: {
              ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'A colon won\'t end a C variable line—pick a semicolon ;!' },
              ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Not a comma! int score = 40 needs a semicolon ; at the end.' },
              '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: '} closes main()! We just need ; here.' }
            }
          },
          {
            id: 's3',
            bugId: 'semiPrintf',
            kind: 'inline',
            line: 6,
            expected: ';',
            label: 'End of printf line',
            distractorFeedback: {
              ':': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That\'s a colon, a different symbol! printf ends with a semicolon ;.' },
              ',': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'Notice there is already a comma inside printf; the end needs a semicolon ;.' },
              '}': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'printf ends with ;, not a curly brace }!' }
            }
          }
        ],
        tray: [
          { text: ';', category: 'punct' },
          { text: ':', category: 'punct' },
          { text: ';', category: 'punct' },
          { text: ',', category: 'punct' },
          { text: ';', category: 'punct' },
          { text: '}', category: 'brace' }
        ]
      },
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
      instructions: 'Drag the missing semicolon (;) into the loop\'s printf and drop } to close the for loop BEFORE return 0;!',
      mode: 'DRAG',
      puzzle: {
        type: 'MISSING_SYNTAX',
        badge: 'Find the Missing Syntax',
        difficultyTier: 'Intermediate',
        template: [
          '#include <stdio.h>',
          '',
          'int main() {',
          '    for (int i = 1; i <= 3; i++) {',
          '        printf("Count: %d\\n", i){{slot:semiPrintf}}',
          '    {{slot:loopClose}}',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'semiPrintf',
            bugId: 'semiPrintf',
            kind: 'inline',
            line: 5,
            expected: ';',
            label: 'End of printf inside loop',
            distractorFeedback: {
              '}': { code: 'MISSING_SEMI', message: 'First finish printf with a semicolon ; — the } goes on the next line!' },
              '{': { code: 'MISSING_SEMI', message: 'We don\'t want another block here; end printf with ;!' },
              ')': { code: 'MISSING_SEMI', message: 'printf already has its closing )! Add ; after it.' },
              ':': { code: 'MISSING_SEMI', message: 'That\'s a colon! C statements end with ;.' }
            }
          },
          {
            id: 'loopClose',
            bugId: 'loopClose',
            kind: 'row',
            line: 6,
            expected: '}',
            label: 'Close the for loop block',
            distractorFeedback: {
              '{': { code: 'UNBALANCED_LBRACE', message: 'That opens another block! Close the for loop with }.' },
              ';': { code: 'UNBALANCED_LBRACE', message: 'Semicolons end lines, while } closes the repeating for loop block.' },
              ')': { code: 'UNBALANCED_LBRACE', message: 'Use a curly brace }, not a parenthesis )!' },
              ':': { code: 'UNBALANCED_LBRACE', message: 'Use } to close the for loop before return 0;!' }
            }
          }
        ],
        tray: [
          { text: ';', category: 'punct' },
          { text: '}', category: 'brace' },
          { text: '{', category: 'brace' },
          { text: ')', category: 'punct' },
          { text: ':', category: 'punct' }
        ]
      },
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
        'Line 5 needs a ; to end printf, and line 6 needs } to close the loop before return 0;.',
        'Drop ; at the end of line 5, and drop } into line 6\'s wide slot!'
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
      instructions: 'Replace the broken else line on line 8 with the tile that properly closes the if block first!',
      mode: 'DRAG',
      puzzle: {
        type: 'FIX_WRONG',
        badge: 'Fix the Wrong Code',
        difficultyTier: 'Intermediate',
        template: [
          '#include <stdio.h>',
          '',
          'int main() {',
          '    int score = 75;',
          '',
          '    if (score >= 50) {',
          '        printf("You passed!\\n");',
          '    {{slot:ifClose}}',
          '        printf("Try again!\\n");',
          '    }',
          '',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'ifClose',
            bugId: 'ifClose',
            kind: 'culprit',
            line: 8,
            initialText: 'else {',
            expected: '} else {',
            label: 'Close if block before else',
            distractorFeedback: {
              'else {': { code: 'ELSE_WITHOUT_IF', message: 'The if block on line 6 is still open! Pick } else { so it closes first.' },
              '{ else {': { code: 'UNBALANCED_LBRACE', message: 'That opens an extra { instead of closing the if block! Choose } else {.' },
              'else; {': { code: 'ELSE_WITHOUT_IF', message: 'Never put a ; after else — and we need } before else!' },
              ')': { code: 'ELSE_WITHOUT_IF', message: 'That\'s a parenthesis! We need } else { to switch branches.' }
            }
          }
        ],
        tray: [
          { text: '} else {', category: 'keyword' },
          { text: 'else {', category: 'culprit' },
          { text: '{ else {', category: 'brace' },
          { text: 'else; {', category: 'punct' },
          { text: ')', category: 'punct' }
        ]
      },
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
        'Look at the glowing broken line 8 (else {): the if block opened on line 6 never closed!',
        'Replace line 8 with the } else { tile from the tray!'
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
      instructions: 'Repair all 4 Academy Tower bugs by dragging the right tiles into every empty and culprit slot!',
      mode: 'DRAG',
      puzzle: {
        type: 'COMPLETE_CODE',
        badge: 'Complete the Code',
        difficultyTier: 'Advanced',
        template: [
          '{{slot:header}}',
          '',
          'int main() {',
          '    {{slot:intTypo}} coins = 5;',
          '',
          '    printf("Coins: %d\\n", coins){{slot:semiPrintf}}',
          '',
          '    if (coins > 3) {',
          '        printf("Rich!\\n");',
          '    {{slot:closeIf}}',
          '',
          '    return 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'header',
            bugId: 'header',
            kind: 'row',
            line: 1,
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
            id: 'intTypo',
            bugId: 'intTypo',
            kind: 'culprit',
            line: 4,
            initialText: 'inte',
            expected: 'int',
            label: 'Fix inte keyword typo',
            distractorFeedback: {
              '{': { code: 'KEYWORD_TYPO', message: 'We need the C type keyword for whole numbers: int!' },
              '}': { code: 'KEYWORD_TYPO', message: 'That closes a block! Replace inte with int.' },
              ';': { code: 'KEYWORD_TYPO', message: 'Semicolons go at the end of a line — pick int here!' },
              '#include <stdlib.h>': { code: 'KEYWORD_TYPO', message: 'Headers belong on line 1. Line 4 needs the keyword int!' }
            }
          },
          {
            id: 'semiPrintf',
            bugId: 'semiPrintf',
            kind: 'inline',
            line: 6,
            expected: ';',
            label: 'End of printf line',
            distractorFeedback: {
              '}': { code: 'MISSING_SEMI', message: 'printf ends with a semicolon ;, not a brace }!' },
              '{': { code: 'MISSING_SEMI', message: 'Pick ; to finish the printf statement.' },
              ')': { code: 'MISSING_SEMI', message: 'There is already a ) right before this slot! Drop ; here.' },
              'int': { code: 'MISSING_SEMI', message: 'int declares variables — printf ends with ;!' }
            }
          },
          {
            id: 'closeIf',
            bugId: 'ifClose',
            kind: 'row',
            line: 10,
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
        tray: [
          { text: '#include <stdio.h>', category: 'header' },
          { text: '#include <stdlib.h>', category: 'header' },
          { text: 'int', category: 'keyword' },
          { text: ';', category: 'punct' },
          { text: '}', category: 'brace' },
          { text: '{', category: 'brace' },
          { text: ')', category: 'punct' }
        ]
      },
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
        'Work from top to bottom: header first, then inte keyword, then printf semicolon, then closing brace }.',
        'Check line 1 (header slot), line 4 (inte culprit), line 6 (missing ;), and line 10 (closing if).',
        'Place #include <stdio.h> on line 1, int on line 4, ; on line 6, and } on line 10!'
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
      instructions: 'Repair all 8 Final Boss bugs across 3 phases by dragging the right puzzle pieces into every glowing and culprit slot!',
      mode: 'DRAG',
      puzzle: {
        type: 'COMPLETE_CODE',
        badge: 'Final Boss: Complete the Code',
        difficultyTier: 'Advanced',
        template: [
          '{{slot:header}}',
          '',
          'int {{slot:main}}() {',
          '    int castles = 3;',
          '    int total = 0{{slot:semiTotal}}',
          '',
          '    printf("Counting castle points...\\n");',
          '',
          '    for (int i = 1; i <= castles; i++{{slot:forParen}} {',
          '        total = total + i * 10{{slot:semiUpdate}}',
          '        printf("Castle %d: %d points\\n", i, total);',
          '    {{slot:loopClose}}',
          '',
          '    if (total >= 50) {',
          '        printf("The kingdom is safe!\\n");',
          '    {{slot:ifClose}}',
          '        printf("The Glitch is winning!\\n");',
          '    }',
          '',
          '    {{slot:retKw}} 0;',
          '}'
        ].join('\n'),
        slots: [
          {
            id: 'header',
            bugId: 'hdr',
            kind: 'row',
            line: 1,
            expected: '#include <stdio.h>',
            label: 'Top header slot',
            distractorFeedback: {
              '#include <studio.h>': {
                code: 'BAD_HEADER_NAME',
                message: 'Careful! That\'s studio.h — printf needs #include <stdio.h>.'
              }
            }
          },
          {
            id: 'main',
            bugId: 'main',
            kind: 'culprit',
            line: 3,
            initialText: 'man',
            expected: 'main',
            label: 'Fix main function name',
            distractorFeedback: {
              'return': { code: 'BAD_MAIN', message: 'Every C program starts at main(), not return()!' }
            }
          },
          {
            id: 'semiTotal',
            bugId: 'semiTotal',
            kind: 'inline',
            line: 5,
            expected: ';',
            label: 'Semicolon after int total = 0',
            distractorFeedback: {
              ':': { code: 'MISSING_SEMI', message: 'That\'s a colon : — finish int total = 0 with a semicolon ;!' }
            }
          },
          {
            id: 'forParen',
            bugId: 'forParen',
            kind: 'inline',
            line: 9,
            expected: ')',
            label: 'Closing parenthesis on for loop',
            distractorFeedback: {
              '(': { code: 'MISSING_RPAREN', message: 'That points the wrong way! Close the for ( with ).' },
              '}': { code: 'MISSING_RPAREN', message: 'Close the for header parenthesis with ) first!' }
            }
          },
          {
            id: 'semiUpdate',
            bugId: 'semiUpdate',
            kind: 'inline',
            line: 10,
            expected: ';',
            label: 'Semicolon after total calculation',
            distractorFeedback: {
              ':': { code: 'MISSING_SEMI', message: 'Finish total = total + i * 10 with a semicolon ;!' }
            }
          },
          {
            id: 'loopClose',
            bugId: 'loopClose',
            kind: 'row',
            line: 12,
            expected: '}',
            label: 'Close the for loop block',
            distractorFeedback: {
              '{': { code: 'UNBALANCED_LBRACE', message: 'The for loop opened on line 9 — now it needs } to close!' },
              ';': { code: 'UNBALANCED_LBRACE', message: 'A semicolon cannot close a loop block; use }!' }
            }
          },
          {
            id: 'ifClose',
            bugId: 'ifClose',
            kind: 'culprit',
            line: 16,
            initialText: 'else {',
            expected: '} else {',
            label: 'Close if block before else',
            distractorFeedback: {
              '}': { code: 'ELSE_WITHOUT_IF', message: 'We need BOTH } and else { here — grab the } else { tile!' }
            }
          },
          {
            id: 'retKw',
            bugId: 'retKw',
            kind: 'culprit',
            line: 20,
            initialText: 'retrun',
            expected: 'return',
            label: 'Fix return keyword typo',
            distractorFeedback: {
              'main': { code: 'KEYWORD_TYPO', message: 'Line 20 ends main() by returning 0 — pick return!' }
            }
          }
        ],
        tray: [
          { text: '#include <stdio.h>', category: 'header' },
          { text: '#include <studio.h>', category: 'culprit' },
          { text: 'main', category: 'func' },
          { text: ';', category: 'punct' },
          { text: ')', category: 'punct' },
          { text: ';', category: 'punct' },
          { text: '}', category: 'brace' },
          { text: '} else {', category: 'keyword' },
          { text: 'return', category: 'keyword' },
          { text: '{', category: 'brace' },
          { text: ':', category: 'punct' },
          { text: '(', category: 'punct' }
        ]
      },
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
            '#include <studio.h>': { code: 'WRONG_SYMBOL_IN_SLOT', message: 'That header belongs nowhere near the loop—drop } here!' }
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
        'Tackle The Glitch phase by phase: P1 (header & main), P2 (for ), loop }, } else {), P3 (both ; & return).',
        'Look for glowing ? slots AND coral-dashed broken culprit chips on lines 3, 16, and 20.',
        'Drag #include <stdio.h>, main, ), }, } else {, both ; tiles, and return into their matching slots!'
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
