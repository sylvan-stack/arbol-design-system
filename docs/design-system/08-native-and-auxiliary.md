---
role: derived
---
# Native and auxiliary surfaces

## Single-database release (ARC-4)

The resident App supervises one backend at the owner-only installation socket. It validates readiness against the launched process and socket peer, or attaches to an existing private endpoint. Retry and reconnect preserve the shared endpoint. Departure preserves each window’s recovery data and stops only the backend child owned by that App.

Option+E raises the installation’s Elma Chat window and Option+Q raises its Seqoya Lab administration window. Option+L or Control+Option+Shift+Command+W opens or raises Willo Station. Titles and geometry belong to each surface. One Elma open queue carries chat UUIDs and workspace folders. The tray shows the installation default Trunk, compatible runnable choices, running Build and shortcut failures. The tray offers Open Arbol Flags for the installed editor and Open Arbol Browser for the default Browser profile. Elma’s window-local choice applies to a new Exchange. Seqoya’s header provides administration and appearance controls.

Each surface loads the signed renderer in its own installation origin with document-generation checks. Bridge 2 supplies database, schema and maintenance observations. The native account lookup checks the same installation greeting before opening an existing account-bound usage browser. The App’s resident lock, Build handoff, hotkey registration, private socket checks, renderer boundary and safe owned-child shutdown remain part of the native adapter.

<!-- sources:
arbol-app:@code/Sources/ArbolApp.swift
arbol-app:@code/Sources/RootBackend.swift
arbol-app:@code/Sources/RootSocket.swift
arbol-app:@code/Sources/RendererBundle.swift
-->

This applies to the release governed by ARC-4 upon its acceptance. The existing Root-based descriptions below retain their original release scope.

## Elma Chat application icon

macOS identifies Elma Chat with the original transparent green elm-leaf icon. It shares the outline of Elma’s workspace glyph and keeps its original native color and transparency. The signed Elma Chat bundle declares and packages `ElmaChat.icns`.

The source is the `Elma Chat.app/Contents/Resources/ElmaChat.icns` resource from the retained `g6-origin-source14-20261004-r1` package. Its SHA-256 is `f74f8827c160bafb60909461aea31bb7e8ca4b0cb7e44e651712479189e12b78`. The maintained PNG is the original 1024-pixel representation extracted from that ICNS.

![Original Elma Chat application icon](../../src/assets/ElmaChat.png)

## Native shell and menus

The four named apps share a Swift shell and WKWebView bridge, but have separate identities. Preserve window positioning, traffic-light clearance, dragging and keyboard integration as platform behavior. The tray has health/build information, open-dashboard, restart, rebuild/fix-build, older-build, naming/removal and quit operations. These operational tools should live in a System/Developer area in a smaller successor, not consume the main task interface.

Do not reproduce native traffic lights inside rendered content. Use semantic token values through a native appearance adapter where useful, while retaining native focus and assistive-technology behavior. A web recreation of a native picker is acceptable only if keyboard and navigation semantics remain equivalent.

<!-- sources:
arbol:app/Arbol/AppDelegate.swift
arbol:app/Arbol/ContentView.swift
arbol:app/Arbol/ArbolApp.swift
arbol:app/Arbol/UISwitcherHotkeys.swift
-->

## Temporary Build frame

A Build that is not the installed stable one of its component is a temporary Build: a candidate before promotion, or a Build made to try a change. When **Builds → Show temporary Build outline** is on, its windows have a three-point border in the temporary-Build colour, `--temporary-build`. Titles that show the temporary Build number continue to show it. The colour is the platform's orange, `#ff9f0a` on dark themes and `#ff9500` on light ones, so the frame reads the same on every theme and is never confused with a phase, a warning or a selection.

The frame is drawn by the native window above the rendered content. It takes no clicks, changes no layout and is not part of the renderer. Stable windows are always unframed. The story `Native adapters/Temporary Build Frame` shows stable windows and temporary windows with the outline on and off. The Arbol Swift App implements the frame for the Elma Chat, Seqoya Lab and Willo Station windows and the Browser launch window, and Arbol Builder Manager and Arbol Flags draw the same frame on their windows. Arbol Browser has no native layer above its web content, so its shell page draws the frame, and insets the website by three points at the right and bottom edges while the outline is visible. Its window title carries the same wording.

