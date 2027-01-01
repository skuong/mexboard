use super::*;

fn setting_changed(namespace: &str, key: &str, value: u32) -> Message {
    Message::new_signal(PATH, SETTINGS_INTERFACE, "SettingChanged")
        .unwrap()
        .append3(namespace, key, Variant(value))
}

#[test]
fn reads_the_new_theme_from_a_color_scheme_change() {
    let dark = setting_changed(NAMESPACE, KEY, 1);
    let light = setting_changed(NAMESPACE, KEY, 2);
    assert_eq!(changed_theme(&dark), Some("dark"));
    assert_eq!(changed_theme(&light), Some("light"));
}

#[test]
fn ignores_a_desktop_with_no_preference() {
    let no_preference = setting_changed(NAMESPACE, KEY, 0);
    assert_eq!(changed_theme(&no_preference), None);
}

#[test]
fn ignores_changes_to_other_settings() {
    let contrast = setting_changed(NAMESPACE, "contrast", 1);
    let other_namespace = setting_changed("org.gnome.desktop.interface", KEY, 1);
    assert_eq!(changed_theme(&contrast), None);
    assert_eq!(changed_theme(&other_namespace), None);
}
