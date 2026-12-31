// Starter spread catalog. Edit or add entries here to extend Tarot Studio.
// The prompts and layout geometry are original editorial examples, informed by
// common spread structures and research on the following public guides:
// https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/3-card-tarot-spreads-simple-tarot-spreads-organized-by-layout
// https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/examining-relationships-with-tarot-3-love-tarot-spreads-to-understand-you-your-partner
// https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/making-tough-choices-a-5-card-tarot-spread-for-decision-making
// https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/three-career-tarot-spreads-for-finding-your-path-and-calling
// https://guncletarot.com/catalogue/creative-projects-spreads/
// New Year seasonal inspiration: https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/a-new-years-tarot-spread-lessons-from-the-past-and-looking-ahead
// https://www.everclear.com/blog/year-end-tarot-spread/
// https://biddytarot.com/blog/new-year-tarot-spread/
// Keep ids stable when editing names or positions. Layouts: grid, triangle3,
// cross5, bridge5, fork5, paired10, celtic.

export const spreadCategories = [
  {
    "id": "relationships",
    "name": "Relationships & love"
  },
  {
    "id": "general",
    "name": "General readings"
  },
  {
    "id": "self",
    "name": "Self-discovery & growth"
  },
  {
    "id": "career",
    "name": "Career & money"
  },
  {
    "id": "decisions",
    "name": "Decisions & clarity"
  },
  {
    "id": "creative",
    "name": "Creativity & projects"
  },
  {
    "id": "new-year",
    "name": "New Year’s spreads"
  },
  {
    "id": "custom",
    "name": "My spreads"
  }
];

