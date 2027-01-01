use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnShapeKind {
    Rectangle,
    Ellipse,
    Diamond,
    /// Needs points. With a fill, it's closed into a shape.
    Line,
    /// Needs points, or from and to.
    Arrow,
    /// Needs x, y and text.
    Text,
    /// Puts the slide's own title here, in place of where Mexboard would draw
    /// it.
    Title,
    /// Needs an area and a drawing.
    Picture,
    /// Needs x, y, width and an icon.
    Icon,
}
