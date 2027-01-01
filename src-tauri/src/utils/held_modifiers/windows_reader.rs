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
            .any(is_down);
        Some(held)
    }
}

fn is_down(key: u16) -> bool {
    let state = unsafe { GetAsyncKeyState(i32::from(key)) };
    state.is_negative()
}
