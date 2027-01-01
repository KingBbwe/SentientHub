# SentientHub
# Sentient Economic Interactions Smart Contract (SEISC 1.0)

This repository contains the smart contract and frontend for the Sentient Economic Interactions system.

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/seisc.git
   cd seisc

## Browser app and documentation on Render

`site/app` is the playable record: a Sentient's portrait, Resilience, Disquiet, Skulduggery, Grace, actions, Tongue, rest and honours. It keeps everything in the
player's own browser. Its rules (`site/app/engine/hubstate.js`) are a port of the canister's, and `tests/AppParity.mo` replays random play through both and compares
every field. After changing a rule, run `node tools/mo-check/gen-app-data.js` and `gen-app-parity.js`, then `tools/mo-check/test-all.sh`. Page test: `node site/tests/app.smoke.js` (needs jsdom).

`render.yaml` publishes `site/`: the app is the home page and these documents sit beside it. The canister itself runs on the Internet Computer or a local `dfx` replica, not on Render.
