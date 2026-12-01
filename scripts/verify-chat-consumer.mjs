/** Browser acceptance against an independently installed tarball consumer. */
export async function verifyChatConsumer(page, expect) {
  const session = page.getByRole('region', { name: 'Installed chat session', exact: true });
  const editor = session.getByRole('textbox', { name: 'Session message', exact: true });
  const send = session.getByRole('button', { name: 'Send', exact: true });
  const log = session.getByRole('log');
  const picker = session.getByTestId('model-picker-trigger');

  await expect(send).toBeDisabled();
  await picker.press('ArrowDown');
  await page.getByTestId('model-picker-option-reasoning').click();
  const effort = page.getByRole('slider', { name: 'Thinking effort', exact: true });
  await effort.press('End');
  await expect(session.getByTestId('installed-chat-settings')).toHaveText('reasoning / high');
  await expect(session.getByTestId('installed-effort-save')).toHaveText('1 / saved');
  await page.keyboard.press('Escape');
  await expect(effort).toBeHidden();
  await expect(picker).toBeFocused();
  await session.getByRole('button', { name: 'Fail effort save', exact: true }).click();
  await picker.click();
  await page.getByTestId('model-picker-option-reasoning').click();
  await effort.press('Home');
  await expect(session.getByTestId('installed-effort-save')).toHaveText('2 / failed');
  await expect(effort).toHaveAttribute('aria-valuetext', 'High');
  await expect(session.getByTestId('installed-chat-settings')).toHaveText('reasoning / high');
  await page.keyboard.press('Escape');

  await editor.fill('Review the attachment');
  await session.locator('input[type="file"]').setInputFiles({ name: 'report.txt', mimeType: 'text/plain', buffer: Buffer.from('Package acceptance') });
  await expect(send).toBeDisabled();
  await editor.press('Enter');
  await expect(log).not.toContainText('Review the attachment');
  await session.getByRole('button', { name: 'Fail upload', exact: true }).click();
  await expect(send).toBeDisabled();
  await session.getByRole('button', { name: 'Retry attachment', exact: true }).click();
  await expect(session.getByRole('button', { name: 'Retry attachment', exact: true })).toHaveCount(0);
  await expect(session.locator('[data-attachment-status="uploading"]')).toHaveCount(1);
  await expect(send).toBeDisabled();
  await session.getByRole('button', { name: 'Complete upload', exact: true }).click();
  await expect(send).toBeEnabled();
  await editor.press('Shift+Enter');
  await expect(log).not.toContainText('Review the attachment');
  await editor.press('Enter');
  await expect(log).toContainText('Review the attachment');
  await expect(log).toContainText('report.txt');
  await expect(editor).toHaveText('');
  await expect(picker).toBeDisabled();

  await editor.fill('Draft while receiving');
  await editor.press('Enter');
  await expect(log).not.toContainText('Draft while receiving');
  await session.getByRole('button', { name: 'Stream response', exact: true }).click();
  await expect(log).toContainText('Receiving the response…');
  await session.getByRole('button', { name: 'Stop generating', exact: true }).click();
  await expect(log).toContainText('Response stopped.');
  await expect(editor).toHaveText('Draft while receiving');
  await editor.press('Enter');
  await session.getByRole('button', { name: 'Fail response', exact: true }).click();
  await expect(log).toContainText('Connection lost. Retry the response.');
  await session.getByRole('button', { name: 'Retry response', exact: true }).click();
  await expect(log).toContainText('Retrying the response…');
  await session.getByRole('button', { name: 'Complete response', exact: true }).click();
  await expect(log).toContainText('Response complete.');

  await session.locator('input[type="file"]').setInputFiles({ name: 'only-file.txt', mimeType: 'text/plain', buffer: Buffer.from('Attachment-only message') });
  await session.getByRole('button', { name: 'Complete upload', exact: true }).click();
  await send.click();
  await expect(log).toContainText('only-file.txt');
  await session.getByRole('button', { name: 'Complete response', exact: true }).click();
  await session.locator('input[type="file"]').setInputFiles({ name: 'read-only.txt', mimeType: 'text/plain', buffer: Buffer.from('Read-only attachment') });
  await session.getByRole('button', { name: 'Fail upload', exact: true }).click();
  await session.getByRole('button', { name: 'Read only', exact: true }).click();
  await expect(editor).toHaveAttribute('contenteditable', 'false');
  await expect(send).toBeDisabled();
  await expect(picker).toBeDisabled();
  await expect(session.locator('input[type="file"]')).toBeDisabled();
  await expect(session.getByRole('button', { name: 'Remove attachment', exact: true })).toHaveCount(0);
  await expect(session.getByRole('button', { name: 'Retry attachment', exact: true })).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await session.scrollIntoViewIfNeeded();
  const fits = await session.evaluate(node => node.scrollWidth <= node.clientWidth + 1);
  expect(fits, 'Installed chat fits a narrow viewport').toBe(true);
}
