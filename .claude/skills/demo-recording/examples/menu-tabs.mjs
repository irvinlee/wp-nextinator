export default {
  async prepare({ page }) {
    await page.goto('http://localhost:8082/our-menu/');
  },

  async run({ page, title, caption, scrollTo, pause }) {
    await title('Our menu', 'A WordPress page built with Elementor');
    await caption('The page opens with an intro, a list and a button.');

    await scrollTo(page.getByRole('heading', { name: 'What we bake each day' }));
    await caption('Further down, tabs show what is baked each day.');
    await page.getByRole('tab', { name: 'Pastries' }).click();
    await page.getByText('Croissants, cardamom buns').waitFor();
    await caption('Clicking a tab changes the text below it.');
    await page.getByRole('tab', { name: 'Drinks' }).click();
    await pause(1500);
  },
};
