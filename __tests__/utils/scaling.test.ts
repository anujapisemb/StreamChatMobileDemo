import { Dimensions } from 'react-native';
import { moderateScale, scale, verticalScale } from '@/utils/scaling';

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
});
