'use strict';

const assert = require('assert');
const VFSelection = require('../ui/voxel-selection.js');

// 标识隔离
assert.strictEqual(VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 3 }),
  VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 3 }));
assert.notStrictEqual(VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 3 }),
  VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 4 }));
assert.notStrictEqual(VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 3 }),
  VFSelection.key('a', { part: 'c', x: 1, y: 2, z: 3 }));
assert.notStrictEqual(VFSelection.key('a', { part: 'b', x: 1, y: 2, z: 3 }),
  VFSelection.key('z', { part: 'b', x: 1, y: 2, z: 3 }));
// 含标点标识不碰撞
assert.notStrictEqual(VFSelection.key('a|b', { part: 'c', x: 1, y: 2, z: 3 }),
  VFSelection.key('a', { part: 'b|c', x: 1, y: 2, z: 3 }));
assert.notStrictEqual(VFSelection.key('a:1', { part: 'b', x: 1, y: 2, z: 3 }),
  VFSelection.key('a', { part: '1:b', x: 1, y: 2, z: 3 }));
assert.notStrictEqual(VFSelection.key('x|1:y', { part: 'p', x: 1, y: 2, z: 3 }),
  VFSelection.key('x', { part: '1:y|p', x: 1, y: 2, z: 3 }));

// combine 与未知 operation
assert.throws(() => VFSelection.combine(new Set(), new Set(), 'union'), /unknown operation/);
const currentSet = new Set(['a', 'b', 'c']);
const hitsSet = new Set(['c', 'd']);
const curArr = Array.from(currentSet);
const hitsArr = Array.from(hitsSet);
assert.deepStrictEqual(Array.from(VFSelection.combine(currentSet, hitsSet, 'replace')).sort(), ['c', 'd']);
assert.deepStrictEqual(Array.from(VFSelection.combine(currentSet, hitsSet, 'add')).sort(), ['a', 'b', 'c', 'd']);
assert.deepStrictEqual(Array.from(VFSelection.combine(currentSet, hitsSet, 'subtract')).sort(), ['a', 'b']);
// 输入集合不被修改
assert.deepStrictEqual(Array.from(currentSet), curArr);
assert.deepStrictEqual(Array.from(hitsSet), hitsArr);
// 返回新 Set
const added = VFSelection.combine(currentSet, hitsSet, 'add');
assert.ok(added !== currentSet);
added.add('zzz');
assert.ok(!currentSet.has('zzz'));

// 矩形双向及边界
assert.strictEqual(VFSelection.rectContains([0, 0], [5, 5, 0, 0]), true);
assert.strictEqual(VFSelection.rectContains([5, 0], [0, 0, 5, 5]), true);
assert.strictEqual(VFSelection.rectContains([0, 5], [0, 0, 5, 5]), true);
assert.strictEqual(VFSelection.rectContains([2, 2], [5, 5, 0, 0]), true);
assert.strictEqual(VFSelection.rectContains([6, 2], [0, 0, 5, 5]), false);
assert.strictEqual(VFSelection.rectContains([2, -1], [5, 5, 0, 0]), false);
// 无效投影
assert.strictEqual(VFSelection.rectContains(null, [0, 0, 5, 5]), false);
assert.throws(() => VFSelection.rectContains([0, 0], [0, 0, Infinity, 5]), /finite/);
assert.throws(() => VFSelection.rectContains([NaN, 0], [0, 0, 5, 5]), /finite/);

// 三维盒双向及边界
assert.strictEqual(VFSelection.boxContains({ x: 0, y: 0, z: 0 }, [2, 2, 2], [0, 0, 0]), true);
assert.strictEqual(VFSelection.boxContains({ x: 1, y: 1, z: 1 }, [2, 2, 2], [0, 0, 0]), true);
assert.strictEqual(VFSelection.boxContains({ x: 2, y: 0, z: 1 }, [0, 0, 0], [2, 2, 2]), true);
assert.strictEqual(VFSelection.boxContains({ x: 3, y: 1, z: 1 }, [2, 2, 2], [0, 0, 0]), false);
assert.strictEqual(VFSelection.boxContains({ x: 1, y: -1, z: 1 }, [0, 0, 0], [2, 2, 2]), false);
assert.throws(() => VFSelection.boxContains({ x: 0, y: 0, z: 0 }, [0, 0, 0], [NaN, 2, 2]), /finite/);
assert.throws(() => VFSelection.boxContains({ x: 0, y: 0, z: 0 }, [0, 0, 0], [1.5, 2, 2]), /finite/);

console.log('voxel-selection tests passed');
