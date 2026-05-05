# Sprite exports (optional PNG strips)

PNG files here are picked up at build time via `import.meta.glob` and used as horizontal sprite strips (equal frame width per row).

## File names

| File | Use |
|------|-----|
| `player_walk.png` | Player walk/idle strip |
| `enemy_walk.png` | Shared strip for **all** enemy variants (if no numbered files) |
| `enemy_walk_0.png` … `enemy_walk_4.png` | One strip per variant (random per spawn). Count must match `ENEMY_SPRITE_VARIANT_COUNT` in `src/constants.ts`. |
| `boss_walk.png` | Boss strip |

You can place numbered enemy strips in `exports/enemies/` as well (same basenames), e.g. `exports/enemies/enemy_walk_2.png`.

Strip layout: `width = frameCount × frameWidth`, one row, height = `frameHeight`. Frame count and FPS come from `src/constants.ts` (`*_CHARACTER_STRIP_*`).

If no PNGs are present, the game uses built-in procedural strips (player + several enemy colour variants).
