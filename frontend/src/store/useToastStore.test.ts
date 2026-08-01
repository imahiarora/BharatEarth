import { afterEach, describe, expect, it } from "vitest";
import { useToastStore } from "@/store/useToastStore";

afterEach(() => {
  useToastStore.getState().clear();
});

describe("useToastStore", () => {
  it("pushes a toast with a generated id", () => {
    const id = useToastStore.getState().push("Saved", "success");
    const { toasts } = useToastStore.getState();

    expect(toasts).toHaveLength(1);
    expect(toasts[0].id).toBe(id);
    expect(toasts[0].title).toBe("Saved");
    expect(toasts[0].variant).toBe("success");
  });

  it("dismisses a toast by id", () => {
    const id = useToastStore.getState().push("Will be dismissed");
    useToastStore.getState().dismiss(id);

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it("clears all toasts", () => {
    useToastStore.getState().push("One");
    useToastStore.getState().push("Two");
    useToastStore.getState().clear();

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
