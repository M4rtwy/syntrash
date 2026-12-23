// Exercise content per lesson (keyed like the lesson titles in course.ts). Texts that differ by language are { en, pl }.
// Five kinds: choice (A-D), gap (fill the slot), bug (tap the broken line), blocks (order the pieces), code (write it, tests check it).
export type Text = { en: string; pl: string };

type Common = {
  q: Text;
  /** The raccoon's line after a right answer / a wrong one. */
  ok: Text;
  no: Text;
};

export type Choice = Common & {
  type?: "choice";
  /** Optional code shown under the question. */
  code?: string;
  /** Code-like options are plain strings (same in every language). */
  options: (string | Text)[];
  answer: number;
};
export type Gap = Common & {
  type: "gap";
  hint: Text;
  /** Code with ___ where the chosen word goes (every ___ gets the same word). */
  code: string;
  options: string[];
  answer: number;
};
export type Bug = Common & {
  type: "bug";
  hint: Text;
  lines: string[];
  /** Index of the broken line. */
  bug: number;
  /** The line after the fix. */
  fix: string;
};
export type Blocks = Common & {
  type: "blocks";
  hint: Text;
  /** The pieces in the right order. */
  pieces: string[];
  /** Pieces that belong nowhere. */
  extra: string[];
  /** What the raccoon says while you build. */
  say?: Text;
};
/** One check the editor runs on the rendered page. */
export type Check = {
  label: Text;
  /** CSS selector (not used by PHP checks). */
  sel?: string;
  count?: number;
  /** Case-insensitive text the element must contain. */
  text?: string;
  /** An attribute that must be present. */
  attr?: string;
  /** HTML only: these tags must be written with their closing tags. */
  closed?: string[];
  /** [property, computed value], e.g. ["color", "rgb(0, 255, 0)"]. */
  style?: [string, string];
  /** PHP only: the printed output, trimmed, must equal this. */
  out?: string;
  /** PHP only: the printed output must match this regular expression. */
  outRe?: string;
  /** PHP only: the code itself must match this regular expression. */
  src?: string;
};
export type CodeTask = Common & {
  type: "code";
  task: Text;
  /** html: the code is the page body. css: a stylesheet applied to `page`. php: a script, run in the browser. */
  lang: "html" | "css" | "php";
  starter: string;
  page?: string;
  file?: string;
  tests: Check[];
  hint: Text;
  solution: string;
};
export type Exercise = Choice | Gap | Bug | Blocks | CodeTask;

