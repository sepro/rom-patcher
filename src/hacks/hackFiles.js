// Files the Python patchers need, taken straight from the submodules so that
// updating a submodule is all it takes to publish a new version of a hack.
const dixieFiles = import.meta.glob(
  [
    '/patches/dkl-dixie-release/build_dixie.py',
    '/patches/dkl-dixie-release/data/*',
    '/patches/dkl-dixie-release/tools/**/*.py'
  ],
  { query: '?url', import: 'default', eager: true }
);

const jurassicParkFiles = import.meta.glob(
  ['/patches/jurassic-park-dx/patch.py', '/patches/jurassic-park-dx/release.json', '/patches/jurassic-park-dx/*.bps'],
  { query: '?url', import: 'default', eager: true }
);

export const hackFileUrls = {
  dixie: relativeTo('/patches/dkl-dixie-release/', dixieFiles),
  'jurassic-park': relativeTo('/patches/jurassic-park-dx/', jurassicParkFiles)
};

function relativeTo(folder, files) {
  return Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(folder.length), url]));
}
