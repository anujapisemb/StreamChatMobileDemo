import { Dimensions } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { useIsTablet } from '@/hooks/useIsTablet';

const mockDimensions = (width: number, height: number) =>
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height, scale: 2, fontScale: 1 });

describe('useIsTablet', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each([
    ['phone portrait', 390, 844, false],
    ['phone landscape', 844, 390, false],
    ['tablet portrait', 768, 1024, true],
    ['tablet landscape', 1024, 768, true],
  ])('%s (%ix%i) → %s', async (_label, width, height, expected) => {
    mockDimensions(width, height);
    const { result } = await renderHook(() => useIsTablet());
    expect(result.current).toBe(expected);
  });
});
