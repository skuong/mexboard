use super::*;

#[test]
fn reads_mexboard_keys() {
    let binding = Binding::from_accelerator("Meta+V", "Mexboard").unwrap();
    assert_eq!(binding.modifiers, vec![Modifier::Super]);
    assert_eq!(binding.key.as_deref(), Some("v"));
    assert_eq!(binding.to_accelerator().as_deref(), Some("Meta+V"));
}

#[test]
fn writes_cosmic_ron() {
    let binding = Binding::from_accelerator("Control+Alt+V", "Mexboard: Paste in order").unwrap();
    assert_eq!(
        binding.to_ron(),
        r#"(modifiers: [Ctrl, Alt], key: "v", description: Some("Mexboard: Paste in order"))"#
    );
    let parsed: Binding = ron::from_str(&binding.to_ron()).unwrap();
    assert_eq!(parsed, binding);
}

#[test]
fn refuses_keys_cosmic_would_take_from_typing() {
    assert!(Binding::from_accelerator("V", "Mexboard").is_err());
    assert!(Binding::from_accelerator("Shift+V", "Mexboard").is_err());
    assert!(Binding::from_accelerator("Meta+Backquote", "Mexboard").is_err());
}

#[test]
fn compares_keys_whatever_the_order_and_case() {
    let ours = Binding::from_accelerator("Alt+Control+V", "Mexboard").unwrap();
    let theirs: Binding = ron::from_str(r#"(modifiers: [Ctrl, Alt], key: "V")"#).unwrap();
    assert!(ours.has_same_keys(&theirs));
    let other: Binding = ron::from_str(r#"(modifiers: [Ctrl], key: "v")"#).unwrap();
    assert!(!ours.has_same_keys(&other));
}