## Arbol menu bar

The Swift App shows the Arbol oak as an 18-point monochrome template in the macOS menu bar. The icon is labelled Arbol for assistive technology. It opens a native menu with **Trunks** and **Quit**. The per-user login launch adds the icon with the menu closed and keeps focus in the active application. Quit ends the resident App.

The tray shows **Current Trunk**, the default for new windows in the current Root, and **Running Build**, the hexadecimal App Build number. The Trunk row shows loading, unavailable and refusal states.

A green dot beside the oak means **Just installed**, not “restart required.” The menu heading includes the count. Each install row gives the component, version when available, Build and local install time, newest first. Each row expires five minutes after its own install; a later install does not extend an earlier row. The dot disappears when the last row expires, even with the menu closed.

**Restart needed** and its exclamation badge appear only for a reported running instance that is still on a different Build from its installed stable Build. An install receipt alone never requests attention. The section includes the count. Each row identifies the component and instance, running → stable Builds, reason and work impact. An actionable row starts with **Restart** and asks “Restart [instance] on Build [stable Build]?” with **Cancel** first. For a verified Driver invocation with a registered compatible successor, **Switch after current work** requests guarded selection, not termination or relaunch. Keep the pending row until selection is confirmed. An instance without a supported action stays visible as information without an active restart command. If release status becomes unreadable, show **Release status unavailable** and disable actions rather than treating previously known instances as resolved.

The restart indication outlasts the five-minute install window and clears per instance, not per component. The tray tooltip and accessibility label report each active count independently. The **Native adapters / Tray Menu** story models these states and confirmation locally; it does not install software or restart native processes.

**Trunks** lists only compatible runnable Trunks by code name. A checkmark marks the default for new windows. The menu is disabled if the catalogue is loading or unavailable or has no eligible Trunks.

Global **Option+E (⌥E)** opens or raises Elma Chat and **Option+Q (⌥Q)** opens or raises Seqoya Lab for the current Root. Arbol refreshes the catalogue before opening and shows the cause in the tray when an open fails. When macOS refuses a shortcut, the tray identifies the unavailable binding. For Willo Station, each binding is registered independently. The window header selects a Trunk for that window.

### Root-bound windows

An explicit open raises the existing window for that UI and Root or creates one. The window keeps its Root when the current Root changes. The App supplies the same verified renderer to each Root window. Each window connects to its own Root backend. The shared header uses full-size content beneath the native traffic lights, with a transparent title bar and hidden native title. The header reserves room for the traffic lights. Drag from its background or passive labels to move the window. The Trunk dropdown, preferences, links and title editing keep their own pointer and keyboard actions. The browser preview shows the same header and controls. AppKit handles the window movement. Older or unavailable renderers retain ordinary title-bar clearance. AppKit continues to manage window actions and resize edges. Save window geometry per UI and Root and restore it within a reachable screen.

Use a native status surface while the backend or renderer is loading. Show the cause and **Retry** if the renderer cannot load. When an updated renderer fails verification, keep the existing page usable while showing the failure. Preserve the renderer's recovery state on departure. Closing the final window leaves the tray available.

The **Native adapters / Tray Menu** story models a tray default, independent window Trunk selections, catalogue and selection refusals, and a renderer verification failure with Retry.

## Picker and panel inventory

