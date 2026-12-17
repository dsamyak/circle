import CircleSVG from './CircleSVG.jsx';
import {
  SquareSVG,
  RectangleSVG,
  TriangleSVG,
  OvalSVG,
  SemiCircleSVG,
} from './OtherShapes.jsx';

export const SHAPE_NAMES = new Set([
  'circle',
  'square',
  'rectangle',
  'triangle',
  'oval',
  'semicircle',
]);

export function getShapeSVG(shapeName, size = 76) {
  switch (String(shapeName || '').toLowerCase()) {
    case 'circle':
      return <CircleSVG size={size} animated glow />;
    case 'square':
      return <SquareSVG size={size} />;
    case 'rectangle':
      return <RectangleSVG size={size} />;
    case 'triangle':
      return <TriangleSVG size={size} />;
    case 'oval':
      return <OvalSVG size={size} />;
    case 'semicircle':
      return <SemiCircleSVG size={size} />;
    default:
      return <CircleSVG size={size} dashed />;
  }
}
