use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideLayout {
    /// A large title in the middle, with an optional subtitle.
    Title,
    /// A title that starts a part of the talk, with an optional subtitle.
    Section,
    /// A title at the top and bullets under it.
    Bullets,
    /// A title at the top and cards side by side under it.
    Cards,
    /// A title at the top and the diagram filling the rest.
    Diagram,
    /// A title and a chart.
    Chart,
    /// A title and one very large number.
    Number,
    /// A title and two or three choices side by side.
    Compare,
    /// A title and steps in order.
    Steps,
    /// A title and a drawing with its parts named.
    Picture,
    /// Only the shapes you place, under the title.
    Free,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum BulletBuild {
    /// Everything shows when the slide does.
    AllAtOnce,
    /// Each bullet, card, bar, line, side, step or label appears on its own
    /// click.
    EachBullet,
}