| Surface | Observed purpose | Proposed shared contract |
|---|---|---|
| Go to Page | Fuzzy app/page search, recent ordering, arrows/Enter and immediate digit choices; initial 620×520 pt | CommandPalette destination mode, backed by the same route registry as navigation |
| Entity Search | Cross-repository URI/title/path search, open/copy/link and context-specific selection; 720×590 pt | EntityPicker; explicit open/select/link modes |
| Relationship picker | Relation type/direction and target selection; a separate panel | RelationshipEditor with a readable source→relation→target sentence |
| Linked Entities | Related records for the most recently visited entity; 650×500 pt | DetailPane Relations section, available through command shortcut |
| Repository Artifacts | Contextual corpus/file search and recent context; 680×590 pt | ArtifactPicker using the shared search/list state model |
| Quick Input | Native fast-entry popup and routing of supplied input | Capture command with explicit interpreted target and result |
| Latest Chat Sessions | Native recent/active-session selector | SessionPicker using the same StationSummary identity and state |
| Detached artifact | Separate renderer/window for file viewing/editing | DocumentView with shared search/history/save policy |
| Compact Oaken timers | Persistent small planning panel | Timeline summary density variant |
| Compact Willo | Keep-on-top/minimal session monitor | StationCollection density variant |

Sizes are historical initial dimensions, not required minimums. Test long labels, localization, large text and constrained screens. A picker should tell the user whether Enter opens a record or selects it into another workflow.

<!-- sources:
arbol:app/Arbol/GoToPage.swift
arbol:app/Arbol/EntitySearch.swift
arbol:app/Arbol/LinkedEntities.swift
arbol:app/Arbol/RepoArtifacts.swift
arbol:app/Arbol/AppDelegate.swift
arbol:renderer/apps/artifact/src/App.svelte
arbol:renderer/apps/oaken/src/CompactApp.svelte
arbol:renderer/apps/willo/src/App.svelte
-->

## Notifications, permissions and sounds

The native notification system includes ordinary/priority notification species, a Comunicado feed panel, debug request panel, permission panel and detached Steward output handling. The feed has active/dismissed state, ordering preference, Clear/Close, a maximum 100-item list and an initial 450×500 pt panel. Debug uses a 620×560 pt panel with Dismiss and Chat. Permission requests use an initially 500×250 pt nonactivating panel, expandable technical detail and decision buttons. These are native UI source observations, not screenshots of installed behavior.

Preserve notification origin, purpose and action; standardize decision labels with Elma/Willo. A passive notification can expire; a pending permission must remain recoverable. Keep notification dismissal independent of the underlying task. Avoid stealing input from the user's active application. Store sound preference globally, expose mute and volume conventionally, and retain preview behavior without allowing it to masquerade as task completion.

The archive includes the bundled sound files and their credits. Preserve license/attribution information when moving assets. No account data, stored credentials or live notification content is needed to rebuild these surfaces.

<!-- sources:
arbol:app/Arbol/Comunicado.swift
arbol:app/Arbol/ComunicadoFeedController.swift
arbol:app/Arbol/DebugComunicadoController.swift
arbol:app/Arbol/PermissionComunicadoController.swift
arbol:app/Arbol/StewardOutputController.swift
arbol:renderer/packages/design-system/src/chrome/CompletionSoundToggle.svelte
arbol:app/resources/sounds/CREDITS.md
-->

## Documents and embedded third-party content

The detached artifact renderer supports Markdown/frontmatter/Blueprint and plain text, history, find with match navigation, editing, saving and error feedback. Elma's SidePanel implements related capabilities separately. Seqoya Artifacts adds the corpus/file tree and disk operations. Consolidate their document controller, while keeping each host's navigation context and window behavior.

WebMail embeds Gmail in native WebKit and supports the email integration. Gmail's own UI is third-party and changes independently; preserve Arbol's launch, selected-source, loading, authentication and error wrapper, not a cloned Gmail design. This research did not access the user's live mail.

<!-- sources:
arbol:renderer/apps/artifact/src/App.svelte
arbol:renderer/apps/elma/src/chat/SidePanel.svelte
arbol:renderer/apps/seqoya/src/pages/Artifacts.svelte
arbol:app/Arbol/WebMail.swift
-->

## External dashboard boundary

`DashboardTimelineBridge.swift` opens the separate application `com.arbol.dashboard.mac` and exchanges timeline snapshots. Its actual dashboard UI source is not in the inspected Arbol checkout or adjacent five repositories. This chapter preserves the bridge and records the integration boundary; it does **not** claim to document that external application's screens. If that product must also be recreated, obtain its repository and add a dedicated surface artifact here.

