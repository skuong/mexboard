use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase", tag = "kind")]
pub enum OutlineChart {
    #[schemars(description = "Compares amounts, one bar each, from zero.")]
    Bars {
        #[schemars(description = "In the order to show them, zero or more each.")]
        values: Vec<ChartValue>,
        #[schemars(description = "Written with each number, such as \"%\", \" ms\" or \"$\".")]
        #[serde(default, skip_serializing_if = "Option::is_none")]
        unit: Option<String>,
        #[schemars(
            description = "The labels that prove the slide's point. Only these get the strong color."
        )]
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        highlight: Vec<String>,
    },
    #[schemars(description = "Shows how a whole is shared, as a hundred squares.")]
    Parts {
        #[schemars(description = "Two to five parts that add up to the whole.")]
        values: Vec<ChartValue>,
        #[schemars(description = "Written with each number, such as \"%\" or \"$\".")]
        #[serde(default, skip_serializing_if = "Option::is_none")]
        unit: Option<String>,
        #[schemars(
            description = "The labels that prove the slide's point. Only these get the strong color."
        )]
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        highlight: Vec<String>,
    },
    #[schemars(description = "Shows change over time.")]
    Lines {
        #[schemars(
            description = "The names along the bottom, such as years or hours, evenly spaced."
        )]
        steps: Vec<String>,
        #[schemars(description = "One line each, named where the line ends.")]
        series: Vec<ChartSeries>,
        #[schemars(
            description = "Written with the numbers on the left, such as \"%\", \" kW\" or \"$\"."
        )]
        #[serde(default, skip_serializing_if = "Option::is_none")]
        unit: Option<String>,
        #[schemars(description = "The labels of the lines that prove the slide's point.")]
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        highlight: Vec<String>,
    },
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ChartValue {
    pub label: String,
    pub value: f64,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ChartSeries {
    pub label: String,
    #[schemars(description = "One number for each step.")]
    pub values: Vec<f64>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_a_chart_by_its_kind() {
        let bars =
            r#"{"kind": "bars", "unit": "%", "values": [{"label": "Cooling", "value": 42}]}"#;
        let lines = r#"{"kind": "lines", "steps": ["2025", "2026"],
            "series": [{"label": "Rent", "values": [1, 2.5]}]}"#;
        assert!(matches!(
            serde_json::from_str(bars).unwrap(),
            OutlineChart::Bars { values, .. } if values[0].value == 42.0
        ));
        assert!(matches!(
            serde_json::from_str(lines).unwrap(),
            OutlineChart::Lines { steps, .. } if steps.len() == 2
        ));
    }
}
