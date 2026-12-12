import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePointerVelocity,
  projectMomentum,
  resolveSheetDismissal,
  rubberband,
} from './applePhysics';

test('projectMomentum projects resting offset proportionally to release velocity', () => {
  assert.equal(projectMomentum(0), 0);
  const forward = projectMomentum(1000, 0.998);
  assert.ok(forward > 490 && forward < 505, `expected ~499, got ${forward}`);
  const reverse = projectMomentum(-1000, 0.998);
  assert.equal(Math.round(reverse), -Math.round(forward));
});

test('rubberband applies progressive resistance and never exceeds dimension asymptote', () => {
  assert.equal(rubberband(0, 400), 0);
  const small = Math.abs(rubberband(-20, 400));
  const large = Math.abs(rubberband(-600, 400));
  assert.ok(small < 20 && small > 9);
  assert.ok(large < 400, 'rubberband must stay below container dimension');
  assert.ok(rubberband(-50, 400) < 0, 'preserves negative drag direction');
});

test('resolveSheetDismissal dismisses on fast downward flick or past threshold, cancels on upward flick', () => {
  // Fast downward flick from small drag offset -> projected point crosses dismiss line
  assert.equal(resolveSheetDismissal(45, 1400, 520), true);
  // Slow short drag -> snaps back
  assert.equal(resolveSheetDismissal(45, 100, 520), false);
  // Dragged deep past 42% -> dismisses even at zero velocity
  assert.equal(resolveSheetDismissal(240, 0, 520), true);
  // Upward flick cancels dismissal even when dragged partway
  assert.equal(resolveSheetDismissal(180, -600, 520), false);
});

test('computePointerVelocity calculates px/s from recent pointer history', () => {
  assert.equal(computePointerVelocity([]), 0);
  assert.equal(computePointerVelocity([{ y: 100, t: 1000 }]), 0);
  const v = computePointerVelocity([
    { y: 100, t: 1000 },
    { y: 140, t: 1040 },
    { y: 180, t: 1080 },
  ]);
  assert.equal(Math.round(v), 1000);
});
