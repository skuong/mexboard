use std::os::fd::OwnedFd;

use xkbcommon::xkb;

const XKB_KEYCODE_OFFSET: u32 = 8;

pub struct SeatKeymap {
    pub format: u32,
    pub file: OwnedFd,
    pub size: u32,
}

pub struct PasteKeys {
    pub ctrl: u32,
    pub v: u32,
    pub ctrl_mask: u32,
}

impl PasteKeys {
    pub fn find(keymap: &SeatKeymap) -> Result<Self, String> {
        let file = keymap.file.try_clone().map_err(|error| error.to_string())?;
        let context = xkb::Context::new(xkb::CONTEXT_NO_FLAGS);
        // Safety: the compositor sent this file for exactly this: to be
        // mapped read-only and read as a keymap of `size` bytes.
        let parsed = unsafe {
            xkb::Keymap::new_from_fd(
                &context,
                file,
                keymap.size as usize,
                keymap.format,
                xkb::KEYMAP_COMPILE_NO_FLAGS,
            )
        };
        let parsed = parsed
            .map_err(|error| error.to_string())?
            .ok_or("the desktop's keymap couldn't be read")?;
        let ctrl_index = parsed.mod_get_index(xkb::MOD_NAME_CTRL);
        if ctrl_index == xkb::MOD_INVALID {
            return Err("the desktop's keymap has no Ctrl".into());
        }
        Ok(Self {
            ctrl: keycode_typing_without_shift(&parsed, xkb::keysyms::KEY_Control_L)?,
            v: keycode_typing_without_shift(&parsed, xkb::keysyms::KEY_v)?,
            ctrl_mask: 1 << ctrl_index,
        })
    }
}

fn keycode_typing_without_shift(keymap: &xkb::Keymap, keysym: u32) -> Result<u32, String> {
    let keycodes = keymap.min_keycode().raw()..=keymap.max_keycode().raw();
    (0..keymap.num_layouts())
        .find_map(|layout| {
            keycodes.clone().find(|&keycode| {
                keymap
                    .key_get_syms_by_level(xkb::Keycode::new(keycode), layout, 0)
                    .iter()
                    .any(|sym| sym.raw() == keysym)
            })
        })
        .map(|keycode| keycode - XKB_KEYCODE_OFFSET)
        .ok_or_else(|| format!("no key in the desktop's keymap types keysym {keysym:#x}"))
}

#[cfg(test)]
mod tests {
    use super::{keycode_typing_without_shift, xkb};

    const KEY_V: u32 = 47;

    fn keymap_with_layouts(layouts: &str) -> xkb::Keymap {
        let context = xkb::Context::new(xkb::CONTEXT_NO_FLAGS);
        let flags = xkb::KEYMAP_COMPILE_NO_FLAGS;
        xkb::Keymap::new_from_names(&context, "", "", layouts, "", None, flags).unwrap()
    }

    #[test]
    fn finds_the_latin_v_while_a_khmer_layout_comes_first() {
        let keymap = keymap_with_layouts("kh,us");
        assert_eq!(
            keycode_typing_without_shift(&keymap, xkb::keysyms::KEY_v),
            Ok(KEY_V)
        );
    }

    #[test]
    fn says_so_when_no_layout_has_a_v() {
        let keymap = keymap_with_layouts("kh");
        assert!(keycode_typing_without_shift(&keymap, xkb::keysyms::KEY_v).is_err());
    }
}
