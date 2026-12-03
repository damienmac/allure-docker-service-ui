// Groups the flat `/projects` map (returned by allure-docker-service, keyed by
// project_id) into a tree by splitting each project_id on TREE_DELIMITER. This
// lets our own project_id convention (e.g. "pluto--historian--PDEV-17") render
// as org -> suite -> branch, while ids without the delimiter (legacy projects
// like "pluto-historian", or manual per-developer projects) fall back to flat
// top-level leaves instead of being grouped or dropped.
export const TREE_DELIMITER = "--";

export const buildProjectTree = (projects) => {
  const root = { children: {}, leaves: [] };

  for (const projectId in projects) {
    const segments = projectId.split(TREE_DELIMITER);
    if (segments.length < 2) {
      root.leaves.push({ type: "leaf", id: projectId, label: projectId });
      continue;
    }

    let node = root;
    let path = "";
    for (let i = 0; i < segments.length - 1; i++) {
      path = path ? `${path}${TREE_DELIMITER}${segments[i]}` : segments[i];
      if (!node.children[path]) {
        node.children[path] = { id: path, label: segments[i], children: {}, leaves: [] };
      }
      node = node.children[path];
    }
    node.leaves.push({
      type: "leaf",
      id: projectId,
      label: segments[segments.length - 1],
    });
  }

  return toNodeArray(root);
};

const toNodeArray = (node) => {
  const groupNodes = Object.values(node.children).map((child) => ({
    type: "group",
    id: child.id,
    label: child.label,
    children: toNodeArray(child),
  }));
  return [...groupNodes, ...node.leaves];
};

export const collectLeafProjectIds = (node) => {
  if (node.type === "leaf") {
    return [node.id];
  }
  return node.children.flatMap(collectLeafProjectIds);
};
