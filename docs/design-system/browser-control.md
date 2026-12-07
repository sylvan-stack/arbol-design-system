---
role: authored
---
# Arbol Browser

The design of the signed Arbol Browser's window. The window has a toolbar, a sidebar with one card per profile, and the live website. The owner chose this sidebar-cards layout as the Browser's design on 5 December 2026 (BRW-D50). The Browser specification [BRW-6](/Users/msix/Artifacts/arbol-browser/specs/06-the-browser-window.md) states what the window must do. This chapter states how it looks and which examples show it.

Two words mark the standing of a statement where it matters. **Decided** is the owner's decision. **Shipped** is what installed Build `5e` draws. The owner decided BRW-D50 to BRW-D55 on 5 December 2026 and BRW-D56 to BRW-D59 on 7 December 2026.

## Status of this design

| Part | Standing |
|---|---|
| Sidebar-cards layout, toolbar and profile cards | Decided (BRW-D50). Shipped. |
| **Private** label, separate page availability and input readiness | Required by BRW-2.4 and BRW-2.17. Shown in the examples. Shipped. |
| Take control as a visible button | Decided (BRW-D52). Shown in the examples. Shipped. |
| An agent's label on one line, and every message below Take control | Decided (BRW-D58). Shown in the examples and drawn by the shell's source. Build `5e` does not draw it yet. |
| Focus on the selected tab's title when a control leaves | Decided (BRW-D59). Shown in the examples and done by the shell's source. Build `5e` does not do it yet. |
| One wording for the shell and the examples | Decided (BRW-D53). The examples and the shell use it. |
| Values of the Redwood tokens | Decided (BRW-D54). The examples take them from the tokens, and the shell's one copy has the same values. |
| Examples of every state in this layout | Decided (BRW-D55). Shown under **Components/Browser Window**. |

