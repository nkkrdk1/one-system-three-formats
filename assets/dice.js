// Rolls two different constraints and highlights them.
const items = [...document.querySelectorAll('#dice-list li')];
const result = document.getElementById('roll-result');

document.getElementById('roll').addEventListener('click', () => {
  const a = 1 + Math.floor(Math.random() * 6);
  let b;
  do { b = 1 + Math.floor(Math.random() * 6); } while (b === a);
  const picked = [a, b].sort((x, y) => x - y);
  items.forEach((li) => li.classList.toggle('picked', picked.includes(Number(li.dataset.n))));
  const names = picked.map((n) => items[n - 1].querySelector('b').textContent.replace(/\.$/, ''));
  result.textContent = `You rolled ${picked[0]} and ${picked[1]}: ${names.join(' + ')}. Write them on your cover page.`;
});
