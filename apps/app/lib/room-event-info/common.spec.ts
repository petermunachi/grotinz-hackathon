import { expect } from '@jest/globals';

import { RoomEventInfo } from '../contracts';
import { validateRoomEventInfo } from './common';

const valid: Readonly<RoomEventInfo> = {
  category: 'sports',
  subcategory: 'football',
  title: 'Finland vs. Argentina',
  description: 'Finland vs. Argentina FIFA 2022 world cup final',
  isListed: true,
  discordChannelId: 'none',
  opponents: [
    {
      title: 'Finland',
      image: 'ipfs://bafyfinland',
    },
    {
      title: 'Argentina',
      image: 'ipfs://bafyargentina',
    },
  ],
  outcomes: [
    { title: 'Finland win' },
    { title: 'Argentina win' },
    { title: 'Tie' },
  ],
  resultSources: [
    { title: 'Official FIFA result page', url: 'https://www.youtube.com/watch?v=BEt3DcEQUbs' },
  ],
};

describe('validateEventInfo', () => {
  it('valid data', () => {
    expect(validateRoomEventInfo(valid)).toBe(true);
  });

  describe('invalid data', () => {
    it('missing category', () => {
      const data: Partial<RoomEventInfo> = { ...valid };
      expect(validateRoomEventInfo(data)).toBe(true);
      delete data.category;
      expect(validateRoomEventInfo(data)).toBe(false);
    });

    it('missing isListed', () => {
      const data: Partial<RoomEventInfo> = { ...valid };
      expect(validateRoomEventInfo(data)).toBe(true);
      delete data.isListed;
      expect(validateRoomEventInfo(data)).toBe(false);
    });

    it('empty title', () => {
      expect(validateRoomEventInfo({ ...valid, title: 'abc' })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, title: 'ab' })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, title: 'a' })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, title: '' })).toBe(false);
    });

    it('requires at least one opponent', () => {
      const { opponents: [opponent0, opponent1] } = valid;
      expect(validateRoomEventInfo({ ...valid, opponents: [opponent0, opponent1] })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, opponents: [opponent0] })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, opponents: [] })).toBe(false);
    });

    it('just 1 outcome', () => {
      const { outcomes: [outcome0, outcome1] } = valid;
      expect(validateRoomEventInfo({ ...valid, outcomes: [outcome0, outcome1] })).toBe(true);
      expect(validateRoomEventInfo({ ...valid, outcomes: [outcome0] })).toBe(false);
    });
  });
});
