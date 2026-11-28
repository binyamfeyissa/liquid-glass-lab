/**
 * The 48-entry glacia-native catalogue for the master app home list.
 * Order and slugs match showcase/src/catalogue.ts and
 * apps/docs/data/platform-components.ts (NATIVE_COMPONENTS); the names
 * are the exported component names from packages/native/src/index.ts.
 * Blurbs are one-liners for the home list — the full description lives
 * in the showcase catalogue and on the website component list.
 */
export interface ComponentEntry {
  slug: string;
  name: string;
  blurb: string;
}

export const COMPONENTS: ComponentEntry[] = [
  { slug: "accordion", name: "Accordion", blurb: "Disclosure — stacked sections, one open at a time" },
  { slug: "action-sheet", name: "ActionSheet", blurb: "Choices — bottom sheet of glass pills + Cancel" },
  { slug: "alert", name: "Alert", blurb: "Callout — titled message, tinted by tone" },
  { slug: "alert-dialog", name: "AlertDialog", blurb: "Modal — deliberate confirm, always a cancel path" },
  { slug: "avatar", name: "Avatar", blurb: "People — photo or initials in a glass ring" },
  { slug: "badge", name: "Badge", blurb: "Count — small capsule label or overlay count" },
  { slug: "button", name: "Button", blurb: "Press — glass, filled and ghost, three sizes" },
  { slug: "card", name: "Card", blurb: "Panel — glass content card with header + footer" },
  { slug: "checkbox", name: "Checkbox", blurb: "Choice — checked, mixed and labelled states" },
  { slug: "chip", name: "Chip", blurb: "Filter — selectable tag pill with accent wash" },
  { slug: "collapsible", name: "Collapsible", blurb: "Disclosure — one trigger, content mounts on open" },
  { slug: "context-menu", name: "ContextMenu", blurb: "Menu — long-press trigger, closes on pick" },
  { slug: "dialog", name: "Dialog", blurb: "Modal — closes on backdrop or back gesture" },
  { slug: "dialog-trigger", name: "DialogTrigger", blurb: "Modal — button that owns its dialog" },
  { slug: "dropdown-menu", name: "DropdownMenu", blurb: "Menu — trigger button opening actions" },
  { slug: "field", name: "Field", blurb: "Form — label, control and message stacked" },
  { slug: "glass", name: "Glass", blurb: "Surface — the glass every component is built on" },
  { slug: "glass-backdrop", name: "GlassBackdrop", blurb: "Backdrop — bounded scope for scrolling glass" },
  { slug: "glass-container", name: "GlassContainer", blurb: "Layout — merges close glass into one surface" },
  { slug: "glass-provider", name: "GlassProvider", blurb: "Provider — marks the backdrop glass samples" },
  { slug: "glass-stack", name: "GlassStack", blurb: "Layers — stacked glass refracting below" },
  { slug: "glass-view", name: "GlassView", blurb: "Surface — Glass under the engine's name" },
  { slug: "group", name: "Group", blurb: "Layout — buttons merged into one capsule" },
  { slug: "icon-button", name: "IconButton", blurb: "Press — icon-only glass button" },
  { slug: "input", name: "Input", blurb: "Field — glass capsule text field, focus ring" },
  { slug: "label", name: "Label", blurb: "Form — names a control for screen readers" },
  { slug: "morph-group", name: "MorphGroup", blurb: "Capsules — drag to fuse, spring home" },
  { slug: "popover", name: "Popover", blurb: "Panel — anchored, dismisses on outside press" },
  { slug: "progress", name: "Progress", blurb: "Status — bar, track or ring progress" },
  { slug: "radio-group", name: "RadioGroup", blurb: "Choice — one option from a set" },
  { slug: "scrim", name: "Scrim", blurb: "Blur — edge ramp keeping bars legible" },
  { slug: "segmented-control", name: "SegmentedControl", blurb: "Choice — sliding glass thumb, equal segments" },
  { slug: "select", name: "Select", blurb: "Field — trigger + anchored option list" },
  { slug: "separator", name: "Separator", blurb: "Divider — hairline, horizontal or vertical" },
  { slug: "sheet", name: "Sheet", blurb: "Sheet — bottom sheet, drag to dismiss" },
  { slug: "skeleton", name: "Skeleton", blurb: "Loading — shimmer placeholder, Reduce Motion aware" },
  { slug: "slider", name: "Slider", blurb: "Value — drag, glass-lens thumb on a track" },
  { slug: "stepper", name: "Stepper", blurb: "Value — minus / value / plus capsule" },
  { slug: "switch", name: "Switch", blurb: "Toggle — on/off switch, lens thumb" },
  { slug: "tab-bar", name: "TabBar", blurb: "Navigation — floating glass bottom bar" },
  { slug: "tabs", name: "Tabs", blurb: "Navigation — tabs on a glass rail, lens highlight" },
  { slug: "text", name: "Text", blurb: "Type — the package's themed type scale" },
  { slug: "textarea", name: "Textarea", blurb: "Field — multiline input, height from rows" },
  { slug: "toast", name: "Toast", blurb: "Message — transient glass pill, auto-dismiss" },
  { slug: "toggle", name: "Toggle", blurb: "Press — two-state button, not a checkbox" },
  { slug: "toggle-group", name: "ToggleGroup", blurb: "Press — grouped toggles, single or multi" },
  { slug: "toolbar", name: "Toolbar", blurb: "Bar — title capsule between merged groups" },
  { slug: "tooltip", name: "Tooltip", blurb: "Hint — long-press supplementary hint" },
];
