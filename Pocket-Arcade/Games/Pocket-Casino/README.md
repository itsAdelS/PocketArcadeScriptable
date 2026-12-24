# Pocket Casino 1.0 — device test
Offline practice-only Blackjack, European single-zero Roulette, and three-reel Slots in a shared fictional chip ledger. No real money, prizes, purchases, cash-out, or internet needed for play. Reset the practice balance to 1,000 in the lobby when no blackjack hand is active. Records and unfinished blackjack hands persist.

- Blackjack: dealer stands on all 17s; natural blackjack 3:2; double and one split of equal ranks, split aces receive one card each. Fresh shuffled deck each hand. No insurance or surrender.
- Roulette: one selected bet per spin, straight numbers, red/black, even/odd, low/high and dozens. Animated wheel with 37 equally likely outcomes.
- Slots: independent uniform reels, displayed total-return multipliers, any single pair returns the stake. No artificial near misses.
- Soundtrack: original generated 32-second lounge instrumental encoded as AAC M4A and embedded in the script. Music starts after a user gesture, can be switched off, and pauses when the page is hidden. Short fades at the loop seam. No external audio downloads.
- Layout: bottom navigation, reserved Scriptable close/share area with safe-area fallbacks, scrollable content.
- Native dual checkpoint saves: `pocket-casino-v1-0.json`, `pocket-casino-v1-1.json`. Save polling every 400 ms, so allow a second before closing after an action. No other game saves modified.

## Device verification
Install the dedicated test catalog in V2 Sources, refresh, install and approve the cartridge. Alternatively import the standalone script.
1. Launch directly and twice from Arcade; check native overlay does not obstruct the controls.
2. Play Blackjack, hit/stand, double/split when offered, leave mid-hand and resume.
3. Verify roulette number and displayed result agree with the pointer; try outside bets.
4. Spin Slots and verify matching paytable results.
5. Confirm the shared fictional balance, reset, records and save continuity.
6. Turn music on and off; check loop, background/foreground and closing Done.
7. Try airplane mode and a small or landscape screen.
8. Confirm Solitaire and other games still launch and retain saves.

Build: `node build.cjs`. Tests: `node test.cjs`. The generated audio asset is included for reproducibility.