The old `app/resources/index.html` is also preserved as a legacy renderer resource. Source Storybook stories and the design-system gallery are developer/verification surfaces. The original Oaken HTML/React handoff is a prototype with mock data, not another shipped app. Generated `storybook-static`, app bundles and compiled renderer output are excluded from the source snapshot to avoid treating stale builds as source truth.

<!-- sources:
arbol:app/Arbol/DashboardTimelineBridge.swift
arbol:app/resources/index.html
arbol:renderer/.storybook/main.ts
arbol:renderer/packages/design-system/gallery/Gallery.svelte
arbol:design_handoff_oaken/README.md
-->

## Arbol Flags

The Dock and app switcher show **Arbol Flags** with an ivory leaf pennant on a deep green tile.

![Arbol Flags application icon](../../src/assets/ArbolFlags.svg)

A compact custom **Arbol Flags** title sits alongside the macOS window controls. The 520-point-wide window lists flag names and switches in borderless rows. It grows to show all rows within the display’s usable height, then scrolls any remaining rows. Group names are semibold and their rules are indented. Hovering anywhere on a flag row immediately shows its code in a contrasting, opaque tooltip above the flag name. A small downward pointer identifies the row. The tooltip lets clicks pass through to the switches. New Flag and Reload Profile are available from the File menu. Ordinary flags offer Remove in their context menu, followed by confirmation.

Command-click a flag row to start selection mode. Every flag row then shows a checkbox. Clicking a checkbox or Command-clicking a row changes the selection, and clicking elsewhere on a row still toggles its switch. A bar at the bottom of the window offers **Cancel**, **Copy Codes**, **Disable Selected**, and **Enable Selected**. Disable Selected and Enable Selected save the value of every selected flag in one profile update and leave group modes unchanged. Copy Codes copies the selected flag codes in list order, separated by commas without spaces. The three actions are unavailable until a flag is selected, and selection mode stays on after each one. Cancel or Escape ends selection mode and clears the selection. The Deck Talk relay row has no checkbox.

The group has a three-position control with **Off**, **Individual**, and **On**. Off and On override every child. Individual uses the saved child settings. The group mode is selected manually. Off grays out the child rows while keeping their switches editable, and changing the group mode preserves the child values. The **Forester** group has independent **Run Forester** and **Publish Forester Feed** switches. It also holds the hook policies for native launches, Cue Card delivery, and required reading before finishing. Bookings and edit checks are deprecated, and the group has no switches for them. **Wait for Kimi read receipts** gives Kimi up to half a second for late receipts during the unread Cue Card check. Off checks immediately. **Show build output reminder** controls the once-per-session build guidance from PreToolUse. **Require stale and overflow Cue Card reading** determines whether current source ranges and overflow files create reading obligations. **Require an unfinished leaf step** applies in the Forester CLI when announcing an Intention or preparing its commit. Eight Git switches cover managed commits and pushes, branches in shared checkouts, worktree placement, corpus worktrees, and the three limits on linked worktrees. Two release switches cover uncommitted files at a finished release and the checkpoint taken at a stopped release. **Require the registered checkout and default branch to publish** applies when `forester commit` plans a publication. Two planning switches cover the Beat step and the requirement Origin that an Intention on Mycel-enabled code needs. Four Saga and Beat switches cover active Saga and Arc status, declared Beat prerequisites, shared Beat ownership, and owner closure. The first three apply when choosing or taking a Beat. **Reserve Saga closure for the owner** applies in `forester refresh-status`. Two continuation switches apply at native Stop and after Pi settles. Each requires the chat to opt in. Every built-in flag shows its effect below its name. Forester hook policies also show the affected hook names in monospaced text. Git switches name `pre-commit` and `pre-push` beside `PreToolUse` where Git’s own hooks apply the rule. The checkpoint switch names `SessionEnd`, where Forester releases the bookings of an ended session. The code key is available on hover. **Confine temporary output to the allocated workspace** and **Protect installed registries during temporary Builds** independently apply to `forester builds run`. Both default to On. The runner still allocates, leases and reports its workspace in every mode. **Builds** contains **Show temporary Build outline**, **Keep stable promotion test-free by default**, and **Require stable installation locations**. The promotion switch defaults to On and applies to `arbol-builds promote`. Off selects the candidate’s unit tests by default. `--unit-tests` and `--no-tests` select the mode for one command. Required signatures, compatibility checks and exclusive access for incompatible migrations apply in every mode. The stable location switch defaults to On and requires physical destinations in `arbol-builds release` and `arbol-builds promote`. Off allows supported aliases within the same managed area. Both modes keep stable destinations under `~/.arbol`.

