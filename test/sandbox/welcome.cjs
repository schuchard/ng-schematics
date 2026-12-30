const {
  createOrUpdate,
  determineProject,
  updateWorkspaceInTree,
} = require('@schuchard/schematics-core');

exports.default = () => async (tree) => {
  const { projectName, projectSourceRoot } = await determineProject(tree);
  const template = `${projectSourceRoot}/app/app.html`;
  const button = `<button (click)="title.set('developer')">Welcome back</button>`;
  createOrUpdate(tree, template, `${button}\n${tree.readText(template)}`);
  return updateWorkspaceInTree((workspace) => {
    workspace.projects[projectName].prefix = 'demo';
    return workspace;
  });
};
