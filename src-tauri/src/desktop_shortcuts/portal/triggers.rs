//! Keys as the portal's preferred trigger, in the format of the XDG
//! shortcuts spec, such as `LOGO+v` or `CTRL+ALT+v`.

use crate::desktop_shortcuts::keys::{Keys, Modifier};

pub fn to_trigger(keys: &Keys) -> String {
    let mut parts: Vec<&str> = keys
        .modifiers
        .iter()
        .map(|modifier| match modifier {
            Modifier::Ctrl => "CTRL",
            Modifier::Alt => "ALT",
            Modifier::Shift => "SHIFT",
            Modifier::Super => "LOGO",
        })
        .collect();
    parts.push(&keys.key);
    parts.join("+")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_spec_triggers() {
        assert_eq!(to_trigger(&Keys::parse("Meta+V").unwrap()), "LOGO+v");
        assert_eq!(
            to_trigger(&Keys::parse("Control+Alt+V").unwrap()),
            "CTRL+ALT+v"
        );
    }
}
