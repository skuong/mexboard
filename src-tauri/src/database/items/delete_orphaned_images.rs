use super::super::{DrizzleState, Result};

/// Images whose history item no longer exists. The schema has no foreign
/// key (the table builder doesn't emit one), so deletes clean up after
/// themselves with this.
const DELETE_ORPHANED_IMAGES: &str =
    "DELETE FROM clipboard_images WHERE clipboard_id NOT IN (SELECT id FROM clipboards)";

pub(super) fn delete_orphaned_images(drizzle: &DrizzleState) -> Result<()> {
    drizzle.db.conn().execute(DELETE_ORPHANED_IMAGES, [])?;
    Ok(())
}
