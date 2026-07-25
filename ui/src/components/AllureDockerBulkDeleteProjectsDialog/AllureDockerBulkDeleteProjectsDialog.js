import React, { Component } from "react";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";

import axios from "../../api/axios-allure-docker";
import { redirect, redirectRoot } from "../../utility/navigate";

// Mirrors AllureDockerDeleteProjectDialog's single-project DELETE call, just
// looped over every leaf project_id under the tree node the user picked. The
// backend has no bulk-delete endpoint, so this is client-side automation of
// what a user could already do one project at a time.
class AllureDockerBulkDeleteProjectsDialog extends Component {
  state = { deleting: false };

  deleteAll = () => {
    const projectIds = this.props.projectIds || [];
    const groupLabel = this.props.groupLabel || "";
    this.setState({ deleting: true });

    const deletions = projectIds.map((projectId) =>
      axios
        .delete(`/projects/${projectId}`)
        .then(() => ({ projectId, ok: true }))
        .catch((error) => {
          redirect(error);
          return { projectId, ok: false, error };
        })
    );

    Promise.all(deletions).then((results) => {
      this.setState({ deleting: false });
      this.props.handleCloseDialog();
      const failed = results.filter((r) => !r.ok);
      if (failed.length === 0) {
        this.props.setAPIAlert(
          "success",
          `${results.length} project(s) under ${groupLabel.toUpperCase()} deleted successfully!`,
          true
        );
      } else {
        this.props.setAPIAlert(
          "error",
          `Deleted ${results.length - failed.length}/${results.length} project(s) under ${groupLabel.toUpperCase()} — ${failed.length} failed.`,
          true
        );
      }
      this.props.getProjects();
      redirectRoot();
    });
  };

  render() {
    const projectIds = this.props.projectIds || [];
    const groupLabel = this.props.groupLabel || "";

    return (
      <Dialog
        open={this.props.open}
        onClose={this.props.handleCloseDialog}
        aria-labelledby="bulk-delete-dialog-title"
      >
        <DialogTitle id="bulk-delete-dialog-title">
          Delete {projectIds.length} project(s) under {groupLabel.toUpperCase()}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You will lose reports related to every project listed below. Are
            you sure you want to delete all of them?
          </DialogContentText>
          <List dense>
            {projectIds.map((projectId) => (
              <ListItem key={projectId}>
                <ListItemText primary={projectId} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={this.props.handleCloseDialog}
            color="secondary"
            disabled={this.state.deleting}
          >
            Cancel
          </Button>
          <Button
            onClick={this.deleteAll}
            color="secondary"
            disabled={this.state.deleting}
          >
            {this.state.deleting ? "Deleting..." : "Delete All"}
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
}

export default AllureDockerBulkDeleteProjectsDialog;
