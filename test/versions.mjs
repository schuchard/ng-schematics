const versions = {
  21: { angular: '21.2.28', devkit: '21.2.34', typescript: '5.9.3' },
  22: { angular: '22.3.4', devkit: '22.3.2', typescript: '6.0.3' },
};

export function versionsFor(major) {
  if (!Object.hasOwn(versions, major)) throw new Error('Choose Angular 21 or 22');
  return versions[major];
}