export const presets = [
  {
    "id": "nye-last-page",
    "category": "new-year",
    "name": "The last page",
    "description": "A short farewell to the old year and a gentle beginning to the next.",
    "positions": [
      "A moment worth remembering",
      "Something I can set down tonight",
      "A small kindness to begin the new year"
    ],
    "layout": "grid"
  },
  {
    "id": "nye-across-midnight",
    "category": "new-year",
    "name": "Across midnight",
    "description": "Honor your growth, make peace with what is unfinished, and choose what comes with you.",
    "positions": [
      "A part of myself that grew this year",
      "An expectation I no longer need to meet",
      "Something unfinished I can make peace with",
      "What deserves more space in my life",
      "One promise I can realistically keep"
    ],
    "layout": "bridge5"
  },
  {
    "id": "nye-year-of-intention",
    "category": "new-year",
    "name": "A year of intention",
    "description": "Explore the year ahead across the parts of life that matter most, without treating the cards as a fixed forecast.",
    "positions": [
      "The experience that shaped me most",
      "A measure of success I want to rethink",
      "A resource I already have",
      "A value to guide the coming year",
      "A relationship to nurture",
      "A priority for my work or finances",
      "A creative curiosity to follow",
      "How I can care for myself more consistently",
      "A difficulty I can prepare to meet",
      "My first practical step"
    ],
    "layout": "paired10"
  },
  {
    "id": "connection",
    "category": "relationships",
    "name": "Relationship reflection",
    "description": "Look at your part in a connection and what deserves a conversation.",
    "positions": [
      "My perspective",
      "What I may be missing",
      "A conversation to have"
    ],
    "layout": "grid"
  },
  {
    "id": "new-connection",
    "category": "relationships",
    "name": "New connection",
    "description": "Explore how a new connection fits into your life.",
    "positions": [
      "What draws me in",
      "What I need to feel comfortable",
      "What to pay attention to"
    ],
    "layout": "grid"
  },
  {
    "id": "after-breakup",
    "category": "relationships",
    "name": "After a breakup",
    "description": "Make room for feelings, lessons, and moving forward.",
    "positions": [
      "What I am carrying",
      "What I can take from the experience",
      "What would support me now"
    ],
    "layout": "grid"
  },
  {
    "id": "where-we-stand",
    "category": "relationships",
    "name": "Where we stand",
    "description": "A closer look at your needs, patterns, and the health of the connection.",
    "positions": [
      "What I bring to the connection",
      "What I notice in our interactions",
      "The pattern between us",
      "What needs care",
      "A conversation that could help"
    ],
    "layout": "bridge5"
  },
  {
    "id": "trust",
    "category": "relationships",
    "name": "Rebuilding trust",
    "description": "Reflect on trust, boundaries, and what repair would require.",
    "positions": [
      "How trust feels right now",
      "What has shaped that feeling",
      "A boundary to honor",
      "Evidence of repair to look for",
      "A next step within my control"
    ],
    "layout": "cross5"
  },
  {
    "id": "open-to-love",
    "category": "relationships",
    "name": "Single & open to love",
    "description": "Explore what you want before making room for a new relationship.",
    "positions": [
      "What I desire in a relationship",
      "What I value about being on my own",
      "A pattern I want to leave behind",
      "What I want to nurture in myself",
      "An intention for future connections"
    ],
    "layout": "bridge5"
  },
  {
    "id": "relationship-deep-dive",
    "category": "relationships",
    "name": "Relationship deep dive",
    "description": "An extended reflection on the relationship as it is, not a prediction of someone else's thoughts.",
    "positions": [
      "What I am feeling",
      "What I need",
      "What I give",
      "What I hesitate to express",
      "What I can observe about the connection",
      "Where we seem to connect",
      "Where tension shows up",
      "A pattern worth questioning",
      "A boundary or request to consider",
      "What I can do next"
    ],
    "layout": "paired10"
  },
  {
    "id": "relationship-crossroads",
    "category": "relationships",
    "name": "Relationship crossroads",
    "description": "Explore uncertainty, competing needs, and what a healthy way forward could look like.",
    "positions": [
      "What brought me here",
      "My central concern",
      "What is still meaningful",
      "What feels difficult",
      "What I hope will change",
      "What I can realistically influence",
      "What staying would ask of me",
      "What taking space would ask of me",
      "What support or information would help",
      "An intention for my next decision"
    ],
    "layout": "paired10"
  },
  {
    "id": "timeline",
    "category": "general",
    "name": "Past · Present · Future",
    "description": "A simple way to put the current moment in context.",
    "positions": [
      "Past influences",
      "Present circumstances",
      "Possible direction"
    ],
    "layout": "grid"
  },
  {
    "id": "situation-focus",
    "category": "general",
    "name": "The situation in focus",
    "description": "Examine the moving parts of a situation and where to place your attention.",
    "positions": [
      "The matter at hand",
      "An influence to recognize",
      "A tension to explore",
      "A helpful perspective",
      "Something I can do next"
    ],
    "layout": "cross5"
  },
  {
    "id": "seven-day",
    "category": "general",
    "name": "Seven-day reflection",
    "description": "One theme to carry into each of the next seven days.",
    "positions": [
      "Day 1 · An intention",
      "Day 2 · What to notice",
      "Day 3 · What to practice",
      "Day 4 · What to make time for",
      "Day 5 · What to appreciate",
      "Day 6 · What to revisit",
      "Day 7 · What to reflect on"
    ],
    "layout": "grid"
  },
  {
    "id": "cross",
    "category": "general",
    "name": "Celtic Cross",
    "description": "The classic ten-card spread for a broad, layered reading.",
    "positions": [
      "Present",
      "Challenge",
      "Foundation",
      "Recent past",
      "Conscious focus",
      "Possible near future",
      "My approach",
      "Environment",
      "Hopes and fears",
      "Possible outcome"
    ],
    "layout": "celtic"
  },
  {
    "id": "release",
    "category": "self",
    "name": "Release & welcome",
    "description": "Make space for a change in your own life.",
    "positions": [
      "What to release",
      "What to welcome",
      "My next step"
    ],
    "layout": "grid"
  },
  {
    "id": "inner-check-in",
    "category": "self",
    "name": "Inner check-in",
    "description": "Pause to consider your thoughts, feelings, and what you need today.",
    "positions": [
      "What is on my mind",
      "What my feelings are asking me to notice",
      "How I can care for myself"
    ],
    "layout": "triangle3"
  },
  {
    "id": "look-within",
    "category": "self",
    "name": "A closer look within",
    "description": "Explore your inner habits, strengths, and values.",
    "positions": [
      "Who I am becoming",
      "A strength I underestimate",
      "An assumption to question",
      "A quality I want to cultivate",
      "A small practice to begin"
    ],
    "layout": "cross5"
  },
  {
    "id": "growth-map",
    "category": "self",
    "name": "Personal growth map",
    "description": "A broad reflection on identity, habits, relationships, and personal direction.",
    "positions": [
      "Where I am right now",
      "What feels unresolved",
      "A value that matters",
      "A strength I can lean on",
      "A habit that no longer serves me",
      "A fear to meet with compassion",
      "A relationship or community that supports me",
      "A lesson I want to remember",
      "What I want to make more space for",
      "A realistic step toward growth"
    ],
    "layout": "grid"
  },
  {
    "id": "career-direction",
    "category": "career",
    "name": "Career direction",
    "description": "Consider what energizes you and what you want from work.",
    "positions": [
      "What feels meaningful about my work",
      "A skill or interest to explore",
      "A small career step to consider"
    ],
    "layout": "grid"
  },
  {
    "id": "money-mindset",
    "category": "career",
    "name": "Money mindset",
    "description": "Reflect on your beliefs and feelings around resources, without treating the cards as financial advice.",
    "positions": [
      "A belief I have about money",
      "A habit worth examining",
      "A practical question to explore"
    ],
    "layout": "grid"
  },
  {
    "id": "work-focus",
    "category": "career",
    "name": "Work in focus",
    "description": "Reflect on your role, motivation, and everyday work environment.",
    "positions": [
      "My current relationship with work",
      "A resource or strength I have",
      "A challenge to understand",
      "What I want from my next chapter",
      "A useful action to explore"
    ],
    "layout": "cross5"
  },
  {
    "id": "resources-priorities",
    "category": "career",
    "name": "Resources & priorities",
    "description": "Explore your approach to time, money, and energy.",
    "positions": [
      "What I value most",
      "Where my attention goes",
      "A pressure I am responding to",
      "What I could simplify",
      "One practical priority"
    ],
    "layout": "cross5"
  },
  {
    "id": "career-purpose",
    "category": "career",
    "name": "Career & purpose",
    "description": "An extended reflection on the direction of your working life.",
    "positions": [
      "What work means to me now",
      "A skill I enjoy using",
      "A value I want my work to reflect",
      "What is draining my energy",
      "An opportunity worth exploring",
      "A barrier to understand",
      "What support I could seek",
      "An expectation I may need to reconsider",
      "What kind of work life I want",
      "A practical next step"
    ],
    "layout": "grid"
  },
  {
    "id": "decision-check-in",
    "category": "decisions",
    "name": "Decision check-in",
    "description": "Clarify what is at stake before making a choice.",
    "positions": [
      "The question underneath the decision",
      "What matters most to me",
      "What to learn before choosing"
    ],
    "layout": "triangle3"
  },
  {
    "id": "decision",
    "category": "decisions",
    "name": "A choice to make",
    "description": "Consider two possibilities and what a helpful next step might be.",
    "positions": [
      "What matters",
      "Option A",
      "Option B",
      "A helpful next step"
    ],
    "layout": "grid"
  },
  {
    "id": "two-paths",
    "category": "decisions",
    "name": "Two paths",
    "description": "Compare the possibilities and tradeoffs of two different routes.",
    "positions": [
      "The value or need at the heart of this choice",
      "Path A · A potential benefit",
      "Path A · A tradeoff to consider",
      "Path B · A potential benefit",
      "Path B · A tradeoff to consider"
    ],
    "layout": "fork5"
  },
  {
    "id": "thoughtful-decision",
    "category": "decisions",
    "name": "A thoughtful decision",
    "description": "Look beyond the immediate problem to your values, assumptions, and available choices.",
    "positions": [
      "The decision in front of me",
      "Why it matters",
      "What I know",
      "What I still need to learn",
      "A fear influencing my thinking",
      "A hope influencing my thinking",
      "One possibility to explore",
      "Another possibility to explore",
      "A value I want to honor",
      "A next step before deciding"
    ],
    "layout": "grid"
  },
  {
    "id": "creative",
    "category": "creative",
    "name": "Creative unblock",
    "description": "Find a place to begin when inspiration feels stuck.",
    "positions": [
      "The spark",
      "The block",
      "What nourishes it"
    ],
    "layout": "grid"
  },
  {
    "id": "idea-action",
    "category": "creative",
    "name": "From idea to action",
    "description": "Turn a creative impulse into a project you can actually begin.",
    "positions": [
      "The heart of the idea",
      "Something I already have to work with",
      "A constraint to accept",
      "A direction that excites me",
      "A small experiment I could try"
    ],
    "layout": "cross5"
  },
  {
    "id": "project-map",
    "category": "creative",
    "name": "Creative project map",
    "description": "Give an evolving project room for ideas, resources, obstacles, and next steps.",
    "positions": [
      "The project's core intention",
      "What excites me about it",
      "Who or what I want it to serve",
      "A strength I bring",
      "A resource to gather",
      "A concern to address",
      "An idea I can test",
      "What I am willing to change",
      "What finishing could look like",
      "The next manageable action"
    ],
    "layout": "grid"
  }
];