What Build `5e` still does differently is listed under [Known problems in Build 5e](/Users/msix/Artifacts/arbol-browser/specs/06-the-browser-window.md#known-problems-in-build-5e).

## Window regions

| Region | Size and place |
|---|---|
| Toolbar | 48 pixels high, across the top. Its first 82 pixels are left free for the macOS window controls. |
| Sidebar | 216 pixels wide, on the left below the toolbar. 168 pixels in a window narrower than 720 pixels. |
| Website | Everything else. The live page and its input shield stay clear of the toolbar and the sidebar. |

The ordinary title bar is hidden. Dragging the empty toolbar background moves the window. The sidebar's cards have 8 pixels of padding around them and scroll on their own, above the [state of the selected tab](#state-of-the-selected-tab). The toolbar and sidebar sit on the panel surface with a one-pixel border towards the website. A temporary Build frames the window as [Native and auxiliary surfaces](08-native-and-auxiliary.md) describes.

## Toolbar

Back, Forward and Reload are 28-pixel square buttons drawn with the arrows ←, → and ↻, with their names as accessible labels and tooltips. They are 2 pixels apart, and 10 pixels separate them from the Address field.

The Address field fills the remaining width and is 30 pixels high. Its accessible name is **Address** and its placeholder is **Enter address**. Enter navigates, and there is no separate submit button. An address without a scheme is opened with `https://`. With no open tab, an address opens a new tab. A state refresh keeps the draft.

Navigation is available only while the person controls the selected tab and no handoff is under way. Back and Forward are also disabled without history in their direction. Titles and history availability reach only the authenticated owner shell, never an agent.

## Profile cards

The sidebar starts with the heading **Profiles** and the New tab button, a plus sign of the same 28-pixel size. Below them, every profile is one card, 6 pixels apart.

| Part of a card | Design |
|---|---|
| Card | 7-pixel corners and 3 pixels of padding. A 3-pixel leading edge in the profile's colour. A one-pixel border that mixes 38% of that colour into the border colour. A tint of 8% of that colour over the panel, and 17% for the selected profile. |
| Name | A row at least 30 pixels high: a 7-pixel dot in the profile's colour, then the name. The selected profile, and one that is opening, is in semibold. |
| Tabs | One row per open tab, at least 28 pixels high, indented under the name: a marker 4 pixels wide and 12 high, then the page title. Every second row carries a 10% tint of the profile's colour. |
| Selected tab | Its row sits on the inset surface with 6-pixel corners, and a 2-pixel line in the profile's colour runs down its leading edge. |
| Close | A 24-pixel × button on each tab of the selected profile. Tabs of other profiles have none. |

Cards take their colour from this sequence by their place in the list, starting again after twelve: `#d7a479`, `#dcb464`, `#b8c56d`, `#92c18d`, `#70bdaf`, `#7ac0d4`, `#8caee5`, `#9fa0e8`, `#be9cdd`, `#d59ac5`, `#de92a3`, `#de9c83`. The first tab's marker takes the profile's colour. The second to seventh take `#dcb464`, `#92c18d`, `#7ac0d4`, `#9fa0e8`, `#d59ac5` and `#de9c83`.

A name is the profile's saved display name. Without one, `default` reads **Default**, a Seqoya profile reads **Seqoya ·** and the last eight characters of its identifier, and any other identifier is shown with its words capitalised. A profile that cannot be used reads **(unavailable)** after its name, is dimmed and cannot be selected.

A card keeps its tab titles while another profile is selected. Selecting a name opens that profile. Selecting a tab title in another card opens that profile and that tab, in the same window. A name or title that does not fit ends in an ellipsis, with the full text in its tooltip.

New tab opens a tab in the selected profile. At seven open tabs it is disabled, and its tooltip says to close a tab first.

## State of the selected tab

The window always shows three facts about the selected tab and keeps them apart.

| Fact | Shown as |
|---|---|
| Who controls it | **Private** while the person controls the tab, also when sharing grants exist. The agent's label followed by **controls this tab** under agent control, as in **Example agent controls this tab**. **Taking control…** during a handoff. **No open tabs** without a tab. |
| Page availability | **Page ready**, **Page unresponsive**, **Page crashed** or **Page unavailable**. Anything but ready is a warning, in the warning colour. |
| Input readiness | **Input ready** or **Input unavailable**. |

Taking control shows the person's private control at once, with **Taking control…** and unavailable input. An agent-controlled tab whose page has crashed shows both the agent's label and the crash.

Decided (BRW-D58): an agent's label takes one line. The host turns each run of spaces and line separators in it into one space and keeps at most 80 characters, so a label can neither break its line nor read as another state. A label that does not fit ends in an ellipsis, with the full label in its tooltip. **controls this tab** is never cut. It stands beside the label, or on the line below it when the two do not fit one line.

Decided (BRW-D52): the state and the Take control button form one block that stays in view while the profile cards scroll. The block is the foot of the sidebar, under a one-pixel line, and the cards scroll above it.

| Part of the block | Design |
|---|---|
| Block | 8 pixels of padding and 6 pixels between its parts. It takes at most 60% of the sidebar's height and scrolls on its own beyond that. |
| Facts | Who controls the tab, in semibold and the text colour: one line, or two when an agent's label and **controls this tab** do not fit one. Page availability and input readiness follow on the next line, 10 pixels apart, in the muted colour. Status text follows them. |
| Take control | A button as wide as the block and 30 pixels high, in the accent colour with semibold text. It follows the facts directly. |
| Profile message | Below Take control, in the muted colour. |
| Alert | Below the profile message, in the failure colour. |
| Tab actions | A closed group at the end of the block, with one action per row. It is absent when no action applies. |

Build `5e` differs in two places. It lets an agent's label wrap over as many lines as it needs, and it puts the profile message between the facts and Take control. The shell's source draws the block as this table states.

Messages use the same block. **Connecting to browser…**, **Browser state unavailable** and **Selecting tab…** are status text in the muted colour after the facts. Their wording is fixed and short. Every other message stands below Take control, where its length cannot move the button (BRW-D58). **Loading profiles…** and the reason a profile could not be loaded, opened or changed form the profile message. A refused request and a lost connection to the Browser host are alerts. **Opening profile…** is status text on the card of the profile that is starting.

## Control actions

**Take control** is the primary action. It is offered whenever an agent controls the selected tab, and it stays available while other requests are pending. Closing a tab and closing the window stay available in the same way.

The other actions form the **Tab actions** group and appear only when they apply.

| Action | Offered when |
|---|---|
| Agent chooser | The person controls the tab and one or more agents are connected. It names the agent that Share and Return control address, also when only one is connected (BRW-D57). |
| **Share** | The person controls an idle tab and the chosen agent has no grant yet. Sharing adds a recipient and does not return control. |
| **Return control** | The chosen agent has a grant, the page is ready and input is ready. The host also checks that no native interaction is under way. A refusal keeps the owner and the generation, and asks the person to finish or cancel the interaction. |
| **Stop sharing with** and the agent's label | Once for each agent that holds a grant. |
| **Recover page** | The person controls the tab and its page is not ready. |

Recovery asks first. Its confirmation reads **Recovery discards unsaved page state. Interrupted actions will not be replayed.** and offers **Keep page** and **Recover and discard page state**. Recovery keeps the person in control, makes old actions invalid and grants no lease.

The one exception is the person's own tab selection. While a tab is being selected, opened or closed, every action aimed at a tab waits, an otherwise eligible Take control and Close tab included (BRW-D56). Closing the window does not wait. Return control, navigation and recovery stay disabled during a handoff. No timer, navigation, sign-in or successful action returns control on its own, and closing never gives another agent access.

Every control is a named button or field with a visible focus ring, 2 pixels in the focus colour, drawn inside the control. Take control is the exception. On the accent the focus colour has a contrast of only 2.58:1, so its ring stands 2 pixels outside the button, on the panel, where the contrast is 11.73:1. Tab buttons keep stable identities and mark the current selection.

A state refresh leaves focus on the control that had it. When that control leaves the window, focus moves to the selected tab's title in its card, or to New tab when no tab is open (BRW-D59). Take control leaves once the person has taken the tab, and the buttons of the recovery confirmation leave once a recovery is confirmed.

Build `5e` draws the ring of Take control inside the button, and lets focus fall to the page when a control leaves. The shell's source does both as stated here.

## Wording

| Where | Text |
|---|---|
| Person in control | Private |
| Agent in control | The agent's label, then: controls this tab |
| Handoff | Taking control… |
| No tab | No open tabs |
| Page availability | Page ready · Page unresponsive · Page crashed · Page unavailable |
| Input | Input ready · Input unavailable |
| Tab selection under way | Selecting tab… |
| Profile starting | Opening profile… |
| Profiles being read | Loading profiles… |
| Profiles not loaded or changed | Could not load or change the Browser profiles. |
| Host not yet connected | Connecting to browser… |
| Host unreachable | Browser state unavailable |
| Recovery confirmation | Recovery discards unsaved page state. Interrupted actions will not be replayed. |
| Recovery buttons | Keep page · Recover and discard page state |
| Seven tabs open | Close a tab before opening an eighth tab in this profile |

Decided (BRW-D53): this list is the one wording for the shell and the examples, and the examples use it. Shipped. No example shows **Loading profiles…**, which the shell says while it reads the profiles.

## Colour, type and size

The window uses the Redwood theme and the system font at 13 pixels. It loads no outside asset, so it carries no web font.

| Use | Token | Redwood value |
|---|---|---|
| Website backdrop | `--canvas` | `oklch(0.235 0.013 42)` |
| Toolbar, sidebar | `--panel` | `oklch(0.28 0.013 42)` |
| Fields, selected rows, hover | `--inset` | `oklch(0.325 0.013 42)` |
| Lines | `--border` | `oklch(0.385 0.016 42)` |
| Text | `--text` | `#f9f5f0` |
| Status text | `--muted` | `#d9d0c6` |
| Focus ring | `--focus` | `#ffe2b8` |
| Alerts | `--failure` | `#ffb6b0` |
| Page warnings | `--warning` | `#ffe0a0` |
| Take control | `--accent` | `oklch(0.665 0.142 42)` |
| Text on Take control | `--action-ink` | `#171210` |

The window is denser than the Arbol workspaces. Its controls are 28 to 30 pixels high with 6-pixel corners, where the workspaces use the 36-pixel control height and 9-pixel radius of [Foundations](01-foundations.md). Disabled controls are drawn at 55% opacity.

Decided (BRW-D54): the window has these values whatever theme the person chose in Arbol. The design system's component takes them from the tokens. The Browser's Build cannot reach the design system, so the shell keeps one copy of them, written in one place at the values of this table. Shipped: the shell's copy, in the root block of its stylesheet, has the values of this table.

## Maintained examples

**Components/Browser Window** holds one example for every state of the window. All of them are drawn by the `BrowserWindow` component, which takes the window's state and reports the person's actions.

Sixteen examples show control and recovery: Private, Selecting, SharedPrivate, AgentControl, TakingControl, Unresponsive, Crashed, Unavailable, NoAgents, BusyRefusal, RequestRefused, Loading, Empty, ConcurrentTabs, LongLabel and BrowserPage. LongLabel shows an agent's label that ends in an ellipsis, with **controls this tab** below it. Seven more show the rest of the window.

| Example | Shows |
|---|---|
| OpeningProfile | The target card highlighted and reading **Opening profile…**, while the current page stays. |
| ProfileCannotOpen | The current page kept, and the reason as the profile message in the block at the foot of the sidebar. |
| SevenTabs | New tab disabled at seven open tabs. |
| LongTabTitle | A title that ends in an ellipsis, in the selected profile and in another one. |
| AgentControlCrashed | The agent's label and the crash together. |
| HostConnectionLost | The alert, with every request unavailable. |
| ManyProfilesShortWindow | Twelve profiles in a window 320 pixels high. The cards scroll and Take control stays in view. |

**Components/Browser Profile Navigation** holds the examples of switching profiles. Signed Browser shows switching between two fictional accounts on the same site, and the seven-tab limit. Compact shows the narrow sidebar. Both draw the window through the same component. App-owned Startup shows the Browser's launch window with the signed app icon, a forest-green tile with a cream globe and a warm navigation arrow. Foreground Subscription Open shows the running Browser brought forward with its selection intact.

Decided (BRW-D55): the earlier stacked control panel, Components/BrowserControl, left the catalog on 5 December 2026, once its sixteen states were shown in this layout.

The BrowserPage example suppresses Copy and Cut in its shell and its fictional page. Cut leaves the selected text in place. Paste and normal editing remain available. The production Browser disables the native Edit commands and guards writes to the macOS general clipboard. Completion and reset buttons in the examples are labelled local preview controls. They are neither production methods nor test machinery.

## Local preview

The local Browser preview, started with `npm run demo`, has a different layout that is not the signed Browser's design: the profile list on the left and the tabs of the selected profile across the top (BRW-5.7). A profile row holds its saved name and its number of live tabs. From 960 pixels of width and 520 of height it also shows the hostnames of its open websites. The Multiple Profiles example and the Browser Profiles page show this layout, and they share one navigation module and one stylesheet with the preview. Decided (BRW-D51): the preview keeps this layout as a demonstration tool.

## One visible profile window

Selecting a profile changes the cards' selection and the live page inside the same native Browser window. The first click highlights the target card at once and shows **Opening profile…** while its isolated session starts. The current page and tab list stay with their profile until the switch succeeds. Returning to an open profile shows its selected tab, draft and sign-in at once. A profile that cannot open leaves the current page available. An agent attachment leaves the visible profile alone.

Build `3e` used a native window for each profile. The host now keeps the profiles in one window. Foreground Subscription Open focuses the running Browser with its current selection intact while the subscription is verified.

## Native and production boundary

The browser source binds both shell and website WebContentsViews through checked native creation. Website pages start blocked, use sandbox/context isolation with Node disabled and use the profile website session. Shell uses a separate ephemeral session, restrictive CSP, a classic browser bundle and sandbox-compatible CommonJS preload. Actual sender WebContents, main frame, exact canonical bundled URL and current native window are checked before privileged request parameters. Authenticated handlers and the initial projection exist before shell loading/showing.

The application keeps opaque native ports and recipient-specific projections in the host. Ordinary/restored tabs begin private; a sharing grant is never inherited by an unrelated existing named window. Private agent metadata omits URL/title/navigation/controller label/grant lists and reports agent inputReady false. Optional page-content metadata awaits the classified-content provider. No native binding key, raw automation connection or management capability reaches a renderer.

Paired source publication is separate from usable production assembly. ABR-10 supplies the sole grants/generation/queue/settlement and final-delivery authority; ABR-11 supplies current-document readiness, latched health and explicit recovery; ABR-29 supplies the real signed host/engine/owner/Build/session assembly. Default startup and the native contribution retain pageAdmission false. ABR-12 owns integrated qualification, including native accessibility/presentation, sender/subframe refusal, privacy races, popup limits, concurrent close and real input. Existing Native evidence retains its exact signed package and limitations. Static Svelte/TypeScript/Storybook compilation supplies no runtime or native qualification.

<!-- sources:
arbol-browser:@code/src/shell/index.html
arbol-browser:@code/src/shell/style.css
arbol-browser:@code/src/shell/control.ts
arbol-browser:@code/src/host/windows.ts#selectWindowProfile
arbol-browser:@code/src/host/shell-ipc.ts
arbol-browser:@code/src/host/projections.ts
arbol-browser:@code/src/runtime/bootstrap.ts
arbol-browser:@code/src/demo/browser.cjs
arbol-design-system:@code/src/pages/BrowserProfiles.svelte
arbol-design-system:@code/src/stories/browser-profile-navigation.stories.ts
arbol-design-system:@code/src/components/browser-profile-navigation.mjs
arbol-design-system:@code/src/components/BrowserWindow.svelte
arbol-design-system:@code/src/sections/browser-control.ts
arbol-design-system:@code/src/pages/ArbolBrowser.svelte
arbol-design-system:@code/src/stories/browser-window.stories.ts
arbol-design-system:@code/src/styles/tokens.css
-->
