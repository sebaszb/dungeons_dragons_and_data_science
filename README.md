# dungeons_dragons_and_data_science
A repo for a D&amp;D game with a data science twist

## Project File Structure

```text
/
├─ app/
│  ├─ page.tsx                # Single game screen (yes, really)
│  ├─ layout.tsx              # Boilerplate, try not to touch it
│  └─ api/
│     └─ command/
│        └─ route.ts          # One API endpoint to rule them all
│
├─ engine/
│  ├─ dice.ts                 # Dice rolls (server-only)
│  ├─ initiative.ts           # Initiative order
│  ├─ armorClass.ts           # AC calculation
│  ├─ hitCheck.ts             # Attack resolution
│  ├─ damage.ts               # HP changes
│  ├─ advanceTurn.ts          # Turn order progression
│  ├─ resolveAttack.ts        # Attack logic
│  └─ checkCombatEnd.ts       # "Is it over yet?"
│
├─ types/
│  ├─ command.ts              # Command definitions
│  ├─ game.ts                 # Characters, weapons, campaign
│  └─ combat.ts               # Combat state + conditions
│
├─ data/
│  ├─ dungeon.ts              # The one dungeon (hardcoded, accept it)
│  └─ monsters.ts             # The one monster (tragic, but sufficient)
│
├─ lib/
│  ├─ narrator.ts             # AI call wrapper (server-only)
│  └─ gameState.ts            # In-memory game state (dev-only)
│
├─ public/
│  └─ favicon.ico             # Because browsers judge you
│
├─ package.json
├─ tsconfig.json
└─ next.config.js

