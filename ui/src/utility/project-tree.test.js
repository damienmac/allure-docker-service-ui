import { buildProjectTree, collectLeafProjectIds } from "./project-tree";

describe("buildProjectTree", () => {
  it("groups delimited project ids into nested org/suite/branch nodes", () => {
    const tree = buildProjectTree({
      "pluto--historian--PDEV-17": {},
      "pluto--historian--main": {},
      "pluto--api--PDEV-99": {},
    });

    expect(tree).toHaveLength(1);
    const pluto = tree[0];
    expect(pluto).toMatchObject({ type: "group", id: "pluto", label: "pluto" });
    expect(pluto.children.map((c) => c.label).sort()).toEqual(["api", "historian"]);

    const historian = pluto.children.find((c) => c.label === "historian");
    expect(historian.children.map((c) => c.id).sort()).toEqual([
      "pluto--historian--PDEV-17",
      "pluto--historian--main",
    ]);
  });

  it("falls back to a flat leaf for ids without the delimiter", () => {
    const tree = buildProjectTree({
      "pluto-historian": {},
      "damien-macielinski-historian": {},
    });

    expect(tree).toEqual([
      { type: "leaf", id: "pluto-historian", label: "pluto-historian" },
      {
        type: "leaf",
        id: "damien-macielinski-historian",
        label: "damien-macielinski-historian",
      },
    ]);
  });

  it("mixes grouped and flat-fallback ids without dropping either", () => {
    const tree = buildProjectTree({
      "pluto--historian--PDEV-17": {},
      "pluto-historian": {},
    });

    expect(tree).toHaveLength(2);
    expect(tree.some((n) => n.type === "group" && n.id === "pluto")).toBe(true);
    expect(tree.some((n) => n.type === "leaf" && n.id === "pluto-historian")).toBe(true);
  });

  it("returns an empty tree for no projects", () => {
    expect(buildProjectTree({})).toEqual([]);
  });
});

describe("collectLeafProjectIds", () => {
  it("collects every leaf id under a group node", () => {
    const tree = buildProjectTree({
      "pluto--historian--PDEV-17": {},
      "pluto--historian--main": {},
      "pluto--api--PDEV-99": {},
    });
    const pluto = tree.find((n) => n.id === "pluto");

    expect(collectLeafProjectIds(pluto).sort()).toEqual([
      "pluto--api--PDEV-99",
      "pluto--historian--PDEV-17",
      "pluto--historian--main",
    ]);
  });

  it("returns a single-element array for a leaf node", () => {
    const leaf = { type: "leaf", id: "pluto-historian", label: "pluto-historian" };
    expect(collectLeafProjectIds(leaf)).toEqual(["pluto-historian"]);
  });
});
