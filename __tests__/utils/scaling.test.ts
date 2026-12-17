import { Dimensions } from 'react-native';
import { moderateScale, normalize, scale, verticalScale } from '@/utils/scaling';

describe('scaling', () => {
  beforeEach(() => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 750, height: 1624, scale: 2, fontScale: 1 });
  });
  afterEach(() => jest.restoreAllMocks());

  it('scales linearly against the 375x812 baseline', () => {
    expect(scale(10)).toBe(20);
    expect(verticalScale(10)).toBe(20);
  });

  it('moderateScale dampens growth by the factor', () => {
    expect(moderateScale(10)).toBe(15);
    expect(moderateScale(10, 0)).toBe(10);
  });

  it('normalize scales fonts from the short side, independent of orientation', () => {
    // short side 750 = 2x baseline -> 10 + (20 - 10) * 0.3 = 13
    expect(normalize(10)).toBe(13);
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 1624, height: 750, scale: 2, fontScale: 1 });
    expect(normalize(10)).toBe(13);
  });
});
