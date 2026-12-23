import dixieManifest from '../../patches/dkl-dixie-release/data/manifest.json';
import dixieTitle from '../../patches/dkl-dixie-release/docs/screenshots/title.png';
import jurassicParkRelease from '../../patches/jurassic-park-dx/release.json';
import jurassicParkLogo from '../../patches/jurassic-park-dx/docs/01_title_logo.png';

const HALF_MEGABYTE = 512 * 1024;

export const dixieEdition = {
  id: 'dixie',
  name: 'Dixie Edition',
  version: dixieManifest.version,
  thumbnail: dixieTitle,
  thumbnailIsGreyscale: true,
  requirement: 'Needs two ROMs',
  legalNote: 'You need legally obtained ROMs of both games. Dixie comes from the second one.',
  roms: [
    { id: 'dkl1', name: 'Donkey Kong Land', size: HALF_MEGABYTE, sha1: dixieManifest.inputs.dkl1.sha1 },
    { id: 'dkl2', name: 'Donkey Kong Land 2', size: HALF_MEGABYTE, sha1: dixieManifest.inputs.dkl2.sha1 }
  ],
  output: { fileName: 'dkl1_dixie.gb', size: HALF_MEGABYTE, sha1: dixieManifest.output_sha1 },
  // Shown in a dialog while building, leave it out for hacks that build in seconds
  longBuildDuration: '5 to 10 minutes',
  buildNote: 'Building takes 5 to 10 minutes. We then compare the result with the released build before you can save it.',
  playNote: 'Play it in any Game Boy emulator or on a flash cart.',
  disclaimer:
    'Fan project, not affiliated with Nintendo, Rare or other rights holders. No game data is included. Use ROMs dumped from cartridges you own, and please don’t share the built ROM.'
};

export const jurassicParkDx = {
  id: 'jurassic-park',
  name: 'Jurassic Park DX',
  version: jurassicParkRelease.version,
  thumbnail: jurassicParkLogo,
  thumbnailIsGreyscale: false,
  requirement: 'Needs one ROM',
  legalNote: 'You need a legally obtained, unmodified ROM of the USA version.',
  roms: [
    {
      id: 'jurassicPark',
      name: jurassicParkRelease.source.name,
      size: jurassicParkRelease.source.size,
      sha1: jurassicParkRelease.source.sha1
    }
  ],
  output: {
    fileName: jurassicParkRelease.output,
    size: jurassicParkRelease.target.size,
    sha1: jurassicParkRelease.target.sha1
  },
  buildNote: 'We apply the patch, then compare the result with the released build before you can save it.',
  playNote: 'In colour on Game Boy Color and Advance. In the original four shades on the first Game Boy.',
  disclaimer:
    'Fan project, not affiliated with Ocean, Universal, Amblin or Nintendo. No game data is included. Use a ROM dumped from a cartridge you own, and please don’t share the patched ROM.'
};

export const hacks = [dixieEdition, jurassicParkDx];
