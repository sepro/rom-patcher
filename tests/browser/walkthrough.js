// Clicks through the built site like a visitor would. Run `npm run build` first.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createFakeDixie, createFakeJurassicPark } from '../fakeHacks.js';
import { createFakeRom, sha1 } from '../fakeRoms.js';
import { startFakeSite } from './fakeSite.js';

const readJson = (path) => JSON.parse(readFileSync(new URL(`../../patches/${path}`, import.meta.url)));
const screenshotFolder = process.env.SCREENSHOTS;
if (screenshotFolder) mkdirSync(screenshotFolder, { recursive: true });

const realDixie = readJson('dkl-dixie-release/data/manifest.json');
const realPark = readJson('jurassic-park-dx/release.json');
const dixieChecksums = ({ inputs, output_sha1 }) => [inputs.dkl1.sha1, inputs.dkl2.sha1, output_sha1];
const parkChecksums = ({ source, target }) => [source.sha1, target.sha1];

function prepareHacks(dixie = createFakeDixie()) {
  const park = createFakeJurassicPark();
  dixie.realChecksums = dixieChecksums(realDixie);
  dixie.fakeChecksums = dixieChecksums(dixie.manifest);
  park.realChecksums = parkChecksums(realPark);
  park.fakeChecksums = parkChecksums(park.manifest);
  return { dixie, park };
}

const asFile = (name, bytes) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(bytes) });
const browser = await chromium.launch();

async function openSite({ dixie, park }, hash = '', viewport = { width: 1280, height: 900 }) {
  const site = await startFakeSite([dixie, park]);
  const page = await browser.newPage({ viewport });
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('request', (request) => {
    if (!/^(blob:|data:)/.test(request.url()) && !request.url().startsWith(site.url)) {
      problems.push(`Request to another site: ${request.url()}`);
    }
  });
  await page.goto(site.url + hash);
  await page.evaluate(() => document.fonts.ready);
  return {
    page,
    capture: async (name) => {
      if (screenshotFolder) await page.screenshot({ path: `${screenshotFolder}/${name}.png`, fullPage: true });
    },
    finish: async () => {
      assert.deepEqual(problems, []);
      await page.close();
      site.close();
    }
  };
}

async function downloadedChecksum(page, fileName) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: `Download ${fileName}` }).click()
  ]);
  assert.equal(download.suggestedFilename(), fileName);
  return sha1(readFileSync(await download.path()));
}

