# OOM // 1337 — Cold Aisle FPS

> **03:14:15 UTC — Friday Deployment Incident.**
> Someone ran `git push --force origin prod`. Grab your ESD wrist strap, crack a Club-Mate, flash weapon firmware mods, and sprint down the Cold Aisle in first-person 2.5D raycasted action to defend five-nines (`99.999%`) SLA uptime.

Live at **[https://oom1337.kaderade.com](https://oom1337.kaderade.com)** — a retro first-person sibling to **[DCSC // UPTIME 1337](https://uptime1337.kaderade.com)**.

## Features
- **Classic 1993-Style 2.5D Raycasting Engine**: Textured Cold Aisle 42U server racks with blinking LEDs, perforated raised-floor tiles, overhead fluorescent lights, OS2/OM4 fiber-optic walls, recessed sliding airlock doors, dynamic muzzle-flash lighting, head-bob, and optional CRT scanlines (`C`).
- **4 Switchable & Upgradeable Weapon Mods (`MK-I` → `MK-III`)**:
  - `[1]` **ICMP PING**: Rapid precision cyan pulse blaster (upgrades to twin/tri-bolt streams, unlimited ammo).
  - `[2]` **SYN-FLOOD**: Double-barrel packet shotgun spread that shreds crowds and `503` racks.
  - `[3]` **TRACEROUTE RAIL**: Piercing high-velocity amber railgun beam that slices through entire hallways.
  - `[4]` **DDoS BOUNCER**: Ricochet UDP-53 mortar that bounces off server walls and detonates with AoE splash damage.
- **Interactive `ERR 503` Server Racks**: Press `E` up close (or shoot them) to hot-swap drives into glowing `200 OK` racks, restore SLA uptime, and pop guaranteed weapon mods & pickups.
- **5 Escalating Datacenter Bosses + Bonus `RAM ALTMAN` Ambush**:
  - **SEC-01**: `IT'S ALWAYS DNS` (Monolithic Port `:53` Recursive Resolver)
  - **SEC-02**: `LVV // LOW VOLTAGE VENDOR` (Unbadged hi-vis contractor with bouncing OS2/OM4 fiber spools)
  - **SEC-03**: `KERNEL PANIC 0xDEADBEEF` (Overclocked H100 Thermal Mech)
  - **SEC-04**: `BGP HIJACKER // AS666` (Teleporting Core Switch)
  - **SEC-05**: `THE CLOUD BILL ($999K/MO)` (Unbounded `NAT-GW` Egress Overlord)
  - **BONUS AMBUSH BOSS**: `RAM ALTMAN` (Triggered after hoarding 3× `128GB ECC DDR5` sticks)
- **IPMI Hardware Status Bar**: Reactive pixel-art SRE mugshot, `kill -9` invulnerable phase-dash (`Shift`), Glitch in the Matrix bullet-time + digital rain, corner & full (`Tab`) tactical automap, procedural Web Audio industrial-synth soundtrack & SFX (`M`), and **Konami Code** / **`OOMGOD`** cheats.
- **Cross-Device Global Leaderboard**: Powered by Cloudflare Workers + D1 (`GET/POST /api/leaderboard`) with automatic `localStorage` fallback when played offline.

## Controls
| Action | Keys / Input |
|---|---|
| Move / Strafe | `W` `A` `S` `D` |
| Turn / Aim | Mouse (Pointer Lock or click-drag) or `←` / `→` |
| Fire Weapon Mod | `Left Click` / `Space` / `F` / `J` |
| Switch Weapon Mod | `1`–`4`, `Q`, Mouse Wheel, or click HUD slot |
| Hot-Swap `503` Rack / Doors / Exit | `E` |
| `kill -9` Phase Dash | `Shift` / `K` |
| Full Automap / Pause / CRT / Mute | `Tab` / `P` / `C` / `M` |
| `UID=0` God Mode | Konami Code (`↑ ↑ ↓ ↓ ← → ← → B A`) or type `OOMGOD` |

## Run Locally
Zero dependencies or build steps required:

```bash
python3 -m http.server 8080 --directory public
# Open http://localhost:8080
```

## Deploy to Cloudflare Workers
```bash
npx wrangler deploy
```
