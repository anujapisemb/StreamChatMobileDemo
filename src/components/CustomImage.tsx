import React from 'react';
import { Image as RNImage, ImageSourcePropType, StyleSheet } from 'react-native';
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
    // We cast to any to allow passing props to the SVG component if needed,
    // though the user's snippet just returns <Source />
    const SvgComponent = Source as React.FC<any>;
    return <SvgComponent {...props} style={style} />;
  }

  return null;
};

export default CustomImage;
