use std::path::Path;

use mexboard_protocol::methods::settings::SettingType;
use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::{json, Value};

use super::definitions::{per_page_options, SettingKey};
use super::tabs::{ALWAYS_SHOWN_TAB, TAB_NAMES};

const LONGEST_TEXT: usize = 4000;

pub fn parse(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    match key.value_type() {
        SettingType::Boolean => parse_boolean(raw)
            .map(Value::Bool)
            .ok_or_else(|| invalid(key, "isn't true or false").with_hint("Use true or false.")),
        SettingType::Number => parse_per_page(key, raw),
        SettingType::Shortcut => parse_shortcut(key, raw),
        SettingType::Tabs => parse_tabs(key, raw),
        SettingType::Choice => parse_choice(key, raw),
        SettingType::Folder => parse_folder(key, raw),
        SettingType::Text => parse_text(key, raw),
    }
}

fn parse_boolean(raw: &Value) -> Option<bool> {
    match raw {
        Value::Bool(value) => Some(*value),
        Value::String(text) => match text.trim().to_lowercase().as_str() {
            "true" | "on" | "yes" | "1" => Some(true),
            "false" | "off" | "no" | "0" => Some(false),
            _ => None,
        },
        _ => None,
    }
}

fn parse_per_page(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    let options = per_page_options();
    let number = match raw {
        Value::Number(number) => number.as_u64(),
        Value::String(text) => text.trim().parse().ok(),
        _ => None,
    };
    let choices = options
        .iter()
        .map(u64::to_string)
        .collect::<Vec<_>>()
        .join(", ");
    match number {
        Some(number) if options.contains(&number) => Ok(json!(number)),
        _ => {
            Err(invalid(key, "isn't one of the choices")
                .with_hint(format!("Use one of {choices}.")))
        }
    }
}

fn parse_shortcut(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    match raw.as_str().map(str::trim) {
        Some(text) if !text.is_empty() => Ok(json!(text)),
        _ => Err(invalid(key, "isn't a shortcut")
            .with_hint("Use keys joined by +, such as Control+Alt+V or Meta+V.")),
    }
}

fn parse_tabs(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    let names: Vec<String> = match raw {
        Value::String(text) => text
            .split(',')
            .map(|name| name.trim().to_string())
            .collect(),
        Value::Array(items) => items
            .iter()
            .filter_map(Value::as_str)
            .map(String::from)
            .collect(),
        _ => Vec::new(),
    };
    let hint = format!(
        "Use tab names joined by commas, from {}.",
        TAB_NAMES.join(", ")
    );
    if let Some(unknown) = names
        .iter()
        .find(|name| !TAB_NAMES.contains(&name.as_str()))
    {
        return Err(invalid(
            key,
            &format!("has a tab named {unknown:?}, which doesn't exist"),
        )
        .with_hint(hint));
    }
    let has_duplicates = names
        .iter()
        .enumerate()
        .any(|(index, name)| names[..index].contains(name));
    if has_duplicates {
        return Err(invalid(key, "names a tab twice").with_hint(hint));
    }
    if !names.iter().any(|name| name == ALWAYS_SHOWN_TAB) {
        return Err(
            invalid(key, "leaves out the clipboard tab, which is always shown")
                .with_hint("Add clipboard, such as clipboard,draw."),
        );
    }
    Ok(json!(names))
}

fn parse_choice(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    let choices = key.allowed_values().unwrap_or_default();
    let picked = raw.as_str().map(|text| json!(text.trim().to_lowercase()));
    match picked {
        Some(choice) if choices.contains(&choice) => Ok(choice),
        _ => {
            let names: Vec<&str> = choices.iter().filter_map(Value::as_str).collect();
            Err(invalid(key, "isn't one of the choices")
                .with_hint(format!("Use one of {}.", names.join(", "))))
        }
    }
}

fn parse_folder(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    match raw.as_str() {
        Some(folder) if Path::new(folder).is_absolute() => Ok(json!(folder)),
        _ => Err(invalid(key, "isn't a folder's whole path")
            .with_hint("Give the whole path, from the start of the disk.")),
    }
}

fn parse_text(key: SettingKey, raw: &Value) -> Result<Value, ResponseError> {
    let text = raw
        .as_str()
        .map(str::trim)
        .ok_or_else(|| invalid(key, "isn't text").with_hint("Put the text in quotes."))?;
    if text.chars().count() > LONGEST_TEXT {
        return Err(invalid(key, "is too long")
            .with_hint(format!("Use at most {LONGEST_TEXT} characters.")));
    }
    Ok(json!(text))
}

fn invalid(key: SettingKey, problem: &str) -> ResponseError {
    ResponseError::new(
        ErrorCode::InvalidSettingValue,
        format!("The value for {} {problem}.", key.name()),
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_booleans_from_text() {
        assert_eq!(
            parse(SettingKey::AutoDownloadSmallFiles, &json!("off")).unwrap(),
            json!(false)
        );
        assert!(parse(SettingKey::AutoDownloadSmallFiles, &json!("maybe")).is_err());
    }

    #[test]
    fn accepts_only_the_per_page_choices() {
        assert_eq!(
            parse(SettingKey::ClipsPerPage, &json!("50")).unwrap(),
            json!(50)
        );
        assert!(parse(SettingKey::ClipsPerPage, &json!(17)).is_err());
    }

    #[test]
    fn accepts_only_the_theme_choices() {
        assert_eq!(
            parse(SettingKey::Theme, &json!(" Dark ")).unwrap(),
            json!("dark")
        );
        assert!(parse(SettingKey::Theme, &json!("blue")).is_err());
        assert!(parse(SettingKey::Theme, &json!(true)).is_err());
    }

    #[test]
    fn accepts_the_separator_names_that_mxb_clip_paste_takes() {
        assert_eq!(
            parse(SettingKey::PastedClipsSeparator, &json!("blank-line")).unwrap(),
            json!("blank-line")
        );
        assert!(parse(SettingKey::PastedClipsSeparator, &json!("tab")).is_err());
    }

    #[test]
    fn accepts_a_folder_only_with_its_whole_path() {
        let folder = std::env::temp_dir();
        assert_eq!(
            parse(SettingKey::DownloadFolder, &json!(folder)).unwrap(),
            json!(folder)
        );
        assert!(parse(SettingKey::DownloadFolder, &json!("Videos")).is_err());
    }

    #[test]
    fn accepts_slide_rules_on_several_lines_up_to_a_length() {
        assert_eq!(
            parse(
                SettingKey::SlideRules,
                &json!(" Use our words.\nNo icons.\n")
            )
            .unwrap(),
            json!("Use our words.\nNo icons.")
        );
        assert!(parse(SettingKey::SlideRules, &json!("a".repeat(LONGEST_TEXT + 1))).is_err());
        assert!(parse(SettingKey::SlideRules, &json!(true)).is_err());
    }

    #[test]
    fn keeps_the_clipboard_tab_and_known_tabs_only() {
        assert_eq!(
            parse(SettingKey::ShownTabs, &json!("clipboard, draw")).unwrap(),
            json!(["clipboard", "draw"])
        );
        assert!(parse(SettingKey::ShownTabs, &json!("draw")).is_err());
        assert!(parse(SettingKey::ShownTabs, &json!("clipboard,chess")).is_err());
        assert!(parse(SettingKey::ShownTabs, &json!("clipboard,draw,draw")).is_err());
    }
}