const journeys = {
  async 'Jurassic Park DX: wrong file, right file, build, download'() {
    const hacks = prepareHacks();
    const { page, capture, finish } = await openSite(hacks, '#jurassic-park');
    await capture('park-start');
    assert.ok(await page.getByRole('button', { name: 'Finish step 2 first' }).isDisabled());

    await page.getByLabel('Jurassic Park (USA)').setInputFiles(asFile('tetris.gb', createFakeRom({ title: 'TETRIS' })));
    await page.getByRole('alert').getByText('This isn’t the Jurassic Park (USA) ROM we need').waitFor();
    await capture('park-rejected');

    await page.getByLabel('Choose another file').setInputFiles(asFile('park.gb', hacks.park.roms.jurassicPark));
    await page.getByText('✓ park.gb verified').waitFor();
    await page.getByRole('button', { name: 'Build my ROM' }).click();
    assert.equal(await page.getByRole('dialog').count(), 0);
    await page.getByText('✓ Verified: identical to the released build').waitFor({ timeout: 40_000 });
    await capture('park-done');
    assert.equal(await downloadedChecksum(page, 'Jurassic Park DX.gbc'), sha1(hacks.park.target));
    await finish();
  },

  async 'Dixie Edition: swapped files are sorted out, the build survives switching hacks'() {
    const hacks = prepareHacks();
    const { page, capture, finish } = await openSite(hacks);
    await capture('dixie-start');

    await page.getByLabel('Donkey Kong Land', { exact: false }).first().setInputFiles(asFile('second.gb', hacks.dixie.roms.dkl2));
    await page.getByText('We put this one in the right slot for you.').waitFor();
    await page.locator('[data-rom-slot=dkl1] input').setInputFiles(asFile('first.gb', hacks.dixie.roms.dkl1));
    await page.getByText('✓ first.gb verified').waitFor();
    await capture('dixie-ready');

    await page.getByRole('button', { name: 'Build my ROM' }).click();
    const waitDialog = page.getByRole('dialog', { name: 'Hang on, this takes 5 to 10 minutes' });
    await waitDialog.getByText('Leave this browser tab open').waitFor();
    assert.ok(await waitDialog.getByRole('progressbar').isVisible());
    assert.equal(await page.title(), 'Building… Dixie Edition | ROM Patcher');
    await capture('dixie-wait-dialog');
    await waitDialog.getByRole('button', { name: 'OK, I’ll wait' }).click();
    await waitDialog.waitFor({ state: 'detached' });
    assert.ok(await page.getByRole('progressbar').isVisible());
    await page.getByRole('link', { name: 'Jurassic Park DX' }).click();
    await page.getByRole('heading', { name: 'A tour of the park' }).waitFor();
    await page.getByRole('link', { name: 'Dixie Edition' }).click();
    await page.getByText('✓ Verified: identical to the released build').waitFor({ timeout: 40_000 });
    assert.equal(await page.title(), '✓ Ready: Dixie Edition | ROM Patcher');
    assert.equal(await downloadedChecksum(page, 'dkl1_dixie.gb'), sha1(hacks.dixie.target));

    await page.getByRole('button', { name: 'Start over' }).click();
    assert.equal(await page.getByText('Drop the .gb file here').count(), 2);
    await finish();
  },

  async 'Dixie Edition: both files dropped anywhere on the page'() {
    const hacks = prepareHacks();
    const { page, finish } = await openSite(hacks);
    const dataTransfer = await page.evaluateHandle(
      (roms) => {
        const transfer = new DataTransfer();
        for (const [name, bytes] of roms) transfer.items.add(new File([new Uint8Array(bytes)], name));
        return transfer;
      },
      [['b.gb', [...hacks.dixie.roms.dkl2]], ['a.gb', [...hacks.dixie.roms.dkl1]]]
    );
    await page.dispatchEvent('footer', 'dragover', { dataTransfer });
    assert.equal(await page.locator('.drop-target').count(), 2);
    await page.dispatchEvent('footer', 'drop', { dataTransfer });
    await page.getByRole('button', { name: 'Build my ROM' }).waitFor();
    assert.ok(await page.locator('[data-rom-slot=dkl1]').getByText('✓ a.gb verified').isVisible());

    await page.getByRole('button', { name: 'Build my ROM' }).click();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert.ok(await page.getByRole('button', { name: 'Build my ROM' }).isVisible());

    await page.getByRole('button', { name: 'Build my ROM' }).click();
    await page.getByRole('button', { name: 'Cancel the build' }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    assert.ok(await page.getByRole('button', { name: 'Build my ROM' }).isVisible());
    await finish();
  },

  async 'A failed build explains itself and offers no download'() {
    const hacks = prepareHacks(createFakeDixie({ failingGenerator: 'tools/dixie/compose_pop.py' }));
    const { page, capture, finish } = await openSite(hacks);
    await page.locator('[data-rom-slot=dkl1] input').setInputFiles([
      asFile('a.gb', hacks.dixie.roms.dkl1),
      asFile('b.gb', hacks.dixie.roms.dkl2)
    ]);
    await page.getByRole('button', { name: 'Build my ROM' }).click();
    await page.getByRole('alert').getByText('The build didn’t work').waitFor({ timeout: 40_000 });
    assert.equal(await page.title(), '✕ Failed: Dixie Edition | ROM Patcher');
    assert.equal(await page.getByRole('button', { name: /Download/ }).count(), 0);
    await page.getByText('Technical details').click();
    assert.match(await page.locator('pre').innerText(), /out of space/);
    await capture('dixie-failed');
    await finish();
  },

  async 'Both pages fit on a phone'() {
    for (const hash of ['#dixie', '#jurassic-park']) {
      const { page, capture, finish } = await openSite(prepareHacks(), hash, { width: 360, height: 740 });
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(pageWidth <= 360, `${hash} is ${pageWidth}px wide`);
      await page.evaluate(() => document.querySelectorAll('img').forEach((image) => (image.loading = 'eager')));
      await page.waitForLoadState('networkidle');
      await capture(`phone-${hash.slice(1)}`);
      await finish();
    }
  }
};

const results = await Promise.allSettled(Object.values(journeys).map((journey) => journey()));
Object.keys(journeys).forEach((name, index) => {
  const { status, reason } = results[index];
  console.log(status === 'fulfilled' ? `✓ ${name}` : `✕ ${name}\n${reason.stack}`);
});
await browser.close();
process.exit(results.every(({ status }) => status === 'fulfilled') ? 0 : 1);
