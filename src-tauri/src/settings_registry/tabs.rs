use serde_json::{json, Value};

pub const TAB_NAMES: [&str; 5] = ["clipboard", "emoji", "gif", "icons", "draw"];

pub const ALWAYS_SHOWN_TAB: &str = "clipboard";

fn label_and_icon(name: &str) -> (&'static str, &'static str) {
    match name {
        "emoji" => ("Emoji", "emoji"),
        "gif" => ("GIFs", "gif"),
        "icons" => ("Icons", "icons"),
        "draw" => ("Drawing", "draw"),
        _ => ("Clipboard", "copy"),
    }
}

pub fn to_saved(names: &[String]) -> Value {
    let saved: Vec<Value> = names
        .iter()
        .map(|name| {
            let (label, icon) = label_and_icon(name);
            json!({ "label": label, "value": name, "icon": icon })
        })
        .collect();
    Value::Array(saved)
}

pub fn from_saved(saved: &Value) -> Option<Vec<String>> {
    let names: Vec<String> = saved
        .as_array()?
        .iter()
        .filter_map(|tab| tab.get("value")?.as_str())
        .filter(|name| TAB_NAMES.contains(name))
        .map(String::from)
        .collect();
    (!names.is_empty()).then_some(names)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn saves_and_reads_back_the_same_tabs() {
        let names = vec!["clipboard".to_string(), "draw".to_string()];
        let saved = to_saved(&names);
        assert_eq!(saved[1]["label"], "Drawing");
        assert_eq!(from_saved(&saved), Some(names));
    }

    #[test]
    fn treats_nothing_saved_as_no_tabs() {
        assert_eq!(from_saved(&json!([])), None);
    }
}
