import React from 'react';
import { ImageSourcePropType, Image as RNImage } from 'react-native';
import { SvgProps } from 'react-native-svg';
import { CustomImageProps } from '@/models';

/**
 * CustomImage
 *
 * A versatile image component that supports:
 * 1. Standard React Native image sources (URLs via {uri}, local assets via require/numbers)
 * 2. SVG components (passed as functional components)
 */
const CustomImage = ({ source: Source, style, ...props }: CustomImageProps) => {
  // Check if it's a standard React Native image source
  // ImageSourcePropType can be: number (require), string (some loaders), or { uri: string }
  if (
    typeof Source === 'number' ||
    typeof Source === 'string' ||
    (typeof Source === 'object' && Source !== null && 'uri' in Source)
  ) {
    return (
      <RNImage
        {...props}
        source={Source as ImageSourcePropType}
        style={style}
      />
    );
  }

  // Check if it's a functional component (SVG)
  if (typeof Source === 'function') {
    const SvgComponent = Source as React.FC<SvgProps>;
    return (
      <SvgComponent
        {...props}
        style={style}
      />
    );
  }

  return null;
};

export default CustomImage;
