// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { html, render } from "lit";
import { actionHandler, normalizeActionConfig, type ActionHandlerOptions } from "./action-handler";

/** Render one element carrying the directive and collect the actions it fires. */
function mount(options: ActionHandlerOptions) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const actions: string[] = [];
  render(
    html`<div
      ${actionHandler(options)}
      @action=${(ev: CustomEvent) => actions.push(ev.detail.action)}
    ></div>`,
    container,
  );
  return { element: container.firstElementChild as HTMLElement, actions };
}

const press = (element: Element) => element.dispatchEvent(new MouseEvent("mousedown"));
const release = (element: Element) => {
  element.dispatchEvent(new MouseEvent("mouseup"));
  element.dispatchEvent(new MouseEvent("click"));
};

describe("actionHandler", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("fires tap immediately when no other gesture is configured", () => {
    const { element, actions } = mount({});
    press(element);
    release(element);
    expect(actions).toEqual(["tap"]);
  });

  it("fires hold after the press is held, and not a tap as well", () => {
    const { element, actions } = mount({ hasHold: true });
    press(element);
    vi.advanceTimersByTime(600);
    expect(actions).toEqual(["hold"]);
    release(element);
    expect(actions).toEqual(["hold"]);
  });

  it("fires tap when the press is released before the hold delay", () => {
    const { element, actions } = mount({ hasHold: true });
    press(element);
    vi.advanceTimersByTime(200);
    release(element);
    expect(actions).toEqual(["tap"]);
  });

  it("waits before reporting a tap when a double tap is configured", () => {
    const { element, actions } = mount({ hasDoubleClick: true });
    press(element);
    release(element);
    expect(actions).toEqual([]);
    vi.advanceTimersByTime(300);
    expect(actions).toEqual(["tap"]);
  });

  it("reports a double tap for two quick clicks", () => {
    const { element, actions } = mount({ hasDoubleClick: true });
    press(element);
    release(element);
    vi.advanceTimersByTime(100);
    press(element);
    release(element);
    vi.advanceTimersByTime(300);
    expect(actions).toEqual(["double_tap"]);
  });

  it("stays silent when disabled", () => {
    const { element, actions } = mount({ disabled: true });
    press(element);
    release(element);
    vi.advanceTimersByTime(1000);
    expect(actions).toEqual([]);
  });
});

describe("normalizeActionConfig", () => {
  it("translates perform-action to call-service, keeping target and confirmation", () => {
    const out = normalizeActionConfig({
      action: "perform-action",
      perform_action: "light.toggle",
      target: { entity_id: "light.x" },
      data: { brightness: 5 },
      confirmation: true,
    } as never) as unknown as Record<string, unknown>;
    expect(out).toMatchObject({
      action: "call-service",
      service: "light.toggle",
      service_data: { brightness: 5 },
      target: { entity_id: "light.x" },
      confirmation: true,
    });
    expect(out.perform_action).toBeUndefined();
  });

  it("leaves call-service untouched and warns about unknown actions", () => {
    const cs = { action: "call-service", service: "a.b" };
    expect(normalizeActionConfig(cs as never)).toBe(cs);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    normalizeActionConfig({ action: "assist" } as never);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
