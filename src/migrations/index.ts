import * as migration_20261222_075920_initial from './20261222_075920_initial.ts';
import * as migration_20261222_080649 from './20261222_080649.ts';

export const migrations = [
  {
    up: migration_20261222_075920_initial.up,
    down: migration_20261222_075920_initial.down,
    name: '20261222_075920_initial',
  },
  {
    up: migration_20261222_080649.up,
    down: migration_20261222_080649.down,
    name: '20261222_080649'
  },
];
