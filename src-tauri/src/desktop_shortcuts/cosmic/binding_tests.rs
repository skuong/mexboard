use super::*;

fn binding(accelerator: &str, description: &str) -> Binding {
    Binding::new(&Keys::parse(accelerator).unwrap(), description)
}

#[test]
fn reads_mexboard_keys() {
    let binding = binding("Meta+V", "Mexboard");
    assert_eq!(binding.modifiers, vec![Modifier::Super]);
    assert_eq!(binding.key.as_deref(), Some("v"));
    assert_eq!(binding.to_accelerator().as_deref(), Some("Meta+V"));
}

#[test]
fn writes_cosmic_ron() {
    let binding = binding("Control+Alt+V", "Mexboard: Paste in order");
    assert_eq!(
        binding.to_ron(),
        r#"(modifiers: [Ctrl, Alt], key: "v", description: Some("Mexboard: Paste in order"))"#
    );
    let parsed: Binding = ron::from_str(&binding.to_ron()).unwrap();
    assert_eq!(parsed, binding);
}

#[test]
fn compares_keys_whatever_the_order_and_case() {
    let ours = binding("Alt+Control+V", "Mexboard");
    let theirs: Binding = ron::from_str(r#"(modifiers: [Ctrl, Alt], key: "V")"#).unwrap();
    assert!(ours.has_same_keys(&theirs));
    let other: Binding = ron::from_str(r#"(modifiers: [Ctrl], key: "v")"#).unwrap();
    assert!(!ours.has_same_keys(&other));
}
