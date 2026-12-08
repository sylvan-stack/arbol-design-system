---
role: authored
---
# Arbol Browser

The design of the signed Arbol Browser's window. The window has a toolbar, a sidebar with one card per profile, and the live website. The owner chose this sidebar-cards layout as the Browser's design on 5 December 2026 (BRW-D50). The Browser specification [BRW-6](/Users/msix/Artifacts/arbol-browser/specs/06-the-browser-window.md) states what the window must do, and [BRW-2](/Users/msix/Artifacts/arbol-browser/specs/02-tabs-and-control.md) states when a tab shows the sign and the hint. This chapter states how the window looks and which examples show it.

A tab has no owner (BRW-D60). Every tab of a profile is open to the person and to every agent connected to that profile, and the window holds neither of them back. The window shows a sign on a tab while an agent is at work in it, and a hint before an agent closes a tab.

Two words mark the standing of a statement where it matters. **Decided** is the owner's decision. **Shipped** is what installed Build `5e` draws. The owner decided BRW-D50 to BRW-D55 on 5 December 2026 and BRW-D58 to BRW-D62 on 7 December 2026.

## Status of this design

| Part | Standing |
|---|---|
| Sidebar-cards layout, toolbar and profile cards | Decided (BRW-D50). Shipped. |
| Separate page availability and input readiness | Required by BRW-2.17. Shown in the examples. Shipped. |
| The sign that an agent is at work | Decided (BRW-D61). Shown in the examples. The shell does not draw it yet. |
| The hint before an agent closes a tab, with **Leave tab open** | Decided (BRW-D62). Shown in the examples. The shell does not draw it yet. |
| An agent's name on one line, and every message below **Leave tab open** | Decided (BRW-D58). Shown in the examples. The shell gets it with the sign and the hint. |
| Focus on the selected tab's title when a control leaves | Decided (BRW-D59). Shown in the examples and done by the shell's source. Build `5e` does not do it yet. |
| One wording for the shell and the examples | Decided (BRW-D53). The examples use it. The shell does not have the words of the sign and the hint yet. |
| Values of the Redwood tokens | Decided (BRW-D54). The examples take them from the tokens, and the shell's one copy has the same values. |
| Examples of every state in this layout | Decided (BRW-D55). Shown under **Components/Browser Window**. |

