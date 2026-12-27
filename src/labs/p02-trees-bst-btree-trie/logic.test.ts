import { describe, expect, it } from 'vitest';
import { simulateTreeChoice } from './logic';

describe('p02-trees-bst-btree-trie logic', () => {
  it('B+Tree dramatically lowers disk reads compared to balanced BST at 1M rows', () => {
    const bst = simulateTreeChoice('balanced_bst', 1_000_000);
    const btree = simulateTreeChoice('btree_db', 1_000_000);
    expect(bst.treeHeight).toBe(20);
    expect(btree.treeHeight).toBe(3);
    expect(btree.diskReads).toBeLessThan(bst.diskReads);
  });

  it('Trie height depends on prefix length rather than corpus size', () => {
    const trie = simulateTreeChoice('trie_prefix', 1_000_000);
    expect(trie.treeHeight).toBe(5);
  });
});
