# Orca with child menus

Orca puts spaces and their agents in a left sidebar, tabs above the terminal, and tools in a bottom bar.
The **New child** button opens an agent picker.
Sidebar right-click menus show installed agents directly under **New child**.
Each choice starts a terminal with the clicked terminal as its parent.

![Orca child menu](preview.png)

## What you see

The left sidebar is 268 pixels wide.
Its 46-pixel brand row sits above a 101-pixel navigation block.
Spaces and inline agents fill the remaining area above a 69-pixel footer.
The optional separate Agents panel starts hidden.

The tab row is 42 pixels high.
It includes a 124-pixel **New child** block, window actions, and a panel toggle.
Terminal panes have 8-pixel gaps, rounded corners, and an accent-colored focus border.
The right Files or Changes panel starts hidden and opens at 368 pixels wide.

The bottom bar is 28 pixels high.
It shows usage limits, commands, resources, live ports, and machine information.
The layout uses Herdr theme colors.
It does not force a personal theme.

The child context menu is up to 260 pixels wide and 560 pixels high.
It scrolls when the installed agent list and space actions exceed that height.
An agent choice uses its program icon.
Launch failures appear above the choices.

## How it behaves

Left-click keeps the existing focus behavior.
Right-click an inline agent, a nested child, or an agent in the separate panel to show child choices.
The menu keeps that clicked terminal as its target when another terminal has focus.
Nested children can have their own children.

Space and worktree right-click menus retain Rename, notes, folder moves, sleep/wake, and close actions.
Repository actions appear after the existing Git discovery completes.
The **New child** section uses the focused terminal inside that space.
If none has focus, it uses the first live terminal in that space.
A space without a suitable terminal shows **No live parent terminal**.

The menu discovers installed agents on the parent's machine.
Remote children start on that machine with the local core terminal and space identifiers.
The child uses the parent's current working folder.
It opens as a tab in the same space and appears in the sidebar tree.
The parent lifetime rules remain those of herdr-core.

During a launch, the menu disables repeated choices.
It closes after a successful core reply.
If the launch fails, the menu stays open and shows the error.
Up and Down select an item, Enter runs it, and Escape closes the menu.

Working agents keep their working indicator.
Blocked agents show that they need attention.
Done and idle agents keep the existing sidebar status behavior.
This version does not change status detection or the order of agents.

## Built from

`layouts/orca.json` defines `sidebar`, `work`, `tabs-row`, `work-body`, and `status-row`.
Its terminal context menu remains `my-menu`.
The top-bar Child block uses `my-new-menu` with `view: "child-button"`.
Sidebar context menus use the same mod with `view: "context-menu"`.

`my-new-menu/child.js` resolves live parents and launches children.
`my-new-menu/menu.js` draws context menus and preserves the existing space actions.
`better-sidebar/views/agents.js` supplies the shared agent menu opener.
`space-agents.js` uses that opener for inline and nested rows.
`spaces.js` sends space and worktree menus to the child-capable view.

The package includes the layout's custom mods and their dependent dialogs, icons, and file tools.
Better Changes and Better Config are included.
Herdr supplies the JavaScript runtime, GPUI controls, built-in icons, and core commands.
The child launcher calls `hc run --bg --parent ... --cwd ... --label herdr.space=...`.
It passes the installed agent's command as separate arguments.

## Watch out

Use a Herdr Desktop version that supports `terminals()`, `knownAgents()`, and `hc` in mods.
This build was tested with Herdr Desktop 0.1.21 and herdr-core 0.1.23.
Use a core version that supports child terminals and `hc run --parent`.
Remote machines need a compatible core and the agent programs.

Herdr confines module imports to each mod folder.
Keep the context menu and child launcher together in `my-new-menu`.
The old `my-menu` remains separate for terminal pane and tab actions.

These are trusted mods.
Existing features run programs, read repository files, and access GitHub through `gh`.
Usage limits use the installed provider CLIs.
Child creation starts the selected agent program.
No agent starts just because you open a menu.

The package keeps upstream licenses and notices.
It excludes personal settings, runtime state, and generated type declarations.
The preview crops the live child menu to exclude private terminal content.
Better Changes keeps its own fallback icons when optional Better Icons is not installed.

## Installation

Ask your coding agent to install the `orca/` folder into your Herdr Desktop home.
The default home is `~/.config/herdr-app`.
If `HERDR_APP_HOME` is set, use that home instead.

The installer must read this recipe and the mod files before copying them.
It must explain the process and file access described above.
If any layout or mod name exists, rename the new copy and update all references.
Do not overwrite an existing layout, mod, or personal configuration.

Copy the layout into `layouts/` and the required mod folders into `mods/`.
Keep the license files with your copy.
Leave the recipe and preview out of the app home.
Run `herdr-app check` for installed mods before switching layouts.
Use `herdr-app do layout.switch --name orca`, or the renamed layout name.

## Done when

Run `npm test` from the repository root.
Run `herdr-app check` for `my-new-menu` and `better-sidebar`.
Make sure that `herdr-app status` shows no mod errors.

Right-click a nonfocused agent and create a child.
Make sure that its parent is the clicked terminal.
Repeat with a nested child and a space in another tab.
Make sure that a stopped parent does not create a child under the current focus.
Make sure that failures remain visible and repeated clicks do not create duplicate children.
