// Modified 2026-12-13: share the child launcher with sidebar context menus.
import { div, svg, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { theme, spaces, panes, focused, knownAgents, checking, run, openOverlay, closeOverlay, props, window, keys, shared, setShared } from "herdr";
import { resolveChildTarget, launchChild } from "./child.js";
import Menu from "./menu.js";

// The last agents each machine reported, shown at once while knownAgents() checks again.
const KNOWN = "new-menu.agents";

function shortcut(name) {
  const k = keys().find(b => b.section === "global" && b.action === name);
  if (!k?.keys.trim()) return "";
  const mac = window()?.platform === "macos";
  const names = mac ? { ctrl: "⌃", alt: "⌥", shift: "⇧", cmd: "⌘", fn: "fn" } : { ctrl: "Ctrl", alt: "Alt", shift: "Shift", cmd: "Super", fn: "Fn" };
  const alias = { secondary: mac ? "cmd" : "ctrl", super: "cmd", win: "cmd" };
  return k.keys.trim().split(/\s+/).map(stroke => {
    const parts = stroke.split("-");
    let key = parts.pop();
    if (key === "") { key = "-"; parts.pop(); }
    const held = new Set(parts.map(m => alias[m.toLowerCase()] ?? m.toLowerCase()));
    if (/^[A-Z]$/.test(key)) held.add("shift");
    const label = key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1).toLowerCase();
    return [...Object.keys(names).filter(m => held.has(m)).map(m => names[m]), label].join(mac ? "" : "+");
  }).join(" ");
}

export default class NewMenu extends Menu {
  init(_props, cx) {
    if (props()?.view === "context-menu") return super.init(_props, cx);
    if (props()?.view === "child-button") return;
    this.child = props()?.child === true;
    this.target = props();
    const machine = this.child ? this.target.machine : spaces().find(s => s.active)?.machine;
    const where = machine ?? "";
    this.agents = shared(KNOWN)?.[where] ?? [];
    this.handle = cx.focus_handle();
    this.handle.focus();
    if (checking()) return;
    cx.spawn(async cx => {
      try {
        this.agents = await knownAgents({ on: machine });
        setShared(KNOWN, { ...shared(KNOWN), [where]: this.agents });
      }
      catch { this.failed = true; }
      cx.notify();
    });
  }
  startAgent(agent, cx) {
    if (this.launching) return;
    if (!this.child) {
      closeOverlay(props().overlay);
      run("tab.new", { name: agent.name, space: spaces().find(s => s.active)?.id, argv: agent.run });
      return;
    }
    this.launching = true;
    this.error = null;
    cx.notify();
    cx.spawn(async cx => {
      try {
        await launchChild(this.target, agent);
        closeOverlay(this.target.overlay);
      } catch (error) {
        this.error = String(error.message ?? error);
        this.launching = false;
        cx.notify();
      }
    });
  }
  row(id, icon, name, action, hint = "", enabled = true, close = true) {
    const t = theme();
    return h_flex().id(id).h(31).px(9).gap(10).rounded(7).items_center().flex_none()
      .text_color(enabled ? t.foreground : t.dim).when(enabled, el => el.hover(s => s.bg(t.selected)))
      .role("button").accessibility_label(name)
      .on_click((_e, cx) => { if (enabled) { if (close) closeOverlay(props().overlay); action(cx); } })
      .child(icon).child(div().flex_1().child(name)).child(div().text_size(11).text_color(t.dim).child(hint));
  }
  render() {
    if (props()?.view === "context-menu") return super.render();
    const t = theme();
    if (props()?.view === "child-button") {
      const target = resolveChildTarget({ terminal: focused()?.terminal });
      const enabled = Boolean(target);
      return h_flex().size_full().px(8).items_center().bg(t.chrome).border_b(1).border_color(t.border)
        .child(h_flex().id("new-child").h(26).px(8).gap(5).items_center().rounded(6)
          .text_size(12).text_color(enabled ? t.foreground : t.dim)
          .when(enabled, el => el.hover(s => s.bg(t.hover)))
          .role("button").accessibility_label("New child")
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click(() => {
            if (!enabled) return;
            openOverlay({ mod: "my-new-menu", kind: "popup", width: 280, height: 440,
              props: { child: true, ...target } });
          })
          .child(svg("mods/workspace-chrome/plus.svg").size(14)).child("New child"));
    }
    const space = spaces().find(s => s.active);
    const installed = this.agents.filter(a => a.installed);
    const choices = [...installed, ...this.agents.filter(a => !a.installed).slice(0, 2)];
    return v_flex().min_h(0).w_full().h(Math.min(522, 198 + Math.max(1, choices.length) * 31)).bg(t.popover).p(5).text_size(12.8)
      .id("new-menu").track_focus(this.handle)
      .on_key_down((e, cx) => {
        if (e.modifiers.control || e.modifiers.platform || e.modifiers.alt) return;
        const agent = /^[1-9]$/.test(e.key) ? installed[Number(e.key) - 1] : null;
        if (!agent) return;
        this.startAgent(agent, cx);
      })
      .when(!this.child, el => el
        .child(this.row("terminal", svg("icons/shell.svg").size(14), "Terminal", () => run("tab.new", { space: space?.id }), shortcut("tab.new")))
        .child(this.row("vscode", svg("mods/open-vscode/vscode.svg").size(14), "Open in VS Code", () => run("mod.open", { name: "open-vscode" }), shortcut("mod.open:open-vscode"), Boolean(space))))
      .child(div().px(9).pt(8).pb(4).text_size(11).text_color(t.dim).child(this.child ? `New child of ${this.target.parent}` : "Start an agent"))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar()
        .children(choices.map((a, i) => this.row(a.key, a.tint ? svg(a.icon).size(14).text_color(t.foreground) : image(a.icon).size(14), a.name,
          cx => this.startAgent(a, cx), a.installed ? (i < 9 ? String(i + 1) : "") : "not installed", a.installed && !this.launching, false)))
        .when(this.agents.length === 0, el => el.child(div().px(9).py(6).text_color(t.dim).child(this.failed ? "Could not load agents" : "Checking installed agents…"))))
      .when(Boolean(this.launching), el => el.child(div().px(9).py(6).text_color(t.dim).child("Creating child…")))
      .when(Boolean(this.error), el => el.child(div().px(9).py(6).text_color(t.blocked).child(this.error)))
      .when(!this.child, el => el.child(div().h(1).mx(4).my(5).bg(t.border))
        .child(this.row("project", svg("mods/workspace-chrome/folder-plus.svg").size(14), "New project…", () => run("mod.open", { name: "new-project" }), shortcut("mod.open:new-project")))
        .child(this.row("space", div().w(14).child("+"), "New space", () => run("space.new"), shortcut("space.new")))
        .child(this.row("worktree", svg("mods/workspace-chrome/branch.svg").size(14), "New worktree…", () => openOverlay({ mod: "new-worktree", kind: "dialog", width: 560, height: 780, props: { space: space?.id, folder: panes().find(p => p.focused)?.cwd } }), shortcut("mod.open:new-worktree"), Boolean(space)))
        .child(this.row("worktree-open", svg("mods/workspace-chrome/branch.svg").size(14), "Open worktree\u2026", () => openOverlay({ mod: "new-worktree", kind: "dialog", width: 560, height: 780, props: { space: space?.id, folder: panes().find(p => p.focused)?.cwd, mode: "branch" } }), "", Boolean(space))));
  }
}
