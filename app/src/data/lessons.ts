// Quiz content per lesson (keyed like the lesson titles in course.ts). Texts that differ by language are { en, pl }.
export type Text = { en: string; pl: string };
export type Question = {
  q: Text;
  /** Optional code shown under the question. */
  code?: string;
  /** Code-like options are plain strings (same in every language). */
  options: (string | Text)[];
  answer: number;
  /** The raccoon's line after a right answer / a wrong one. */
  ok: Text;
  no: Text;
};

export const lessonQuestions: Record<string, Question[]> = {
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
    }
  ]
};
