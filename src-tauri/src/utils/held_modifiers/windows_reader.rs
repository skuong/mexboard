use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, VK_CONTROL, VK_LWIN, VK_MENU, VK_RWIN, VK_SHIFT,
};

pub struct ModifierReader;

impl ModifierReader {
    pub fn open() -> Option<Self> {
        Some(Self)
    }

    pub fn any_held(&mut self) -> Option<bool> {
        let held = [VK_CONTROL, VK_MENU, VK_SHIFT, VK_LWIN, VK_RWIN]
            .into_iter()
            // The high bit is set while the key is down.
            .any(|key| unsafe { GetAsyncKeyState(i32::from(key)) } < 0);
        Some(held)
    }
}
