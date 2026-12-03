(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.VFSelection = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var OPERATIONS = ['replace', 'add', 'subtract'];

  function isFiniteNumber(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function encodePart(value) {
    var s = String(value);
    return s.length + ':' + s;
  }

  function key(objectId, voxel) {
    if (voxel === null || typeof voxel !== 'object') {
      throw new TypeError('voxel must be an object');
    }
    var part = voxel.part;
    if (part === undefined || part === null) {
      throw new TypeError('voxel.part is required');
    }
    return [
      encodePart(objectId),
      encodePart(part),
      encodePart(voxel.x),
      encodePart(voxel.y),
      encodePart(voxel.z)
    ].join('|');
  }

  function combine(current, hits, operation) {
    if (OPERATIONS.indexOf(operation) === -1) {
      throw new Error('unknown operation: ' + String(operation));
    }
    var result = new Set();
    if (operation !== 'replace') {
      for (var c of current) {
        result.add(c);
      }
    }
    if (operation === 'subtract') {
      var removals = new Set();
      for (var h of hits) {
        removals.add(h);
      }
      for (var r of removals) {
        result.delete(r);
      }
    } else {
      for (var add of hits) {
        result.add(add);
      }
    }
    return result;
  }

  function rectContains(point, rect) {
    if (!Array.isArray(rect) || rect.length !== 4) {
      throw new TypeError('rect must be [x0,y0,x1,y1]');
    }
    for (var i = 0; i < 4; i++) {
      if (!isFiniteNumber(rect[i])) {
        throw new TypeError('rect values must be finite numbers');
      }
    }
    if (point === null || point === undefined) {
      return false;
    }
    if (!Array.isArray(point) || point.length !== 2) {
      throw new TypeError('point must be [x,y] or null');
    }
    if (!isFiniteNumber(point[0]) || !isFiniteNumber(point[1])) {
      throw new TypeError('point values must be finite numbers');
    }
    var x0 = Math.min(rect[0], rect[2]);
    var y0 = Math.min(rect[1], rect[3]);
    var x1 = Math.max(rect[0], rect[2]);
    var y1 = Math.max(rect[1], rect[3]);
    return point[0] >= x0 && point[0] <= x1 && point[1] >= y0 && point[1] <= y1;
  }

  function isInteger(v) {
    return isFiniteNumber(v) && Math.floor(v) === v;
  }

  function boxContains(voxel, start, end) {
    if (voxel === null || typeof voxel !== 'object') {
      throw new TypeError('voxel must be an object');
    }
    if (!Array.isArray(start) || start.length !== 3 || !Array.isArray(end) || end.length !== 3) {
      throw new TypeError('start and end must be [x,y,z]');
    }
    for (var i = 0; i < 3; i++) {
      if (!isInteger(start[i]) || !isInteger(end[i])) {
        throw new TypeError('start and end must be finite integers');
      }
    }
    if (!isFiniteNumber(voxel.x) || !isFiniteNumber(voxel.y) || !isFiniteNumber(voxel.z)) {
      throw new TypeError('voxel coordinates must be finite numbers');
    }
    var minX = Math.min(start[0], end[0]);
    var maxX = Math.max(start[0], end[0]);
    var minY = Math.min(start[1], end[1]);
    var maxY = Math.max(start[1], end[1]);
    var minZ = Math.min(start[2], end[2]);
    var maxZ = Math.max(start[2], end[2]);
    return voxel.x >= minX && voxel.x <= maxX &&
      voxel.y >= minY && voxel.y <= maxY &&
      voxel.z >= minZ && voxel.z <= maxZ;
  }

  return {
    key: key,
    combine: combine,
    rectContains: rectContains,
    boxContains: boxContains
  };
}));
