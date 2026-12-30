const {
  createOrUpdate,
  determineProject,
  updateWorkspaceInTree,
} = require('@schuchard/schematics-core');

exports.default =
  ({ prefix, project }) =>
  async (tree) => {
    const { projectName, projectSourceRoot } = await determineProject(tree, project);
    createOrUpdate(tree, `${projectSourceRoot}/example.txt`, prefix);
    return updateWorkspaceInTree((workspace) => {
      workspace.projects[projectName].prefix = prefix;
      return workspace;
    });
  };
