import type { Exercise } from "./lessons";

/** The start-of-course quiz: five questions, from easy to harder. How many are right decides the level. */
export const placement: Record<string, Exercise[]> = {
  "html": [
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
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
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
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      },
      "code": "<a ___=\"https://example.com\">Trash</a>"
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
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which element holds the main navigation links?",
        "pl": "Który element zawiera główne linki nawigacji?"
      },
      "options": [
        "<menu>",
        "<nav>",
        "<links>",
        "<header>"
      ],
      "answer": 1,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "What does the alt attribute of an image do?",
        "pl": "Do czego służy atrybut alt obrazka?"
      },
      "options": [
        {
          "en": "Sets the image size",
          "pl": "Ustawia rozmiar obrazka"
        },
        {
          "en": "Describes the image when it cannot be seen",
          "pl": "Opisuje obrazek, gdy go nie widać"
        },
        {
          "en": "Makes the image clickable",
          "pl": "Robi obrazek klikalnym"
        },
        {
          "en": "Adds a border",
          "pl": "Dodaje ramkę"
        }
      ],
      "answer": 1,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    }
  ],
  "css": [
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
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which selector picks elements with the class box?",
        "pl": "Który selektor wybiera elementy z klasą box?"
      },
      "options": [
        ".box",
        "#box",
        "box",
        "*box"
      ],
      "answer": 0,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "What does margin control?",
        "pl": "Czym zarządza margin?"
      },
      "options": [
        {
          "en": "The space outside an element",
          "pl": "Miejscem na zewnątrz elementu"
        },
        {
          "en": "The space inside an element",
          "pl": "Miejscem wewnątrz elementu"
        },
        {
          "en": "The border colour",
          "pl": "Kolorem ramki"
        },
        {
          "en": "The font size",
          "pl": "Rozmiarem czcionki"
        }
      ],
      "answer": 0,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which line turns a box into a flex container?",
        "pl": "Która linia zamienia pudełko w kontener flex?"
      },
      "options": [
        "layout: flex",
        "flex: on",
        "display: flex",
        "position: flex"
      ],
      "answer": 2,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which unit is relative to the element's font size?",
        "pl": "Która jednostka zależy od rozmiaru czcionki elementu?"
      },
      "options": [
        "px",
        "em",
        "vh",
        "cm"
      ],
      "answer": 1,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    }
  ],
  "php": [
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
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which word prints text?",
        "pl": "Które słowo wypisuje tekst?"
      },
      "options": [
        "write",
        "show",
        "echo",
        "print_it"
      ],
      "answer": 2,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "Which operator joins two strings?",
        "pl": "Który operator łączy dwa teksty?"
      },
      "options": [
        "+",
        "&",
        ".",
        "-"
      ],
      "answer": 2,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      },
      "code": "$a = \"Hello, \";\n$b = \"trash\";\necho $a ___ $b;"
    },
    {
      "q": {
        "en": "Which keyword starts a condition?",
        "pl": "Które słowo zaczyna warunek?"
      },
      "options": [
        "when",
        "check",
        "maybe",
        "if"
      ],
      "answer": 3,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    },
    {
      "q": {
        "en": "What does $_GET hold?",
        "pl": "Co przechowuje $_GET?"
      },
      "options": [
        {
          "en": "Values sent in the URL",
          "pl": "Wartości przesłane w adresie URL"
        },
        {
          "en": "Values from a form sent in secret",
          "pl": "Wartości z formularza wysłane po cichu"
        },
        {
          "en": "Cookies only",
          "pl": "Tylko ciasteczka"
        },
        {
          "en": "The current time",
          "pl": "Aktualny czas"
        }
      ],
      "answer": 0,
      "ok": {
        "en": "Right.",
        "pl": "Dobrze."
      },
      "no": {
        "en": "Not this one.",
        "pl": "Nie tym razem."
      }
    }
  ]
};
