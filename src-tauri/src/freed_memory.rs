//! A copied 4K picture is 33 MB of pixels. After freeing one block that big,
//! glibc stops giving such blocks back to the system and keeps them for
//! later, so the app stayed as big as the largest pictures it ever read.
//! Setting the threshold ourselves turns that off.

const LARGE_BLOCK_BYTES: libc::c_int = 128 * 1024;

pub fn give_large_blocks_back_when_freed() {
    // SAFETY: mallopt only changes allocator settings and can be called at any time.
    let was_accepted = unsafe { libc::mallopt(libc::M_MMAP_THRESHOLD, LARGE_BLOCK_BYTES) };
    debug_assert_eq!(was_accepted, 1);
}

#[cfg(test)]
mod tests {
    use super::give_large_blocks_back_when_freed;

    const PICTURE_BYTES: usize = 30 * 1024 * 1024;

    fn hold_a_picture() -> Vec<u8> {
        std::hint::black_box(Vec::with_capacity(PICTURE_BYTES))
    }

    fn bytes_that_go_back_when_freed() -> usize {
        // SAFETY: mallinfo2 only reads the allocator's counters.
        unsafe { libc::mallinfo2() }.hblkhd
    }

    #[test]
    fn a_picture_goes_back_to_the_system_even_after_an_earlier_one() {
        give_large_blocks_back_when_freed();
        drop(hold_a_picture());

        let _second_picture = hold_a_picture();

        assert!(bytes_that_go_back_when_freed() >= PICTURE_BYTES);
    }
}
