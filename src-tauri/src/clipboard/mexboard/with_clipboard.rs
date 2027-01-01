use super::ClipboardManager;
use std::time::Duration;
use tokio::time::sleep;

const MAX_ATTEMPTS: u32 = 3;
const FIRST_RETRY_DELAY: Duration = Duration::from_millis(50);

pub async fn with_clipboard<T>(
    manager: &ClipboardManager,
    mut operation: impl FnMut(&mut arboard::Clipboard) -> Result<T, arboard::Error>,
) -> Result<T, arboard::Error> {
    let mut delay = FIRST_RETRY_DELAY;
    for attempt in 1..=MAX_ATTEMPTS {
        match run_once(manager, &mut operation) {
            Err(arboard::Error::ContentNotAvailable) => {
                return Err(arboard::Error::ContentNotAvailable)
            }
            Err(error) if attempt < MAX_ATTEMPTS => {
                log::debug!("Clipboard attempt {attempt} failed, retrying: {error}");
                *manager.clipboard_slot() = None;
                sleep(delay).await;
                delay *= 2;
            }
            result => return result,
        }
    }
    unreachable!("the last attempt always returns")
}

fn run_once<T>(
    manager: &ClipboardManager,
    operation: &mut impl FnMut(&mut arboard::Clipboard) -> Result<T, arboard::Error>,
) -> Result<T, arboard::Error> {
    let mut clipboard_slot = manager.clipboard_slot();
    if clipboard_slot.is_none() {
        *clipboard_slot = Some(arboard::Clipboard::new()?);
    }
    let clipboard = clipboard_slot
        .as_mut()
        .expect("the handle was just created");
    operation(clipboard)
}
