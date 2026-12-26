# Living Profile

**Give this to your AI agent. Your GitHub profile builds itself out of contribution squares, starring your own character, in any style you point to.**

<a href="#use-it"><picture><source media="(max-width: 600px) and (prefers-color-scheme: light) and (prefers-reduced-motion: reduce)" srcset="docs/hero-light-phone-still.svg"><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="docs/hero-dark-phone-still.svg"><source media="(prefers-color-scheme: light) and (prefers-reduced-motion: reduce)" srcset="docs/hero-light-still.svg"><source media="(prefers-reduced-motion: reduce)" srcset="docs/hero-dark-still.svg"><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/hero-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/hero-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/hero-light.svg"><img src="docs/hero-dark.svg" width="100%" align="top" alt="The name Pip Sparks lights up on a contribution graph. Below it, a scene of squares turns into a small robot in an orange hoodie at a desk, with four projects circling around"></picture></a>

That's Pip, the demo robot. On your page it's you: your character, your projects, your words, your style.

## Use it

Paste this to any AI agent that can run commands and create files:

> Make my GitHub profile using https://github.com/MustafaAhmedShaikh/living-profile. Read AGENTS.md and follow it. I like the look of this: [a link, picture or video]

The agent then:

1. Reads your public GitHub profile and asks only for what's missing.
2. Asks if you have a character. **If you don't, it asks for your photo and makes one.**
3. Looks at the style you gave it and builds that feeling with your own things. No reference? It suggests one.
4. Shows you the finished, moving page on your computer.
5. Publishes it only after you say yes. Any profile page you already have is backed up first.

### Claude Code

```
claude plugin marketplace add MustafaAhmedShaikh/living-profile
claude plugin install living-profile@living-profile
```

Then say "animate my GitHub profile".

### Other agents

If your agent supports skills, copy the `skills/living-profile` folder into its skills folder. If it doesn't, the message above is enough.

## Any style

Point your agent at a video, a website, a poster or a game. It works out what you like about it, then changes the material, colours, scene and motion to match. Both of these started from the same robot:

<a href="skills/living-profile/assets/examples/postcard"><picture><source media="(prefers-color-scheme: light)" srcset="docs/postcard-light.svg"><img src="docs/postcard-dark.svg" width="100%" align="top" alt="A sunset postcard version: the name in glowing dots, and the robot in front of a big sun by the sea"></picture></a>

<a href="skills/living-profile/assets/examples/blueprint"><picture><source media="(prefers-color-scheme: light)" srcset="docs/blueprint-light.svg"><img src="docs/blueprint-dark.svg" width="100%" align="top" alt="A blueprint version: the name in blue dashes, and the robot in front of a technical drawing with turning gears"></picture></a>

It borrows the feeling, never the artwork. See [how a reference is used](skills/living-profile/references/style.md).

## One page, not a stack of cards

A line runs from your first tool to the button that matters most.

<a href="#what-you-get"><picture><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/intro-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/intro-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/intro-light.svg"><img src="docs/intro-dark.svg" width="100%" align="top" alt="The robot points up under the heading: Go on, try one"></picture><picture><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/project-1-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/project-1-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/project-1-light.svg"><img src="docs/project-1-dark.svg" width="100%" align="top" alt="A command line project with an animated terminal"></picture><picture><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/project-2-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/project-2-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/project-2-light.svg"><img src="docs/project-2-dark.svg" width="100%" align="top" alt="A game project with a small character jumping over blocks"></picture><picture><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/lab-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/lab-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/lab-light.svg"><img src="docs/lab-dark.svg" width="100%" align="top" alt="The robot thinks beside three bubbling flasks"></picture><picture><source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="docs/finish-light-phone.svg"><source media="(max-width: 600px)" srcset="docs/finish-dark-phone.svg"><source media="(prefers-color-scheme: light)" srcset="docs/finish-light.svg"><img src="docs/finish-dark.svg" width="100%" align="top" alt="The line plugs into a large button"></picture></a>

## What you get

- Your name in squares, dots or dashes, with accents and Cyrillic letters
- A scene that turns from squares into full colour: a studio, a space station, a city at night, or one drawn for you
- Your projects in orbit, and a strip for up to six of them
- Badges for true things about you
- Optional parts for a service you offer and for experiments
- Ten project animations: command line, web, mobile, data, AI, games, libraries, security, automation and creative work
- Six colour themes, or your own colours
- Dark mode, light mode, a separate phone layout, and a calm version for people who turn motion off
- A plain text version of the page for screen readers and search

## What you need

- **Node.js 20.9 or newer.** Your agent can help you install it.
- **To make a new character:** an image tool that accepts a photo. If your agent doesn't have one, it gives you a prompt to use in any image tool. Some of these tools charge per picture, and your agent should tell you the price first.
- **To publish:** a GitHub account.

## Your photo and your privacy

- Your photo goes only to the image tool you agree to. It is never put on GitHub.
- Your finished character does become public, because it's on your profile page.
- The agent uses GitHub's no-reply address, so your email stays private.

## Good to know

- GitHub doesn't allow animation in the side column, so your photo, bio and Follow button stay as they are.
- The lettering covers Latin, Cyrillic and Vietnamese. Arabic, Hebrew, Hindi, Chinese, Japanese, Korean and emoji aren't supported in the pictures yet.

## Please don't copy someone else's character

This project began with [my own profile](https://github.com/MustafaAhmedShaikh). The code is yours to use, but the character there is me, so it isn't in this repository or covered by the licence. Make yours look like you. That's the fun part.

## Licence

The code and Pip are [MIT](LICENSE). The Montserrat fonts use the SIL Open Font License. [NOTICE.md](NOTICE.md) has the details. Your character always belongs to you.