**System Instructions** uses the same three-position group control. Its individual switches select the optional instructions Steady adds to the system prompt at Exchange Intake. The four planning and delivery switches also apply in Forester Cue Cards and when reading workflow guidance with `forester instructions`. They cover specified behavior, Owner Goal conflicts, agreed delivery scope, and delivery dependencies. Their missing child values default to On in Individual mode to preserve the established guidance. **Require authorization to delegate** adds its instruction in Steady and Forester-managed native prompts, and also defaults to On. The three test-authoring instructions cover retained regression tests, focused temporary unit diagnostics, and integration tests and mocks. They also default to On. Steady Intake, Forester-managed native prompts, and `forester instructions test-authoring` read the effective values. **Require scope for behavioral verification**, **Require scope for mid-tier tests**, and **Require fresh approval for applicable reruns** independently select Steady Intake instructions. Each defaults to On. **Require applicable skills and runbooks**, **Require the prescribed tool**, and **Require explicit workflow activation** independently select instructions at Steady Intake and in Forester-managed native prompts. Each defaults to On. Matching Cue Cards retain guide links and command meanings in every mode. Six authored-work switches select the corpus placement, runtime output, Source Ref, ingest authorization, embedding authorization, and provenance evidence instructions independently. They default to On and apply at Steady Intake, in Forester-managed native prompts, and in matching Cue Cards. Mycel continues to validate storage and Source Refs. **Split long jobs where supported**, **Record long jobs with their owner**, and **Limit Mycel jobs to one repository** independently select long-job instructions at Steady Intake, in Forester-managed native prompts, and in matching Cue Cards. They default to On. Manual job recording and attribution apply in every mode. **Synchronize Arbol UI changes**, **Check privacy before publication**, **Redact production log reports**, **Queue PR findings for human posting**, and **Stop at application review** independently select task-scoped instructions at Steady Intake, in Forester-managed native prompts, and in matching Cue Cards. They default to On. A switch never publishes, discloses private data, posts a review, or submits an application. The other System Instructions default to Off. Forester hook labels appear on the Forester rows and the Git identity rows.

**Git identity** applies the same three-position control to four rules for author and committer identity, commit attribution, pull request attribution, and permission to rewrite identity history. Each rule has its own **Off**, **Check**, and **On** control in place of a switch. On sends the instruction to agents. Check leaves the instruction out of prompts. Forester then checks the commit, pull request, or rewrite and returns the rule when the action breaks it. Each row describes both states and names the hooks that run its check. The identity and commit rows name `PreToolUse` and `commit-msg`, and the pull request and rewrite rows name `PreToolUse`. Command-click the text of a row to select it. Disable Selected and Enable Selected keep the saved choice between Check and On, and so does Off. Missing child values default to On. Steady Intake, Forester-managed native prompts, and `forester instructions git-identity` read the effective settings. A group override of On sends all four instructions and runs no check. A rule set to Check sends its instruction while Run Forester is Off. Group overrides preserve the saved child values.

The **Deck Talk** section has an independent **Relay Forester Feed** switch. It shows the macOS relay state even if the flag profile is unreadable. The switch is On when the relay is loaded. The row shows whether it is running, waiting to run, or unavailable, and shows the LaunchAgent label on hover. The installed editor, previews, and alternate-profile windows can all start or stop the same per-user relay. The switch becomes available when macOS reports the relay state and pauses during a change. Storybook uses sample state.

<!-- sources:
arbol:@code/tools/feature-flags/Editor.swift
arbol:@code/tools/feature-flags/Profile.swift
arbol:@code/tools/feature-flags/DeckTalkRelay.swift
-->
