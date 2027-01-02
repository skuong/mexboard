pub fn is_microsoft_store_version() -> bool {
    microsoft_store_package_name().is_some()
}

pub fn microsoft_store_package_name() -> Option<String> {
    platform::current_package_family_name()
}

#[cfg(windows)]
mod platform {
    use windows_sys::Win32::Foundation::ERROR_SUCCESS;
    use windows_sys::Win32::Storage::Packaging::Appx::{
        GetCurrentPackageFamilyName, PACKAGE_FAMILY_NAME_MAX_LENGTH,
    };

    pub fn current_package_family_name() -> Option<String> {
        let mut name = [0u16; PACKAGE_FAMILY_NAME_MAX_LENGTH as usize + 1];
        let mut length_with_end_mark = name.len() as u32;
        let outcome =
            unsafe { GetCurrentPackageFamilyName(&mut length_with_end_mark, name.as_mut_ptr()) };
        if outcome != ERROR_SUCCESS {
            return None;
        }
        let length = length_with_end_mark.saturating_sub(1) as usize;
        Some(String::from_utf16_lossy(&name[..length]))
    }
}

#[cfg(not(windows))]
mod platform {
    pub fn current_package_family_name() -> Option<String> {
        None
    }
}
