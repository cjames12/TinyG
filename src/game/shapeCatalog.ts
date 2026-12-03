export const SHAPE_CATALOG = [
  { id: "circle", label: "Circle", color: "#c73c27", colorToken: "--color-shape-red" },
  { id: "square", label: "Square", color: "#1958d9", colorToken: "--color-shape-blue" },
  { id: "triangle", label: "Triangle", color: "#b87700", colorToken: "--color-shape-yellow" },
  { id: "rectangle", label: "Rectangle", color: "#1a7a4a", colorToken: "--color-shape-green" },
  { id: "oval", label: "Oval", color: "#6a2fb8", colorToken: "--color-shape-purple" },
  { id: "star", label: "Star", color: "#d85c00", colorToken: "--color-shape-orange" },
  { id: "heart", label: "Heart", color: "#b81357", colorToken: "--color-shape-pink" },
  { id: "diamond", label: "Diamond", color: "#0a7c7e", colorToken: "--color-shape-teal" },
  { id: "hexagon", label: "Hexagon", color: "#2d47b1", colorToken: "--color-shape-blue-alt" },
] as const;

export type ShapeId = (typeof SHAPE_CATALOG)[number]["id"];

export const SHAPES_PER_ROUND = 5; // Default for backward compatibility

export function getRandomShapesPerRound(): number {
  // For Story 2-1: Random between 6-8 shapes per round
  return Math.floor(Math.random() * 3) + 6; // 6, 7, or 8
}

export function getShapeLabel(shapeId: ShapeId): string {
  return SHAPE_CATALOG.find((shape) => shape.id === shapeId)!.label;
}

export function getShapeColor(shapeId: ShapeId): string {
  return SHAPE_CATALOG.find((shape) => shape.id === shapeId)!.color;
}

export function getShapeColorToken(shapeId: ShapeId): string {
  const token = SHAPE_CATALOG.find((shape) => shape.id === shapeId)!.colorToken;
  return `var(${token})`;
}