export const lessonQuestions: Record<string, Exercise[]> = {
  "lesson.html.firstTag": [
    {
      "q": {
        "en": "Which tag makes the biggest heading?",
        "pl": "Który tag robi największy nagłówek?"
      },
      "options": [
        "<head>",
        "<h1>",
        "<header>",
        "<title>"
      ],
      "answer": 1,
      "ok": {
        "en": "Biggest heading, smallest ego.",
        "pl": "Największy nagłówek, najmniejsze ego."
      },
      "no": {
        "en": "Think big. Literally.",
        "pl": "Myśl dużo. Dosłownie."
      },
      "code": "<!-- pick the right one -->\n<h1>Hello, trash!</h1>\n<p>Nobody asked.</p>"
    },
    {
      "type": "blocks",
      "q": {
        "en": "Build the line of code",
        "pl": "Ułóż linię kodu"
      },
      "hint": {
        "en": "Tap the pieces in the right order.",
        "pl": "Dotykaj kawałków we właściwej kolejności."
      },
      "pieces": [
        "<h1>",
        "Hello",
        "</h1>"
      ],
      "extra": [
        "</p>",
        "<p>",
        "<h2>",
        "World"
      ],
      "ok": {
        "en": "Built. You are basically an architect.",
        "pl": "Zbudowane. Jesteś praktycznie architektem."
      },
      "no": {
        "en": "Open the tag, add the text, close the tag.",
        "pl": "Otwórz tag, dodaj tekst, zamknij tag."
      },
      "say": {
        "en": "Make it shout. Okay, not shout.",
        "pl": "Niech krzyczy. No, nie krzyczy."
      }
    },
    {
      "q": {
        "en": "How do you close a paragraph?",
        "pl": "Jak zamknąć akapit?"
      },
      "options": [
        "<\\p>",
        "<end>",
        "</p>",
        "/p"
      ],
      "answer": 2,
      "ok": {
        "en": "A tag that closes. Rare in my life.",
        "pl": "Tag, który się zamyka. W moim życiu rzadkość."
      },
      "no": {
        "en": "The closing tag is </p>: the slash goes before the name.",
        "pl": "Zamykający tag to </p>: ukośnik stoi przed nazwą."
      },
      "code": "<p>Nobody asked."
    },
    {
      "q": {
        "en": "What does HTML stand for?",
        "pl": "Co oznacza skrót HTML?"
      },
      "options": [
        {
          "en": "HyperText Markup Language",
          "pl": "HyperText Markup Language"
        },
        {
          "en": "High Tech Making Lines",
          "pl": "High Tech Making Lines"
        },
        {
          "en": "Hyper Trash Mega Links",
          "pl": "Hyper Trash Mega Links"
        },
        {
          "en": "Home Tool Markup Language",
          "pl": "Home Tool Markup Language"
        }
      ],
      "answer": 0,
      "ok": {
        "en": "Look at you, reading the manual.",
        "pl": "Patrz, czyta instrukcję."
      },
      "no": {
        "en": "It is HyperText Markup Language. Mega links sound better though.",
        "pl": "To HyperText Markup Language. Choć mega linki brzmią lepiej."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Make a heading",
        "pl": "Zrób nagłówek"
      },
      "task": {
        "en": "Write an h1 heading that says Hello.",
        "pl": "Napisz nagłówek h1 z napisem Hello."
      },
      "lang": "html",
      "starter": "<!-- write your heading below -->\n",
      "tests": [
        {
          "label": {
            "en": "There is an h1 element",
            "pl": "Jest element h1"
          },
          "sel": "h1"
        },
        {
          "label": {
            "en": "It says Hello",
            "pl": "Pisze w nim Hello"
          },
          "sel": "h1",
          "text": "Hello"
        },
        {
          "label": {
            "en": "The h1 is closed",
            "pl": "Tag h1 jest zamknięty"
          },
          "closed": [
            "h1"
          ]
        }
      ],
      "hint": {
        "en": "Try: <h1>Hello</h1>",
        "pl": "Spróbuj: <h1>Hello</h1>"
      },
      "solution": "<h1>Hello</h1>",
      "ok": {
        "en": "Your first heading. I am almost proud.",
        "pl": "Twój pierwszy nagłówek. Prawie jestem dumny."
      },
      "no": {
        "en": "Open <h1>, write Hello, close </h1>.",
        "pl": "Otwórz <h1>, wpisz Hello, zamknij </h1>."
      },
      "file": "index.html"
    }
  ],
  "lesson.html.headings": [
    {
      "q": {
        "en": "Which is the smallest heading?",
        "pl": "Który nagłówek jest najmniejszy?"
      },
      "options": [
        "<h6>",
        "<h1>",
        "<h3>",
        "<h0>"
      ],
      "answer": 0,
      "ok": {
        "en": "Tiny. Like my patience.",
        "pl": "Malutki. Jak moja cierpliwość."
      },
      "no": {
        "en": "The bigger the number, the smaller the heading.",
        "pl": "Im większa liczba, tym mniejszy nagłówek."
      }
    },
    {
      "type": "gap",
      "q": {
        "en": "Fill in the gap",
        "pl": "Uzupełnij lukę"
      },
      "hint": {
        "en": "Pick the tag that makes the biggest heading.",
        "pl": "Wybierz tag, który robi największy nagłówek."
      },
      "code": "<!-- the biggest heading -->\n<___>Main title</___>",
      "options": [
        "h6",
        "h1",
        "p",
        "a"
      ],
      "answer": 1,
      "ok": {
        "en": "The gap is filled. So is my ego.",
        "pl": "Luka wypełniona. Moje ego też."
      },
      "no": {
        "en": "The biggest heading is h1.",
        "pl": "Największy nagłówek to h1."
      }
    },
    {
      "q": {
        "en": "How many heading levels does HTML have?",
        "pl": "Ile poziomów nagłówków ma HTML?"
      },
      "options": [
        "3",
        "4",
        "6",
        "10"
      ],
      "answer": 2,
      "ok": {
        "en": "Six. Count them, I dare you.",
        "pl": "Sześć. Policz, no śmiało."
      },
      "no": {
        "en": "From h1 to h6. That is six.",
        "pl": "Od h1 do h6. Czyli sześć."
      }
    },
    {
      "type": "bug",
      "q": {
        "en": "Tap the line with the bug",
        "pl": "Dotknij linii z błędem"
      },
      "hint": {
        "en": "Every tag needs its own closing twin.",
        "pl": "Każdy tag potrzebuje swojego zamykającego bliźniaka."
      },
      "lines": [
        "<h1>Welcome</h1>",
        "<h2>Nobody asked</h3>",
        "<h3>Still here</h3>"
      ],
      "bug": 1,
      "fix": "<h2>Nobody asked</h2>",
      "ok": {
        "en": "Found it. You would make a fine exterminator.",
        "pl": "Znalazłeś. Byłbyś niezłym deratyzatorem."
      },
      "no": {
        "en": "h2 must close with </h2>.",
        "pl": "h2 trzeba zamknąć przez </h2>."
      }
    },
    {
      "q": {
        "en": "Which heading should a page usually have just one of?",
        "pl": "Którego nagłówka strona zwykle ma tylko jeden?"
      },
      "options": [
        "<p>",
        "<h2>",
        "<a>",
        "<h1>"
      ],
      "answer": 3,
      "ok": {
        "en": "One main title. Not a group chat.",
        "pl": "Jeden główny tytuł. To nie czat grupowy."
      },
      "no": {
        "en": "The page title is the h1. One is enough.",
        "pl": "Tytuł strony to h1. Jeden wystarczy."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Two headings",
        "pl": "Dwa nagłówki"
      },
      "task": {
        "en": "Write an h1 and under it an h2.",
        "pl": "Napisz h1, a pod nim h2."
      },
      "lang": "html",
      "starter": "<!-- an h1 and an h2 -->\n",
      "tests": [
        {
          "label": {
            "en": "There is an h1",
            "pl": "Jest h1"
          },
          "sel": "h1"
        },
        {
          "label": {
            "en": "There is an h2",
            "pl": "Jest h2"
          },
          "sel": "h2"
        },
        {
          "label": {
            "en": "Both headings are closed",
            "pl": "Oba nagłówki są zamknięte"
          },
          "closed": [
            "h1",
            "h2"
          ]
        }
      ],
      "hint": {
        "en": "Try: <h1>Trash</h1> and <h2>More trash</h2>",
        "pl": "Spróbuj: <h1>Trash</h1> i <h2>More trash</h2>"
      },
      "solution": "<h1>Trash</h1>\n<h2>More trash</h2>",
      "ok": {
        "en": "Two headings. Very organised of you.",
        "pl": "Dwa nagłówki. Bardzo zorganizowanie."
      },
      "no": {
        "en": "You need both an h1 and an h2.",
        "pl": "Potrzebujesz i h1, i h2."
      },
      "file": "index.html"
    }
  ],
  "lesson.html.paragraphs": [
    {
      "q": {
        "en": "Which tag starts a new paragraph?",
        "pl": "Który tag zaczyna nowy akapit?"
      },
      "options": [
        "<br>",
        "<p>",
        "<para>",
        "<text>"
      ],
      "answer": 1,
      "ok": {
        "en": "P for paragraph. Even I got that one.",
        "pl": "P jak paragraf. Nawet ja to ogarniam."
      },
      "no": {
        "en": "It is just <p>. Short and sweet.",
        "pl": "To po prostu <p>. Krótko i na temat."
      }
    },
    {
      "type": "blocks",
      "q": {
        "en": "Build the line of code",
        "pl": "Ułóż linię kodu"
      },
      "hint": {
        "en": "Tap the pieces in the right order.",
        "pl": "Dotykaj kawałków we właściwej kolejności."
      },
      "pieces": [
        "<p>",
        "Nobody asked.",
        "</p>"
      ],
      "extra": [
        "<br>",
        "</br>",
        "<para>"
      ],
      "ok": {
        "en": "A paragraph, built by hand.",
        "pl": "Akapit zbudowany ręcznie."
      },
      "no": {
        "en": "A paragraph opens with <p> and closes with </p>.",
        "pl": "Akapit otwiera <p> i zamyka </p>."
      }
    },
    {
      "q": {
        "en": "Which tag breaks a line without a new paragraph?",
        "pl": "Który tag łamie linię bez nowego akapitu?"
      },
      "options": [
        "<br>",
        "<hr>",
        "<p>",
        "<lb>"
      ],
      "answer": 0,
      "ok": {
        "en": "Break. Like the one I need.",
        "pl": "Break. Taki, jakiego mi trzeba."
      },
      "no": {
        "en": "<br> breaks the line. <hr> draws a line.",
        "pl": "<br> łamie linię. <hr> rysuje linię."
      }
    },
    {
      "type": "bug",
      "q": {
        "en": "Tap the line with the bug",
        "pl": "Dotknij linii z błędem"
      },
      "hint": {
        "en": "Look closely at the end of each line.",
        "pl": "Przyjrzyj się końcowi każdej linii."
      },
      "lines": [
        "<p>Hello, trash!</p>",
        "<p>Nobody asked.<p>",
        "<p>Still nobody.</p>"
      ],
      "bug": 1,
      "fix": "<p>Nobody asked.</p>",
      "ok": {
        "en": "Caught it. The bug never stood a chance.",
        "pl": "Złapane. Błąd nie miał szans."
      },
      "no": {
        "en": "The second paragraph closes with <p> instead of </p>.",
        "pl": "Drugi akapit zamyka się przez <p> zamiast </p>."
      }
    },
    {
      "q": {
        "en": "Which tag makes text important, and bold?",
        "pl": "Który tag robi tekst ważnym i pogrubionym?"
      },
      "options": [
        "<big>",
        "<bold>",
        "<strong>",
        "<heavy>"
      ],
      "answer": 2,
      "ok": {
        "en": "Strong. Unlike my code.",
        "pl": "Strong. W przeciwieństwie do mojego kodu."
      },
      "no": {
        "en": "The right one is <strong>.",
        "pl": "Właściwy to <strong>."
      },
      "code": "<!-- fill the gap -->\nThis is <___>very</___> important."
    },
    {
      "type": "code",
      "q": {
        "en": "Two paragraphs",
        "pl": "Dwa akapity"
      },
      "task": {
        "en": "Write two paragraphs.",
        "pl": "Napisz dwa akapity."
      },
      "lang": "html",
      "starter": "<!-- two paragraphs below -->\n",
      "tests": [
        {
          "label": {
            "en": "There are two paragraphs",
            "pl": "Są dwa akapity"
          },
          "sel": "p",
          "count": 2
        }
      ],
      "hint": {
        "en": "Try: <p>One</p> and <p>Two</p>",
        "pl": "Spróbuj: <p>One</p> i <p>Two</p>"
      },
      "solution": "<p>One</p>\n<p>Two</p>",
      "ok": {
        "en": "Two paragraphs. Nobody asked, yet here we are.",
        "pl": "Dwa akapity. Nikt nie prosił, a jednak."
      },
      "no": {
        "en": "Use exactly two <p> elements.",
        "pl": "Użyj dokładnie dwóch elementów <p>."
      },
      "file": "index.html"
    }
  ],
  "lesson.html.lists": [
    {
      "q": {
        "en": "Which tag makes a bulleted list?",
        "pl": "Który tag robi listę z kropkami?"
      },
      "options": [
        "<ol>",
        "<ul>",
        "<list>",
        "<bullet>"
      ],
      "answer": 1,
      "ok": {
        "en": "Unordered, like my desk.",
        "pl": "Nieuporządkowana, jak moje biurko."
      },
      "no": {
        "en": "ul means unordered list.",
        "pl": "ul to lista nieuporządkowana."
      }
    },
    {
      "type": "gap",
      "q": {
        "en": "Fill in the gap",
        "pl": "Uzupełnij lukę"
      },
      "hint": {
        "en": "Pick the tag that numbers the items.",
        "pl": "Wybierz tag, który numeruje punkty."
      },
      "code": "<___>\n  <li>Learn HTML</li>\n  <li>Learn CSS</li>\n</___>",
      "options": [
        "ul",
        "ol",
        "li",
        "dl"
      ],
      "answer": 1,
      "ok": {
        "en": "Numbered. Finally some order.",
        "pl": "Ponumerowane. Wreszcie porządek."
      },
      "no": {
        "en": "ol makes a numbered list.",
        "pl": "ol robi listę numerowaną."
      }
    },
    {
      "q": {
        "en": "Which tag is one item of a list?",
        "pl": "Który tag to jeden punkt listy?"
      },
      "options": [
        "<item>",
        "<il>",
        "<li>",
        "<dd>"
      ],
      "answer": 2,
      "ok": {
        "en": "li. Not il. Nobody asked for il.",
        "pl": "li. Nie il. Nikt nie prosił o il."
      },
      "no": {
        "en": "List item: <li>.",
        "pl": "List item, czyli <li>."
      },
      "code": "<ul>\n  <___>Trash</___>\n  <___>More trash</___>\n</ul>"
    },
    {
      "type": "bug",
      "q": {
        "en": "Tap the line with the bug",
        "pl": "Dotknij linii z błędem"
      },
      "hint": {
        "en": "Every tag needs to be closed.",
        "pl": "Każdy tag trzeba zamknąć."
      },
      "lines": [
        "<ul>",
        "  <li>Learn HTML<li>",
        "  <li>Learn CSS</li>",
        "</ul>"
      ],
      "bug": 1,
      "fix": "  <li>Learn HTML</li>",
      "ok": {
        "en": "Bug squashed. The list is calmer now.",
        "pl": "Błąd zgnieciony. Lista jest spokojniejsza."
      },
      "no": {
        "en": "Line 2 opens a second <li> instead of closing the first.",
        "pl": "Linia 2 otwiera drugie <li> zamiast zamknąć pierwsze."
      }
    },
    {
      "q": {
        "en": "Which tag makes a numbered list?",
        "pl": "Który tag robi listę numerowaną?"
      },
      "options": [
        "<ol>",
        "<ul>",
        "<nl>",
        "<num>"
      ],
      "answer": 0,
      "ok": {
        "en": "Ordered. Finally, some order.",
        "pl": "Uporządkowana. Wreszcie jakiś porządek."
      },
      "no": {
        "en": "ol means ordered list.",
        "pl": "ol to lista uporządkowana."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Make a list",
        "pl": "Zrób listę"
      },
      "task": {
        "en": "Write a bulleted list with three items.",
        "pl": "Napisz listę z kropkami z trzema punktami."
      },
      "lang": "html",
      "starter": "<!-- a list with three items -->\n",
      "tests": [
        {
          "label": {
            "en": "There is a ul",
            "pl": "Jest ul"
          },
          "sel": "ul"
        },
        {
          "label": {
            "en": "It has three li",
            "pl": "Ma trzy li"
          },
          "sel": "ul li",
          "count": 3
        },
        {
          "label": {
            "en": "The ul is closed",
            "pl": "Tag ul jest zamknięty"
          },
          "closed": [
            "ul"
          ]
        }
      ],
      "hint": {
        "en": "Try: <ul> with three <li> inside.",
        "pl": "Spróbuj: <ul> z trzema <li> w środku."
      },
      "solution": "<ul>\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n</ul>",
      "ok": {
        "en": "A proper list. I would applaud but I have paws.",
        "pl": "Porządna lista. Klaskałbym, ale mam łapy."
      },
      "no": {
        "en": "Put exactly three <li> inside one <ul>.",
        "pl": "Wstaw dokładnie trzy <li> do jednego <ul>."
      },
      "file": "index.html"
    }
  ],
  "lesson.html.links": [
    {
      "q": {
        "en": "Which tag makes a link?",
        "pl": "Który tag robi link?"
      },
      "options": [
        "<link>",
        "<url>",
        "<href>",
        "<a>"
      ],
      "answer": 3,
      "ok": {
        "en": "a for anchor. Nautical, I guess.",
        "pl": "a jak anchor. Pewnie coś morskiego."
      },
      "no": {
        "en": "The link tag is <a>. <link> lives in the head.",
        "pl": "Tag linku to <a>. <link> mieszka w head."
      }
    },
    {
      "type": "blocks",
      "q": {
        "en": "Build the line of code",
        "pl": "Ułóż linię kodu"
      },
      "hint": {
        "en": "Tap the pieces in the right order.",
        "pl": "Dotykaj kawałków we właściwej kolejności."
      },
      "pieces": [
        "<a href=\"https://syntrash.pages.dev\">",
        "Visit",
        "</a>"
      ],
      "extra": [
        "</link>",
        "<link>"
      ],
      "ok": {
        "en": "A link. Click-worthy, even.",
        "pl": "Link. Wręcz godny kliknięcia."
      },
      "no": {
        "en": "Open <a href=...>, add the text, close </a>.",
        "pl": "Otwórz <a href=...>, dodaj tekst, zamknij </a>."
      }
    },
    {
      "q": {
        "en": "Where does the address of a link go?",
        "pl": "Gdzie wpisuje się adres linku?"
      },
      "options": [
        "src",
        "href",
        "link",
        "url"
      ],
      "answer": 1,
      "ok": {
        "en": "href. Hypertext REFerence. Fancy.",
        "pl": "href. Hypertext REFerence. Elegancko."
      },
      "no": {
        "en": "The address goes in the href attribute.",
        "pl": "Adres idzie w atrybut href."
      },
      "code": "<a ___=\"https://syntrash.pages.dev\">\n  Trash\n</a>"
    },
    {
      "q": {
        "en": "Which attribute opens a link in a new tab?",
        "pl": "Który atrybut otwiera link w nowej karcie?"
      },
      "options": [
        "target=\"_blank\"",
        "new=\"tab\"",
        "open=\"new\"",
        "tab=\"blank\""
      ],
      "answer": 0,
      "ok": {
        "en": "Blank target. Very on brand.",
        "pl": "Pusty cel. Bardzo w moim stylu."
      },
      "no": {
        "en": "Use target=\"_blank\".",
        "pl": "Użyj target=\"_blank\"."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Make a link",
        "pl": "Zrób link"
      },
      "task": {
        "en": "Write a link that says Syntrash.",
        "pl": "Napisz link z napisem Syntrash."
      },
      "lang": "html",
      "starter": "<!-- your link below -->\n",
      "tests": [
        {
          "label": {
            "en": "There is an a tag",
            "pl": "Jest tag a"
          },
          "sel": "a"
        },
        {
          "label": {
            "en": "It says Syntrash",
            "pl": "Pisze w nim Syntrash"
          },
          "sel": "a",
          "text": "Syntrash"
        },
        {
          "label": {
            "en": "It has an href",
            "pl": "Ma href"
          },
          "sel": "a",
          "attr": "href"
        },
        {
          "label": {
            "en": "The a tag is closed",
            "pl": "Tag a jest zamknięty"
          },
          "closed": [
            "a"
          ]
        }
      ],
      "hint": {
        "en": "Try: <a href=\"https://example.com\">Syntrash</a>",
        "pl": "Spróbuj: <a href=\"https://example.com\">Syntrash</a>"
      },
      "solution": "<a href=\"https://example.com\">Syntrash</a>",
      "ok": {
        "en": "A real link. You are on the internet now.",
        "pl": "Prawdziwy link. Jesteś już w internecie."
      },
      "no": {
        "en": "You need <a href=\"...\">Syntrash</a>.",
        "pl": "Potrzebujesz <a href=\"...\">Syntrash</a>."
      },
      "file": "index.html"
    }
  ],
  "lesson.css.colors": [
    {
      "q": {
        "en": "Which property changes the text colour?",
        "pl": "Która właściwość zmienia kolor tekstu?"
      },
      "options": [
        "font-color",
        "color",
        "text-color",
        "paint"
      ],
      "answer": 1,
      "ok": {
        "en": "color. Not very creative, very reliable.",
        "pl": "color. Mało kreatywne, bardzo niezawodne."
      },
      "no": {
        "en": "The property is just color.",
        "pl": "Ta właściwość to po prostu color."
      },
      "code": "h1 {\n  ___: lime;\n}"
    },
    {
      "type": "gap",
      "q": {
        "en": "Fill in the gap",
        "pl": "Uzupełnij lukę"
      },
      "hint": {
        "en": "Pick the value that makes the text lime.",
        "pl": "Wybierz wartość, która robi tekst limonkowy."
      },
      "code": "<!-- inline style -->\n<h1 style=\"color: ___;\">Hi</h1>",
      "options": [
        "red",
        "lime",
        "bold",
        "20px"
      ],
      "answer": 1,
      "ok": {
        "en": "Lime. The only correct colour.",
        "pl": "Limonkowy. Jedyny słuszny kolor."
      },
      "no": {
        "en": "lime is the colour. bold and 20px are not colours.",
        "pl": "lime to kolor. bold i 20px nie są kolorami."
      }
    },
    {
      "type": "bug",
      "q": {
        "en": "Tap the line with the bug",
        "pl": "Dotknij linii z błędem"
      },
      "hint": {
        "en": "A declaration ends with a semicolon.",
        "pl": "Deklaracja kończy się średnikiem."
      },
      "lines": [
        "h1 {",
        "  color: lime",
        "  font-size: 48px;",
        "}"
      ],
      "bug": 1,
      "fix": "  color: lime;",
      "ok": {
        "en": "Found the missing semicolon. Tiny, but it hurts.",
        "pl": "Znalazłeś brakujący średnik. Mały, a boli."
      },
      "no": {
        "en": "Line 2 has no semicolon at the end.",
        "pl": "W linii 2 brakuje średnika na końcu."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Make the title lime",
        "pl": "Zrób tytuł limonkowy"
      },
      "task": {
        "en": "Add a style that turns the h1 text lime.",
        "pl": "Dodaj styl, który robi tekst h1 limonkowym."
      },
      "lang": "css",
      "starter": "h1 {\n  font-size: 48px;\n}\n\np {\n  color: black;\n}\n",
      "tests": [
        {
          "label": {
            "en": "Select the h1 element",
            "pl": "Wybierz element h1"
          },
          "sel": "h1"
        },
        {
          "label": {
            "en": "Set its colour to lime",
            "pl": "Ustaw jego kolor na lime"
          },
          "sel": "h1",
          "style": [
            "color",
            "rgb(0, 255, 0)"
          ]
        }
      ],
      "hint": {
        "en": "Try: color: lime;",
        "pl": "Spróbuj: color: lime;"
      },
      "solution": "h1 {\n  font-size: 48px;\n  color: lime;\n}\n\np {\n  color: black;\n}\n",
      "ok": {
        "en": "Lime title. Obviously the right call.",
        "pl": "Limonkowy tytuł. Oczywiście słuszny wybór."
      },
      "no": {
        "en": "Add color: lime; inside the h1 block.",
        "pl": "Dodaj color: lime; w bloku h1."
      },
      "page": "<h1>Hello, trash!</h1>\n<p>Nobody asked.</p>",
      "file": "style.css"
    }
  ],
  "lesson.php.hello": [
    {
      "q": {
        "en": "Which tag starts PHP code?",
        "pl": "Który tag zaczyna kod PHP?"
      },
      "options": [
        "<php>",
        "<?php",
        "<%php",
        "{php}"
      ],
      "answer": 1,
      "ok": {
        "en": "PHP wakes up right there.",
        "pl": "Tu PHP się budzi."
      },
      "no": {
        "en": "PHP code starts with <?php.",
        "pl": "Kod PHP zaczyna się od <?php."
      }
    },
    {
      "type": "blocks",
      "q": {
        "en": "Build the line of code",
        "pl": "Ułóż linię kodu"
      },
      "hint": {
        "en": "Tap the pieces in the right order.",
        "pl": "Dotykaj kawałków we właściwej kolejności."
      },
      "pieces": [
        "echo",
        "\"Hello\"",
        ";"
      ],
      "extra": [
        "say",
        "{",
        "}"
      ],
      "say": {
        "en": "Print it. Do not say it.",
        "pl": "Wypisz to. Nie mów tego."
      },
      "ok": {
        "en": "It printed. The server is proud.",
        "pl": "Wypisało. Serwer jest dumny."
      },
      "no": {
        "en": "echo, then the text, then a semicolon.",
        "pl": "echo, potem tekst, potem średnik."
      }
    },
    {
      "type": "gap",
      "q": {
        "en": "Fill in the gap",
        "pl": "Uzupełnij lukę"
      },
      "hint": {
        "en": "Pick the word that prints text.",
        "pl": "Wybierz słowo, które wypisuje tekst."
      },
      "code": "<?php\n  ___ \"Hello, trash!\";\n?>",
      "options": [
        "echo",
        "write",
        "log",
        "show"
      ],
      "answer": 0,
      "ok": {
        "en": "echo. Say it with me.",
        "pl": "echo. Powtarzaj za mną."
      },
      "no": {
        "en": "PHP prints with echo.",
        "pl": "PHP wypisuje przez echo."
      }
    },
    {
      "q": {
        "en": "Which symbol starts a variable name?",
        "pl": "Który znak zaczyna nazwę zmiennej?"
      },
      "options": [
        "@",
        "#",
        "$",
        "&"
      ],
      "answer": 2,
      "ok": {
        "en": "The dollar sign. Rich in variables, poor in dignity.",
        "pl": "Dolar. Bogaty w zmienne, ubogi w godność."
      },
      "no": {
        "en": "Every PHP variable starts with $.",
        "pl": "Każda zmienna w PHP zaczyna się od $."
      }
    },
    {
      "type": "bug",
      "q": {
        "en": "Tap the line with the bug",
        "pl": "Dotknij linii z błędem"
      },
      "hint": {
        "en": "Every statement ends with a semicolon.",
        "pl": "Każda instrukcja kończy się średnikiem."
      },
      "lines": [
        "<?php",
        "  $name = \"Panda\"",
        "  echo $name;",
        "?>"
      ],
      "bug": 1,
      "fix": "  $name = \"Panda\";",
      "ok": {
        "en": "Found the missing semicolon. Tiny but fatal.",
        "pl": "Znalazłeś brakujący średnik. Mały, ale zabójczy."
      },
      "no": {
        "en": "Line 2 has no semicolon at the end.",
        "pl": "W linii 2 brakuje średnika na końcu."
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Say hello",
        "pl": "Przywitaj się"
      },
      "task": {
        "en": "Write a PHP script that prints Hello, trash!",
        "pl": "Napisz skrypt PHP, który wypisze Hello, trash!"
      },
      "lang": "php",
      "starter": "<?php\n// print Hello, trash! below\n",
      "tests": [
        {
          "label": {
            "en": "It uses echo",
            "pl": "Używa echo"
          },
          "src": "\\becho\\b|\\bprintf?\\b|<\\?="
        },
        {
          "label": {
            "en": "It prints Hello, trash!",
            "pl": "Wypisuje Hello, trash!"
          },
          "out": "Hello, trash!"
        }
      ],
      "hint": {
        "en": "Try: echo \"Hello, trash!\";",
        "pl": "Spróbuj: echo \"Hello, trash!\";"
      },
      "solution": "<?php\necho \"Hello, trash!\";\n",
      "file": "hello.php",
      "ok": {
        "en": "It ran on a real PHP. In your browser. Sorry, server.",
        "pl": "Odpaliło się na prawdziwym PHP. W twojej przeglądarce. Przepraszam, serwerze."
      },
      "no": {
        "en": "The output must be exactly Hello, trash!",
        "pl": "Wynik musi być dokładnie Hello, trash!"
      }
    },
    {
      "type": "code",
      "q": {
        "en": "Use a variable",
        "pl": "Użyj zmiennej"
      },
      "task": {
        "en": "Put a name in a variable called $name and print Hi, <name>!",
        "pl": "Wstaw imię do zmiennej $name i wypisz Hi, <imię>!"
      },
      "lang": "php",
      "starter": "<?php\n// make a variable called $name, then say hi to it\n",
      "tests": [
        {
          "label": {
            "en": "It has a $name variable",
            "pl": "Ma zmienną $name"
          },
          "src": "\\$name\\s*="
        },
        {
          "label": {
            "en": "It prints Hi, and the name",
            "pl": "Wypisuje Hi, i imię"
          },
          "outRe": "^Hi, [^$\\n]+!$"
        }
      ],
      "hint": {
        "en": "Try: $name = \"Panda\"; echo \"Hi, $name!\";",
        "pl": "Spróbuj: $name = \"Panda\"; echo \"Hi, $name!\";"
      },
      "solution": "<?php\n$name = \"Panda\";\necho \"Hi, $name!\";\n",
      "file": "hello.php",
      "ok": {
        "en": "A variable and a greeting. You are basically a backend developer.",
        "pl": "Zmienna i powitanie. Jesteś praktycznie backendowcem."
      },
      "no": {
        "en": "Make $name, then print Hi, then the name, then !",
        "pl": "Zrób $name, potem wypisz Hi, imię i !"
      }
    }
  ]
};