Build `5e` was made before the decisions of 7 December 2026. It has no sign and no hint, and it draws the foot of the sidebar as this chapter stood at `arbol-design-system` commit `d37b50b`. What else it does differently is listed under [Known problems in Build 5e](/Users/msix/Artifacts/arbol-browser/specs/06-the-browser-window.md#known-problems-in-build-5e).

## Window regions

| Region | Size and place |
|---|---|
| Toolbar | 48 pixels high, across the top. Its first 82 pixels are left free for the macOS window controls. |
| Sidebar | 216 pixels wide, on the left below the toolbar. 168 pixels in a window narrower than 720 pixels. |
| Website | Everything else. The live page and its input block stay clear of the toolbar and the sidebar. |

The ordinary title bar is hidden. Dragging the empty toolbar background moves the window. The sidebar's cards have 8 pixels of padding around them and scroll on their own, above the [state of the selected tab](#state-of-the-selected-tab). The toolbar and sidebar sit on the panel surface with a one-pixel border towards the website. When **Show temporary Build outline** is on, a temporary Build frames the window as [Native and auxiliary surfaces](08-native-and-auxiliary.md) describes.

## Toolbar

Back, Forward and Reload are 28-pixel square buttons drawn with the arrows ←, → and ↻, with their names as accessible labels and tooltips. They are 2 pixels apart, and 10 pixels separate them from the Address field.

The Address field fills the remaining width and is 30 pixels high. Its accessible name is **Address** and its placeholder is **Enter address**. Enter navigates, and there is no separate submit button. An address without a scheme is opened with `https://`. With no open tab, an address opens a new tab. A state refresh keeps the draft.

Back, Forward, Reload and the Address field work for every selected tab, also while an agent is at work in it. They wait only while another request of the window is under way. Back and Forward are also disabled without history in their direction.

While an agent is at work in the selected tab, a line in the accent colour runs along the toolbar's lower edge. [The sign that an agent is at work](#the-sign-that-an-agent-is-at-work) states it.

## Profile cards

The sidebar starts with the heading **Profiles** and the New tab button, a plus sign of the same 28-pixel size. Below them, every profile is one card, 6 pixels apart.

| Part of a card | Design |
|---|---|
| Card | 7-pixel corners and 3 pixels of padding. A 3-pixel leading edge in the profile's colour. A one-pixel border that mixes 38% of that colour into the border colour. A tint of 8% of that colour over the panel, and 17% for the selected profile. |
| Name | A row at least 30 pixels high: a 7-pixel dot in the profile's colour, then the name. The selected profile, and one that is opening, is in semibold. |
| Tabs | One row per open tab, at least 28 pixels high, indented under the name: a marker 4 pixels wide and 12 high, then the page title. Every second row carries a 10% tint of the profile's colour. |
| Selected tab | Its row sits on the inset surface with 6-pixel corners, and a 2-pixel line in the profile's colour runs down its leading edge. |
| Close | A 24-pixel × button on each tab of the selected profile. Tabs of other profiles have none. |
| Tab in which an agent is at work | A dot takes the place of the marker and a tint lies behind the row, as [the sign](#the-sign-that-an-agent-is-at-work) states. |
| Tab that an agent is about to close | The row gains a second part with **Leave tab open**, as [the hint](#the-hint-before-an-agent-closes-a-tab) states. |

Cards take their colour from this sequence by their place in the list, starting again after twelve: `#d7a479`, `#dcb464`, `#b8c56d`, `#92c18d`, `#70bdaf`, `#7ac0d4`, `#8caee5`, `#9fa0e8`, `#be9cdd`, `#d59ac5`, `#de92a3`, `#de9c83`. The first tab's marker takes the profile's colour. The second to seventh take `#dcb464`, `#92c18d`, `#7ac0d4`, `#9fa0e8`, `#d59ac5` and `#de9c83`.

A name is the profile's saved display name. Without one, `default` reads **Default**, a Seqoya profile reads **Seqoya ·** and the last eight characters of its identifier, and any other identifier is shown with its words capitalised. A profile that cannot be used reads **(unavailable)** after its name, is dimmed and cannot be selected.

A card keeps its tab titles, with their signs and hints, while another profile is selected. Selecting a name opens that profile. Selecting a tab title in another card opens that profile and that tab, in the same window. A name or title that does not fit ends in an ellipsis, with the full text in its tooltip.

New tab opens a tab in the selected profile. At seven open tabs it is disabled, and its tooltip says to close a tab first.

## The sign that an agent is at work

Decided (BRW-D61). BRW-2 states when a tab is marked: while an agent reads it or acts in it, and for 30 seconds after. The window shows the sign in three places.

| Place | Design | For which tabs |
|---|---|---|
| The tab's row in its card | A round dot, 8 pixels across, in the accent colour takes the place of the row's marker. The title keeps its place. A tint of 18% of the accent colour lies behind the whole row, over the panel, and over the inset surface for the selected tab. The tint of every second row gives way to it. The row's tooltip holds the page title and, on the next line, the sign's words. | Every marked tab, in the card of every profile. |
| The toolbar | A line 2 pixels high in the accent colour along the toolbar's lower edge, across the whole window. It lies inside the toolbar's 48 pixels, over the toolbar's border. | The selected tab. |
| The foot of the sidebar | The sign's words as the first line of the [state of the selected tab](#state-of-the-selected-tab), in semibold and the text colour. | The selected tab. |

The sign's words name the agents at work, by the names the host gives the window.

| Agents at work | Words | Tooltip |
|---|---|---|
| One | **Example agent is working in this tab** | The same words, with the full name. |
| Several | **Example agent and 1 more are working in this tab**: the name of the agent that began first, and the count of the others. | The words and, below them, every name on a line of its own. |

Decided (BRW-D58): an agent's name takes one line. The host turns each run of spaces and line separators in it into one space and keeps at most 80 characters, so a name can neither break its line nor read as another state. A name that does not fit ends in an ellipsis, and the full name is in the tooltip and in what assistive technology reads. The words after the name are never cut. They follow the name on its line and wrap onto the next line where they do not fit.

The dot and the line fade to half their strength and back once every 2.4 seconds. They are steady when the system asks for reduced motion. The sign has one look: reading and acting look the same.

The sign is never colour alone. The dot is round where every other row has a bar, and the words say it. Against the tint of its row the dot has a contrast of 3.51:1, and 3.05:1 on the selected tab. The foot of the sidebar is a status region, so assistive technology announces the words once when they appear for the selected tab.

Nothing is drawn over the page, and the page keeps its place and its size. The sign makes no sound and shows no Dock badge and no notification.

## The hint before an agent closes a tab

Decided (BRW-D62). BRW-2 states when a tab shows the hint: for 10 seconds after an agent has asked to close it. The sign is lit for the tab at the same time. The window shows the hint in two places.

| Place | Design | For which tabs |
|---|---|---|
| The tab's row in its card | A second part under the title, inside the row's tint: the words **About to close** in semibold, in line with the title, and below them the button **Leave tab open** across the row, 26 pixels high. The row's tooltip holds the page title and, on the next line, the words that name the agent. | Every tab that an agent is about to close, in the card of every profile. |
| The foot of the sidebar | **Example agent is about to close this tab** in place of the sign's words, and the button **Leave tab open**, as wide as the foot and 30 pixels high. | The selected tab. |

The words at the foot name the agent that asked first, with the name on one line as [the sign](#the-sign-that-an-agent-is-at-work) states. No countdown is shown.

**Leave tab open** is drawn in the accent colour with centred semibold text in the action-ink colour, a contrast of 5.77:1. While the pointer rests on it, 12% of the text colour is mixed into the accent. On a row the words stand above the button and not beside it. This way the hint fits the row at both widths of the sidebar.

At the foot, **Leave tab open** follows the facts about the selected tab directly, and every message stands below it (BRW-D58). Neither a long name nor a long message can move it out of view: the name takes one line, and the button stands before everything whose length is not fixed. The person opens no disclosure and scrolls nothing to reach it.

The hint takes no keyboard focus when it appears, so a key that the person meant for the page cannot land on the button. Both buttons are reached with the keyboard like every other control. The row's button follows the row's Close button, which stays beside the title: the person can also close the tab at once.

Assistive technology hears the hint once. For the selected tab the foot of the sidebar announces the words. For every other tab a status region that is not drawn announces **About to close:** and the page title. The row's button has the accessible name **Leave tab open:** and the page title.

A live tab gets a row even if its profile is not yet in the saved catalogue. The card uses the profile's fallback name until the label for that same instance arrives. Loading the label must not remove the button, move focus, or restart the ten seconds. Keeping a background tab does not select it. When the saved names arrive, the card can move once to its saved place and take the colour of that place. A profile with live tabs is never shown as unavailable.

**Leave tab open** does not wait for another request of the window, and not for the person's own tab selection. It is unavailable only while the Browser host cannot be reached. The component reports it with the tab and the tab's profile, because the hint also shows in the card of a profile that is not selected.

## State of the selected tab

The foot of the sidebar always shows these facts about the selected tab and keeps them apart.

| Fact | Shown as |
|---|---|
| Whether an agent is at work in it | The sign's words, or the hint's words while an agent is about to close the tab. Nothing while no agent is at work. |
| Page availability | **Page ready**, **Page unresponsive**, **Page crashed** or **Page unavailable**. Anything but ready is a warning, in the warning colour. |
| Input readiness | **Input ready** or **Input unavailable**. |

A tab in which an agent is at work and whose page has crashed shows both the sign's words and the crash. Without a tab the window says **No open tabs** in place of the facts.

The facts, **Leave tab open**, the messages and **Recover page** form one block that stays in view while the profile cards scroll. The block is the foot of the sidebar, under a one-pixel line, and the cards scroll above it.

| Part of the block | Design |
|---|---|
| Block | 8 pixels of padding and 6 pixels between its parts. It takes at most 60% of the sidebar's height and scrolls on its own beyond that. |
| Facts | The sign's or the hint's words first, in semibold and the text colour: the agent's name on one line, then the words. Page availability and input readiness follow on the next line, 10 pixels apart, in the muted colour. Status text follows them. |
| **Leave tab open** | Only during the hint. A button as wide as the block and 30 pixels high, in the accent colour. It follows the facts directly. |
| Profile message | Below **Leave tab open**, in the muted colour. |
| Alert | Below the profile message, in the failure colour. |
| **Recover page** | Only while the page of the selected tab is not ready. A button as wide as the block and 30 pixels high, with a one-pixel border, at the end of the block. Its confirmation opens below it. |

Messages use the same block. **Connecting to browser…**, **Browser state unavailable** and **Selecting tab…** are status text in the muted colour after the facts. Their wording is fixed and short. Every other message stands below **Leave tab open**, where its length cannot move the button (BRW-D58). **Loading profiles…** and the reason a profile could not be loaded, opened or changed form the profile message. A refused request and a lost connection to the Browser host are alerts. **Opening profile…** is status text on the card of the profile that is starting.

## Actions on the selected tab

**Recover page** appears while the page of the selected tab is not ready. Only the person recovers a page.

Recovery asks first. Its confirmation reads **Recovery discards unsaved page state. Interrupted actions will not be replayed.** and offers **Keep page** and **Recover and discard page state**. Pressing Recover page moves focus to Keep page, and Keep page gives it back to Recover page.

Closing a tab stays available while another request of the window is pending. The one exception is the person's own tab selection. While a tab is being selected, opened or closed, closing a tab and Recover page wait until it has finished. Closing the window does not wait, and neither does **Leave tab open**.

Every control is a named button or field with a visible focus ring, 2 pixels in the focus colour, drawn inside the control. **Leave tab open** is the exception. On the accent the focus colour has a contrast of only 2.58:1, so its ring stands outside the button, one pixel away from it. There the contrast is 11.73:1 on the panel, and at least 7.88:1 on the tint of a row. Tab buttons keep stable identities and mark the current selection.

A state refresh leaves focus on the control that had it. When that control leaves the window, focus moves to the selected tab's title in its card, or to New tab when no tab is open (BRW-D59). **Leave tab open** leaves once it is pressed and when the hint ends, and the buttons of the recovery confirmation leave once a recovery is confirmed.

Build `5e` lets focus fall to the page when a control leaves. The shell's source moves it as stated here.

## Wording

| Where | Text |
|---|---|
| Agent at work, one agent | The agent's name, then: is working in this tab |
| Agent at work, several agents | The first agent's name, then: and 1 more are working in this tab. The number is the count of the other agents. |
| Closing hint on the tab's row | About to close |
| Closing hint at the foot | The agent's name, then: is about to close this tab |
| Closing hint button | Leave tab open |
| Closing hint button on a row, accessible name | Leave tab open: and the page title |
| Closing hint of a tab that is not selected, announced | About to close: and the page title |
| No tab | No open tabs |
| Page availability | Page ready · Page unresponsive · Page crashed · Page unavailable |
| Input | Input ready · Input unavailable |
| Tab selection under way | Selecting tab… |
| Profile starting | Opening profile… |
| Profiles being read | Loading profiles… |
| Profiles not loaded or changed | Could not load or change the Browser profiles. |
| Host not yet connected | Connecting to browser… |
| Host unreachable | Browser state unavailable |
| Recovery button | Recover page |
| Recovery confirmation | Recovery discards unsaved page state. Interrupted actions will not be replayed. |
| Recovery confirmation buttons | Keep page · Recover and discard page state |
| Seven tabs open | Close a tab before opening an eighth tab in this profile |

Decided (BRW-D53): this list is the one wording for the shell and the examples, and the examples use it. The shell does not have the words of the sign and the hint yet. No example shows **Loading profiles…**, which the shell says while it reads the profiles.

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
| The sign's dot, line and tint, and **Leave tab open** | `--accent` | `oklch(0.665 0.142 42)` |
| Text on **Leave tab open** | `--action-ink` | `#171210` |

The window is denser than the Arbol workspaces. Its controls are 24 to 30 pixels high with 6-pixel corners, where the workspaces use the 36-pixel control height and 9-pixel radius of [Foundations](01-foundations.md). Disabled controls are drawn at 55% opacity.

Decided (BRW-D54): the window has these values whatever theme the person chose in Arbol. The design system's component takes them from the tokens. The Browser's Build cannot reach the design system, so the shell keeps one copy of them, written in one place at the values of this table. Shipped: the shell's copy, in the root block of its stylesheet, has the values of this table.

## Maintained examples

**Components/Browser Window** holds one example for every state of the window, nineteen in all. All of them are drawn by the `BrowserWindow` component, which takes the window's state and reports what the person asks for.

Nine examples show the page of the selected tab, the window's connection and the person's own requests: Ready, Selecting, Unresponsive, Crashed, Unavailable, RequestRefused, Loading, Empty and BrowserPage. Crashed has an agent at work in the crashed tab and shows the sign's words beside the crash. Ten more show the rest of the window.

| Example | Shows |
|---|---|
| AgentAtWork | An agent at work in the tab in front: the dot and the tint on its row, the line under the toolbar, and the words at the foot of the sidebar. |
| AgentAtWorkElsewhere | An agent at work in a tab behind the one in front and in a tab of another profile. Both rows are marked. The toolbar has no line and the foot names no agent. |
| LongAgentName | A name that ends in an ellipsis on one line, with **and 1 more are working in this tab** whole below it. The tooltip lists both names. |
| AgentAboutToCloseTab | An agent about to close the tab in front and a tab of another profile. Each row has the hint, and the foot names the agent and holds **Leave tab open** at full width. |
| OpeningProfile | The target card highlighted and reading **Opening profile…**, while the current page stays. |
| ProfileCannotOpen | The current page kept, and the reason as the profile message in the block at the foot of the sidebar. |
| SevenTabs | New tab disabled at seven open tabs. |
| LongTabTitle | A title that ends in an ellipsis, in the selected profile and in another one. |
| HostConnectionLost | The alert, with every request unavailable. |
| ManyProfilesShortWindow | Twelve profiles in a window 320 pixels high, and an agent with a long name about to close the tab in front. The cards scroll and **Leave tab open** stays in view. |

**Components/Browser Profile Navigation** holds the examples of switching profiles. Signed Browser shows switching between two fictional accounts on the same site, and the seven-tab limit. Compact shows the narrow sidebar. Both draw the window through the same component. App-owned Startup shows the Browser's launch window with the signed app icon, a forest-green tile with a cream globe and a warm navigation arrow. Foreground Subscription Open shows the running Browser brought forward with its selection intact.

Decided (BRW-D55): the earlier stacked control panel, Components/BrowserControl, left the catalog on 5 December 2026, once its states were shown in this layout.

The BrowserPage example suppresses Copy and Cut in its shell and its fictional page. Cut leaves the selected text in place. Paste and normal editing remain available. The production Browser disables the native Edit commands and guards writes to the macOS general clipboard.

The host counts the 30 seconds of the sign and the 10 seconds of the hint. An example holds each of them until a local preview button ends it. These buttons, and the completion and reset buttons of the other examples, are labelled local preview controls. They are neither production methods nor test machinery.

## Local preview

The local Browser preview, started with `npm run demo`, has a different layout that is not the signed Browser's design: the profile list on the left and the tabs of the selected profile across the top (BRW-5.7). A profile row holds its saved name and its number of live tabs. From 960 pixels of width and 520 of height it also shows the hostnames of its open websites. The Multiple Profiles example and the Browser Profiles page show this layout, and they share one navigation module and one stylesheet with the preview. Decided (BRW-D51): the preview keeps this layout as a demonstration tool.

## One visible profile window

Selecting a profile changes the cards' selection and the live page inside the same native Browser window. The first click highlights the target card at once and shows **Opening profile…** while its isolated session starts. The current page and tab list stay with their profile until the switch succeeds. Returning to an open profile shows its selected tab, draft and sign-in at once. A profile that cannot open leaves the current page available. An agent that connects to a profile or works in one leaves the profile and the tab in front alone.

Build `3e` used a native window for each profile. The host now keeps the profiles in one window. Foreground Subscription Open focuses the running Browser with its current selection intact while the subscription is verified.

## Native and production boundary

The browser source binds both shell and website WebContentsViews through checked native creation. Website pages start blocked, use sandbox/context isolation with Node disabled and use the profile website session. Shell uses a separate ephemeral session, restrictive CSP, a classic browser bundle and sandbox-compatible CommonJS preload. Actual sender WebContents, main frame, exact canonical bundled URL and current native window are checked before privileged request parameters. Authenticated handlers and the initial projection exist before shell loading/showing.

The host keeps its opaque native ports to itself. Every agent connected to a profile gets the same description of each of that profile's tabs, and sees nothing of another profile. The window's state reaches only the trusted shell. For each tab of every open profile it names the agents at work and the agent whose request to close the tab is waiting. No agent connection can subscribe to it, so the sign and the hint tell an agent nothing. An agent's name is a display name and never a key. No native binding key, raw automation connection or management capability reaches a renderer.

The host alone decides what a request does. It counts the 30 seconds of the sign and the 10 seconds of the hint, keeps the line of agents' actions in each tab, and supplies page readiness, latched health and explicit recovery. The examples draw what the host would say and decide nothing.

Paired source publication is separate from usable production assembly. The real signed host, engine, Build and session are assembled and qualified in the Browser's own repository, with native accessibility and presentation, sender and subframe refusal, popup limits, concurrent close and real input. Default startup and the native contribution retain pageAdmission false. Existing Native evidence retains its exact signed package and limitations. Static Svelte/TypeScript/Storybook compilation supplies no runtime or native qualification.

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
