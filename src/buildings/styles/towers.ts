// @ts-nocheck
import { copingOf, drawGlasstower, makeTower } from './tower-tops.ts';

export const style = {
  name: 'GlassTower',
  also: ['MidcenturyOffice', 'Modern'],
  plan(notes) {
    const tower = (notes.own.tower = makeTower(notes));
    const { skin } = tower.look;
    notes.wall = skin.end;
    notes.frame = tower.look.lobby.metal;
    notes.trim = skin.end;
    notes.crown = tower.parapet;
    notes.cornice = false;
    notes.fireEscape = false;
    notes.waterTank = false;
    if (notes.foot > 1 || tower.look.lobby.kind !== 'colonnade') {
      notes.own.shut = notes.roof;
    }
    notes.own.glazed = tower.look.far.share;
    notes.own.coping = copingOf(tower.look);
    notes.own.parapet = tower.parapet;
    if (tower.height > 30) {
      notes.back = {
        surface: skin.end.surface === 'panel.metal' ? 'panel.metal' : 'stucco',
        tint: [168, 166, 160],
        wear: 0.5,
      };
    }
  },
  front() {},
  draw: drawGlasstower,
};
