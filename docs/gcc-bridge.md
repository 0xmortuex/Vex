# Vizor to Vex bridge (contract, version 1)

Vizor (called Game Control Center, GCC, before its v2.4.37) tells Vex what it is
doing by writing ONE small JSON file. Vex only reads it. Vex never writes to
Vizor's folder and never starts Vizor from this feature. Vizor needs no change to
Vex; it only has to write this file.

Vex side: `src/main/gcc-bridge.js` (parser and validator), `src/renderer/js/gcc-bridge.js`
(follows it). It is off until the person turns on Settings, "Vizor link". The
`gcc` names in Vex (these files, the feature id `gcc-bridge`, the settings
`vex.gccBridge.*`) are from before the rename and stay, so saved settings keep
working.

## Where

`%APPDATA%\vizor\vex-bridge.json`

Vex reads exactly this path. The window cannot name another one. Vex does not
read `%APPDATA%\game-control-center\vex-bridge.json` (the folder from before the
rename): Vizor keeps that folder but no longer updates it, so a file there is
stale.

## How to write it

Write a temporary file beside it, then rename it over the real one (atomic), at
most once a second, and whenever something below changes. Maximum size 64 KB.

## Shape

```json
{
  "version": 1,
  "updatedAt": "2026-10-16T18:03:11Z",
  "game": { "name": "Marvel Rivals", "exe": "Marvel-Win64-Shipping.exe", "running": true },
  "profile": "Competitive",
  "streamer": false,
  "capture": false,
  "clipsDir": "C:\\Users\\me\\Videos\\Vizor",
  "recentClips": [
    { "file": "clip1.mp4", "game": "Marvel Rivals", "session": "ranked night", "at": "2026-10-16T18:20:00Z" }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `version` | Must be `1`. Any other value is shown to the person as an error, not guessed at. |
| `updatedAt` | ISO time of this write. A file older than 2 minutes means "Vizor is not running": `game.running`, `streamer` and `capture` are then treated as false, so a crash can never leave Game mode on. |
| `game` | The game Vizor is handling, or `null`. `running` true starts Game mode (subject to the person's own Game mode answer: on, ask or off). `exe` is the program name. |
| `profile` | Vizor's active profile name, shown in Settings and offered to Focus profiles as the game. Optional. |
| `streamer` | Vizor says the screen is being shared. Vex turns Streamer mode on, and puts it back to what it was when this becomes false. Optional. |
| `capture` | Vizor is recording. Shown only. Optional. |
| `clipsDir` | Absolute path of the folder Vizor saves clips in. It appears in the clips inbox as "Vizor", read-only. Optional. |
| `recentClips` | Up to 50 entries, newest last, describing clips in `clipsDir`. `file` is a name, not a path. The game and session are shown under the clip. Optional. |

A missing file is normal (Vizor not installed or not running). A file that is
present but invalid is reported to the person with the reason and is not "fixed".

## Status (2026-12)

Vex reads this file, but Vizor does not write it yet. Until Vizor ships its half the
"Vizor link" setting stays on "no file found", which is the normal state described
above, not an error. The first Vizor release that writes `vex-bridge.json` must write it
in `%APPDATA%\vizor` and follow the shape and the atomic-rename rule in this document;
Vex needs no change for it. Nothing in Vex writes to or creates anything in
`%APPDATA%\vizor` or `%APPDATA%\game-control-center`.
