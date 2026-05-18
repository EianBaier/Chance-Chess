export function createRulesPanel(): HTMLElement {
  const panel = document.createElement('details');
  panel.className = 'rules-panel';

  const summary = document.createElement('summary');
  summary.className = 'rules-panel-summary';
  summary.textContent = 'Rules';

  const body = document.createElement('div');
  body.className = 'rules-panel-body';

  const sections: { title: string; items: string[] }[] = [
    {
      title: 'Basics',
      items: [
        'Standard chess — two players, hotseat (White then Black).',
        'Click a piece, then click a highlighted square to move.',
        'You cannot move into or leave your king in check.',
      ],
    },
    {
      title: 'Captures (dice)',
      items: [
        'Moving onto an enemy square starts a dice battle.',
        'Each side rolls d6 dice; sums are compared.',
        'Attacker gets +1 to their total.',
        'Capture succeeds only if attacker total is higher.',
        'Failed capture: your piece stays put and your turn ends.',
        'King attacking always wins (defender still rolls).',
      ],
    },
    {
      title: 'Dice per piece',
      items: [
        'Pawn: 1 die',
        'Knight, Bishop, Rook: 2 dice',
        'Queen: 3 dice',
      ],
    },
    {
      title: 'Game end',
      items: [
        'Checkmate — opponent has no legal moves while in check.',
        'Stalemate — no legal moves and not in check (draw).',
        'Pawns promote to a queen on the back rank.',
      ],
    },
    {
      title: 'Not in this version',
      items: ['Castling', 'En passant', 'Choosing promotion piece'],
    },
  ];

  for (const section of sections) {
    const heading = document.createElement('h3');
    heading.className = 'rules-section-title';
    heading.textContent = section.title;

    const list = document.createElement('ul');
    list.className = 'rules-list';
    for (const item of section.items) {
      const li = document.createElement('li');
      li.textContent = item;
      list.append(li);
    }

    body.append(heading, list);
  }

  panel.append(summary, body);
  return panel;
}
