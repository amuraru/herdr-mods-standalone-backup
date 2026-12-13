> This is a fork of [VladTemp27's Orca layout](https://github.com/VladTemp27/herdr-orca). See [NOTICE](orca/NOTICE) and [third-party notices](orca/THIRD_PARTY.md).

# Herdr mods

Personal Herdr Desktop layouts and mods.

## Orca

[Orca](orca/RECIPE.md) adds child-agent choices to sidebar right-click menus.
Right-click an agent, child, space, or worktree row to create a child.
The clicked terminal becomes its parent.

![Orca child menu](orca/preview.png)

Use the [installation instructions](orca/RECIPE.md#installation).
The package includes the custom mods that the layout needs.
It does not include personal settings, terminal sessions, or credentials.

Run the behavior tests with Node.js 22 or later:

```sh
npm test
```
