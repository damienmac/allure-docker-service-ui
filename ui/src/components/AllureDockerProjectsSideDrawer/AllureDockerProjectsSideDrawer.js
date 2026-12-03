import React, { useState } from "react";

import { withStyles, MuiThemeProvider } from "@material-ui/core/styles";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import DeleteSweepIcon from "@material-ui/icons/DeleteSweep";
import Divider from "@material-ui/core/Divider";
import Drawer from "@material-ui/core/Drawer";
import IconButton from "@material-ui/core/IconButton";
import ListItemText from "@material-ui/core/ListItemText";
import Typography from "@material-ui/core/Typography";
import ExpandMoreOutlined from "@material-ui/icons/ExpandMore";
import TreeView from "@material-ui/lab/TreeView";
import TreeItem from "@material-ui/lab/TreeItem";

import { Link, withRouter } from "react-router-dom";

import { buildProjectTree, collectLeafProjectIds } from "../../utility/project-tree";
import AllureDockerBulkDeleteProjectsDialog from "../AllureDockerBulkDeleteProjectsDialog/AllureDockerBulkDeleteProjectsDialog";

const drawerWidth = 240;
const styles = (theme) => ({
  drawer: {
    width: drawerWidth,
    flexShrink: 0,
  },
  drawerPaper: {
    width: drawerWidth,
  },
  drawerHeader: {
    display: "flex",
    alignItems: "center",
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
    justifyContent: "flex-end",
  },
  title: {
    display: "block",
    [theme.breakpoints.up("sm")]: {
      display: "none",
    },
  },
  treeRoot: {
    flexGrow: 1,
  },
  groupLabel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  bulkDeleteButton: {
    padding: 2,
  },
});

// A leaf is an actual allure-docker-service project: keep the existing
// click-through-to-report behavior unchanged. A group is a UI-only grouping
// produced by splitting project_id on TREE_DELIMITER (see project-tree.js) --
// it has no project of its own, so it only gets the bulk-delete action.
const renderTreeNodes = (nodes, classes, props, onBulkDeleteRequested) => {
  return nodes.map((node) => {
    if (node.type === "leaf") {
      return (
        <TreeItem
          key={node.id}
          nodeId={node.id}
          label={
            <Link
              to={`/projects/${node.id}`}
              style={{ color: "inherit", textDecoration: "inherit" }}
              onClick={(event) => {
                event.stopPropagation();
                props.selectProject(node.id);
              }}
            >
              <ListItemText primary={node.label} />
            </Link>
          }
        />
      );
    }

    return (
      <TreeItem
        key={node.id}
        nodeId={node.id}
        label={
          <div className={classes.groupLabel}>
            <ListItemText primary={node.label} />
            <IconButton
              className={classes.bulkDeleteButton}
              size="small"
              aria-label={`Delete all projects under ${node.label}`}
              onClick={(event) => {
                event.stopPropagation();
                onBulkDeleteRequested(node);
              }}
            >
              <DeleteSweepIcon fontSize="small" />
            </IconButton>
          </div>
        }
      >
        {renderTreeNodes(node.children, classes, props, onBulkDeleteRequested)}
      </TreeItem>
    );
  });
};

const allureDockerProjectsSideDrawer = (props) => {
  const { classes } = props;
  const [bulkDeleteNode, setBulkDeleteNode] = useState(null);

  const tree = buildProjectTree(props.projects || {});
  const bulkDeleteProjectIds = bulkDeleteNode
    ? collectLeafProjectIds(bulkDeleteNode)
    : [];

  return (
    <Drawer
      className={classes.drawer}
      variant="persistent"
      anchor="left"
      open={props.isSideDrawerOpen}
      classes={{
        paper: classes.drawerPaper,
      }}
    >
      <div className={classes.drawerHeader}>
        <IconButton onClick={props.handleSideDrawerClose}>
          {MuiThemeProvider.direction === "ltr" ? (
            <ChevronLeftIcon />
          ) : (
            <React.Fragment>
              <Typography className={classes.title} variant="subtitle1" noWrap>
                {props.title}
              </Typography>
              <ChevronRightIcon />
            </React.Fragment>
          )}
        </IconButton>
      </div>
      <Divider />
      <TreeView
        className={classes.treeRoot}
        defaultCollapseIcon={<ExpandMoreOutlined />}
        defaultExpandIcon={<ChevronRightIcon />}
      >
        {renderTreeNodes(tree, classes, props, setBulkDeleteNode)}
      </TreeView>
      <AllureDockerBulkDeleteProjectsDialog
        open={Boolean(bulkDeleteNode)}
        groupLabel={bulkDeleteNode ? bulkDeleteNode.label : ""}
        projectIds={bulkDeleteProjectIds}
        handleCloseDialog={() => setBulkDeleteNode(null)}
        setAPIAlert={props.setAPIAlert}
        getProjects={props.getProjects}
      />
    </Drawer>
  );
};

export default withStyles(styles, { withTheme: true })(
  withRouter(allureDockerProjectsSideDrawer)
);
