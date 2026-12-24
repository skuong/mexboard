use x11rb::connection::Connection;
use x11rb::protocol::xproto::{ConnectionExt, KeyButMask};
use x11rb::rust_connection::RustConnection;

pub struct ModifierReader {
    connection: RustConnection,
    root: u32,
}

impl ModifierReader {
    /// Only called outside Wayland: there an X connection goes to XWayland,
    /// which only sees the keyboard while one of its own windows has focus.
    pub fn open() -> Option<Self> {
        let (connection, screen) = x11rb::connect(None).ok()?;
        let root = connection.setup().roots.get(screen)?.root;
        Some(Self { connection, root })
    }

    pub fn any_held(&mut self) -> Option<bool> {
        let mask = self
            .connection
            .query_pointer(self.root)
            .ok()?
            .reply()
            .ok()?
            .mask;
        let modifiers =
            KeyButMask::SHIFT | KeyButMask::CONTROL | KeyButMask::MOD1 | KeyButMask::MOD4;
        Some(mask.intersects(modifiers))
    }
}
