// Closes a page the way a person closes the app (its unload handlers run)
// and waits until it is really gone. page.close({ runBeforeUnload: true })
// returns at once, and the clock belongs to the whole browser context: a
// clock.install() right after it also reached the page still closing, and
// failed at random with "Target page, context or browser has been closed".
export async function closePage(page, ms = 5000) {
  if (!page || page.isClosed()) return;
  await page.close({ runBeforeUnload: true });
  for (let t = 0; t < ms && !page.isClosed(); t += 25) await new Promise(r => setTimeout(r, 25));
  if (!page.isClosed()) await page.close();
}
