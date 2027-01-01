use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnShapeKind {
    Rectangle,
    Ellipse,
    Diamond,
    #[schemars(description = "Needs points. With a fill, it's closed into a shape.")]
    Line,
    #[schemars(description = "Needs points, or from and to.")]
    Arrow,
    #[schemars(description = "Needs x, y and text.")]
    Text,
    #[schemars(
        description = "Puts the slide's own title here, in place of where Mexboard would draw it."
    )]
    Title,
    #[schemars(description = "Needs an area and a drawing.")]
    Picture,
    #[schemars(description = "Needs x, y, width and an icon.")]
    Icon,
}
