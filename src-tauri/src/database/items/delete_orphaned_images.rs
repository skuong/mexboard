use super::super::{DrizzleState, Result};

const DELETE_ORPHANED_IMAGES: &str =
    "DELETE FROM clipboard_images WHERE clipboard_id NOT IN (SELECT id FROM clipboards)";

pub(super) fn delete_orphaned_images(drizzle: &DrizzleState) -> Result<()> {
    drizzle.db.conn().execute(DELETE_ORPHANED_IMAGES, [])?;
    Ok(())
}
