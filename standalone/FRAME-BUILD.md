# Building the Frame package

The feat/watch-sessions branch contains the upstream-facing mods changes.
This branch merges that feature with the Frame launcher and Home membership
filter. Both standalone HTML paths load the built userscript packaged inside
the widget. To update upstream code, merge upstream main, rebuild the mods
bundle and service together using the service build below. Its prebuild step
installs the mods dependencies and builds the userscript, including on release CI.

From the repository root, with dependencies installed in each package:

    (cd service && npx rollup -c rollup.config.js)
    npm --prefix standalone/service run build
    node standalone/local-tests/filter.cjs
    node --test mods/tests/watchSessionCards.test.js
    (cd standalone && zip /tmp/TizenTube-watch-sessions.wgt config.xml index.html icon.png service/dist/{index.js,userScript.js,local-overrides.js})

Sign the widget using the existing accepted signing profile and update in
place. The standalone app ID stays the same. On the Frame restore and verify
the service's onboot and autorestart flags, start the service and wait for the
proxy before opening the launcher. See docs/watch-sessions.md for feature QA.
