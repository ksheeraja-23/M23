# M23

A browser based, low poly survival game built with Three.js and Vite. Everything runs locally in the browser; no game assets or backend are required.

## Run it

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Choose a character and settings, then select **Enter the coast**. The M23 loading screen runs before the game starts.

## Controls

- **WASD** move, **Shift** sprint, **Space** jump
- **Mouse** look, **F** or the **Takedown** button attack
- **E** pick up nearby items, **1–4** switch weapons, **R** reload
- **Esc** pause; use the pause panel to return to the menu

Clear each level's hostile quota to win that level. Enemies replenish during the level until the quota is met. Level one requires five takedowns; later levels raise the quota. Use the animated **Play Level** transition to advance, and clear level five to win the run. Each hostile takedown shows a numbered weapon callout.

## Project layout

- `src/map.js` procedural city, beach, marina and collision
- `src/player.js` player movement and low poly character model
- `src/weapons.js` weapon definitions, pickups and combat
- `src/npcs.js` civilian and hostile state machines, waves and scoring
- `src/ui.js` character catalogue, menus, HUD and minimap
- `src/main.js` Three.js scene, input, atmosphere and game loop

Create a production build with `npm run build`.
