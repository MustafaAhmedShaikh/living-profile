# profile.json

Put `*stars*` around words to colour them. Text must be plain: no HTML, Markdown or emoji. See `assets/demo/profile.json` for a full example.

| Field | Needed | What it is |
|---|---|---|
| `username` | Yes | GitHub username. Picture links are built from it |
| `name` | Yes | The name in the opening. It wraps onto up to three lines, or four on phones. Letters with accents and Cyrillic work |
| `greeting` | | Small line above the name. Default `Hi, I'm`. Use `""` for none |
| `headline` | Yes | One line under the scene, under 70 characters. What they do for people |
| `introTitle` | | Heading above the projects, under 40 characters. Default `Go on, *try* one.` |
| `subline` | | Smaller line under the headline, under 90 characters |
| `about` | Yes | Two or three short sentences under that heading, under 280 characters |
| `theme` | | `ember`, `ocean`, `forest`, `violet`, `sunset`, `mono`, or your own colours |
| `look` | | The style of the page. See below |
| `scene` | | What is behind the character. See below |
| `badges` | | Up to 6 medals under the scene. See below |
| `projects` | | Up to 6, best first |
| `skills` | | Up to 6 short names. They fill the orbit when there are under 5 projects |
| `service` | | What they do for clients, drawn as a tangle that becomes clear steps. Leave it out if they don't offer one |
| `lab` | | Experiments. Leave it out if they have none |
| `linksTitle` | | Heading above the main button. Default `Come and say *hello.*` |
| `links` | | Buttons at the bottom. The first is the big one, so make it what they most want visitors to do |

**Own colours:** `{ "accent": "#FF5A4F", "second": "#F2B04E", "bg": "#17161B", "deep": "#0F0E12" }`. The background must be dark. It is used for the scene and the `sign` opening; the page itself always uses GitHub's own dark and white. On white, bright colours are darkened just enough to read.

## Look

`{ "opening": "squares", "cell": "square", "line": "cable", "badge": "hex" }`

| Field | Choices |
|---|---|
| `opening` | `squares`: the name lights up on a contribution graph and the scene builds from cells. `sign`: a dark room with the name as a neon sign |
| `cell` | `square`, `dot` or `dash`. What the name and scene are built from |
| `line` | `cable`, `circuit` (sharp corners) or `thread` (thin). What joins the page |
| `badge` | `hex`, `circle`, `shield` or `square` |
| `fonts` | `{ "bold": "mine.ttf", "regular": "mine-regular.ttf" }`. TrueType files in the work folder. Check that the licence allows it |

## Scene

Use one of these:

- `{ "room": "studio" }`, `"space"` or `"city"`: the built-in rooms.
- `{ "image": "room.webp" }`: a picture of an empty room. See character.md.
- `{ "drawing": "room.svg", "drawingPhone": "room-phone.svg" }`: a scene you drew yourself. See style.md. Without a phone version, the wide one is cropped.

## Badges

Each has `icon`, `title` (under 16 characters), and optionally `text` (under 22) and `link`. Only facts someone could check.

Icons: `home`, `code`, `tools`, `clock`, `lab`, `chat`, `star`, `book`, `heart`, `globe`, `music`, `camera`, `pen`, `trophy`, `bolt`, `pin`.

**Each project:** `name` (a short, friendly name; over 18 characters is shortened in the main scene), `kind`, `text` (under 150 characters), and optionally `status` (such as `Beta`, only if true), `tags` (up to 4 short ones), `link`, `button` and `art` (your own animation, see style.md).

**Service:** `title`, `text`, `steps` (two or three, a few words each), and optionally `words` (up to 4 things that float in the tangle), `link` and `button`.

**Lab:** `title`, `text`, and optionally `link` and `button`.

**Each link:** `label` and `url`, starting with `https://` or `mailto:`. A `mailto:` link makes that email address public, so check first.

## Kinds

| `kind` | Animation | Good for |
|---|---|---|
| `terminal` | Commands being typed | Command-line tools, scripts |
| `web` | A web page building itself | Websites, web apps |
| `mobile` | A phone with a notification | Phone apps |
| `data` | A growing chart | Dashboards, analysis, spreadsheets |
| `ai` | Signals in a network | AI models, agents, chatbots |
| `game` | A small platform game | Games |
| `library` | Blocks stacking | Packages, frameworks, anything else |
| `security` | A scanned shield | Security, privacy, backups |
| `automation` | Gears and a conveyor belt | Bots, workflows, DevOps |
| `creative` | A curve being drawn | Design, art, music, video |
