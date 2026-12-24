use super::*;
use crate::desktop_shortcuts::keys::Keys;

fn binding(accelerator: &str, description: &str) -> Binding {
    Binding::new(&Keys::parse(accelerator).unwrap(), description)
}

const USER_FILE: &str = r#"{
    (modifiers: [Super], key: "t", description: Some("Terminal")): Spawn("cosmic-term"),
    (modifiers: [Super, Shift], key: "s"): System(Screenshot),
    (modifiers: [Super], key: "v", description: Some("Clipboard")): Spawn("mexboard show --tab=clipboards"),
}"#;

#[test]
fn reads_each_binding_and_its_command() {
    let file = ShortcutsFile::parse(USER_FILE).unwrap();
    let commands: Vec<Option<String>> = file.entries().map(Entry::spawned_command).collect();
    assert_eq!(commands.len(), 3);
    assert!(commands.contains(&Some("cosmic-term".into())));
    assert!(commands.contains(&None));
}

#[test]
fn replaces_an_entry_that_already_runs_mexboard_show() {
    let binding = binding("Meta+V", "Mexboard");
    let file = ShortcutsFile::parse(USER_FILE).unwrap().with_spawn(
        &binding,
        "/usr/bin/mexboard show --from-shortcut",
        "show",
    );
    let written = file.to_ron();
    assert!(!written.contains("--tab=clipboards"));
    assert!(written.contains(r#"Spawn("/usr/bin/mexboard show --from-shortcut")"#));
    assert!(written.contains(r#"Spawn("cosmic-term")"#));
    assert!(written.contains("System(Screenshot)"));
    assert_eq!(ShortcutsFile::parse(&written).unwrap().entries().count(), 3);
}

#[test]
fn leaves_other_subcommands_alone() {
    let file = ShortcutsFile::parse(USER_FILE)
        .unwrap()
        .without_mexboard("paste-next");
    assert_eq!(file.entries().count(), 3);
}

#[test]
fn starts_a_map_when_the_file_is_empty() {
    let binding = binding("Control+Alt+V", "Mexboard");
    let written = ShortcutsFile::parse("")
        .unwrap()
        .with_spawn(
            &binding,
            "mexboard paste-next --from-shortcut",
            "paste-next",
        )
        .to_ron();
    assert!(ShortcutsFile::parse(&written)
        .unwrap()
        .entries()
        .next()
        .unwrap()
        .runs_mexboard("paste-next"));
}

#[test]
fn refuses_a_file_that_is_not_a_map() {
    assert!(ShortcutsFile::parse("[1, 2]").is_err());
    assert!(ShortcutsFile::parse("{ (modifiers: [Super], key: \"v\"").is_err());
}

#[test]
fn knows_an_appimage_by_its_name() {
    assert!(is_mexboard_command(
        "'/home/me/Mexboard_1.43.0_amd64.AppImage' show",
        "show"
    ));
    assert!(!is_mexboard_command("mexboard-helper show", "paste-next"));
    assert!(!is_mexboard_command("firefox show", "show"));
}

#[test]
fn takes_out_a_disabled_default_on_the_same_keys() {
    let binding = binding("Meta+V", "Mexboard");
    let file = ShortcutsFile::parse(r#"{ (modifiers: [Super], key: "v"): Disable }"#).unwrap();
    assert!(file.disables(&binding));
    let written = file
        .without_disabled(&binding)
        .with_spawn(&binding, "mexboard show --from-shortcut", "show")
        .to_ron();
    assert!(!written.contains("Disable"));
}
