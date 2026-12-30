use std::collections::VecDeque;
use std::time::{Duration, Instant};

/// A run starts over when the shortcut hasn't been pressed for this long.
pub const IDLE_RESET: Duration = Duration::from_secs(10);

/// Clips the user lined up wait this long for the next press, because finding
/// and clicking the next field of a form takes a while.
pub const LINED_UP_RESET: Duration = Duration::from_secs(5 * 60);

/// A press that arrives this soon after Mexboard sent its own paste keys is
/// taken as an echo of those keys and dropped, so a desktop that mixes held
/// modifiers into the paste keys can't set off the shortcut in a loop.
pub const ECHO_WINDOW: Duration = Duration::from_millis(250);

pub type ContentHash = [u8; 32];

const OWN_WRITES_KEPT: usize = 2;

#[derive(Debug, PartialEq, Eq)]
pub enum Observed {
    /// Mexboard put this content there itself, to paste it during a run or
    /// because another device sent it: leave the history order alone, so the
    /// next press still pastes the next older item.
    OwnWrite,
    /// The clipboard holds the same content as at the last read.
    Unchanged,
    /// Something else put new content on the clipboard. Any run is over.
    Changed,
}

/// State of "paste history in order": which history items a run pastes, how
/// far it got, and which clipboard contents Mexboard wrote itself.
///
/// Pure bookkeeping with the clock passed in, so it can be tested without a
/// clipboard, a database or a keyboard.
#[derive(Default)]
pub struct RunState {
    run: Option<Run>,
    /// Hashes of the last contents Mexboard wrote on its own: the newest,
    /// and the one before it, which a read can still see while the newest
    /// write lands. Older ones count as new copies, so copying an item the
    /// run pasted earlier still ends the run.
    own_writes: VecDeque<ContentHash>,
    last_seen: Option<ContentHash>,
    last_paste_keys_at: Option<Instant>,
}

struct Run {
    /// History ids in the order they get pasted: newest first, as they were
    /// when the run started, or as the user lined them up.
    ids: Vec<u32>,
    next: usize,
    was_lined_up: bool,
    /// When the shortcut was last pressed, or when the clips were lined up.
    last_active: Instant,
}

impl Run {
    fn is_live(&self, now: Instant) -> bool {
        let has_clips_waiting = self.was_lined_up && self.next < self.ids.len();
        let idle_limit = if has_clips_waiting {
            LINED_UP_RESET
        } else {
            IDLE_RESET
        };
        now.saturating_duration_since(self.last_active) <= idle_limit
    }
}

impl RunState {
    /// The id to paste for a press at `now`. Starts a new run from
    /// `load_ids` (newest first) when none is going or the last press was
    /// too long ago (see [`Run::is_live`]). `None` means the run has pasted every
    /// item.
    pub fn next_id<E>(
        &mut self,
        now: Instant,
        load_ids: impl FnOnce() -> Result<Vec<u32>, E>,
    ) -> Result<Option<u32>, E> {
        if !self.run.as_ref().is_some_and(|run| run.is_live(now)) {
            self.own_writes.clear();
            self.run = Some(Run {
                ids: load_ids()?,
                next: 0,
                was_lined_up: false,
                last_active: now,
            });
        }

        let run = self.run.as_mut().expect("a run was just made");
        run.last_active = now;
        let id = run.ids.get(run.next).copied();
        if id.is_some() {
            run.next += 1;
        }
        Ok(id)
    }

    /// Replaces any run with one over `ids`, which the user lined up at `now`.
    pub fn line_up(&mut self, ids: Vec<u32>, now: Instant) {
        self.reset();
        self.run = Some(Run {
            ids,
            next: 0,
            was_lined_up: true,
            last_active: now,
        });
    }

    /// Call before writing an item to the clipboard, so the monitor knows
    /// the content is Mexboard's own.
    pub fn mark_written(&mut self, hash: ContentHash) {
        self.own_writes.retain(|own| *own != hash);
        self.own_writes.push_back(hash);
        while self.own_writes.len() > OWN_WRITES_KEPT {
            self.own_writes.pop_front();
        }
    }

    pub fn mark_paste_keys_sent(&mut self, now: Instant) {
        self.last_paste_keys_at = Some(now);
    }

    /// Whether a press that arrived at `arrived` is an echo of Mexboard's
    /// own paste keys.
    pub fn is_echo(&self, arrived: Instant) -> bool {
        self.last_paste_keys_at
            .is_some_and(|sent| arrived >= sent && arrived.duration_since(sent) < ECHO_WINDOW)
    }

    pub fn observe(&mut self, hash: ContentHash) -> Observed {
        let is_new = self.last_seen != Some(hash);
        self.last_seen = Some(hash);
        if self.own_writes.contains(&hash) {
            return Observed::OwnWrite;
        }
        if !is_new {
            return Observed::Unchanged;
        }
        self.reset();
        Observed::Changed
    }

    /// Ends any run, e.g. when the user pastes or copies from Mexboard's
    /// window. The next press starts again from the newest item.
    pub fn reset(&mut self) {
        self.run = None;
        self.own_writes.clear();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ids(list: &[u32]) -> impl FnOnce() -> Result<Vec<u32>, ()> + '_ {
        move || Ok(list.to_vec())
    }

    fn hash(byte: u8) -> ContentHash {
        [byte; 32]
    }

    #[test]
    fn pastes_newest_to_oldest_then_stops() {
        let mut state = RunState::default();
        let now = Instant::now();
        assert_eq!(state.next_id(now, ids(&[3, 2, 1])), Ok(Some(3)));
        assert_eq!(state.next_id(now, ids(&[])), Ok(Some(2)));
        assert_eq!(state.next_id(now, ids(&[])), Ok(Some(1)));
        assert_eq!(state.next_id(now, ids(&[])), Ok(None));
        assert_eq!(state.next_id(now, ids(&[])), Ok(None));
    }

    #[test]
    fn starts_over_after_the_idle_time() {
        let mut state = RunState::default();
        let start = Instant::now();
        assert_eq!(state.next_id(start, ids(&[3, 2, 1])), Ok(Some(3)));
        let later = start + Duration::from_secs(5);
        assert_eq!(state.next_id(later, ids(&[])), Ok(Some(2)));
        // Idle time counts from the last press, not from the start.
        let still_live = later + IDLE_RESET;
        assert_eq!(state.next_id(still_live, ids(&[])), Ok(Some(1)));
        let idle = still_live + IDLE_RESET + Duration::from_millis(1);
        assert_eq!(state.next_id(idle, ids(&[9, 3])), Ok(Some(9)));
    }

    #[test]
    fn keeps_the_order_it_started_with() {
        let mut state = RunState::default();
        let now = Instant::now();
        assert_eq!(state.next_id(now, ids(&[3, 2, 1])), Ok(Some(3)));
        // The ids are only loaded when a run starts.
        assert_eq!(state.next_id(now, ids(&[2, 3, 1])), Ok(Some(2)));
    }

    #[test]
    fn own_writes_leave_the_run_going() {
        let mut state = RunState::default();
        let now = Instant::now();
        assert_eq!(state.observe(hash(1)), Observed::Changed);
        state.next_id(now, ids(&[1, 2, 3])).unwrap();
        state.mark_written(hash(1));
        assert_eq!(state.observe(hash(1)), Observed::OwnWrite);
        state.next_id(now, ids(&[])).unwrap();
        state.mark_written(hash(2));
        // A read can still see the previous item before the new write lands.
        assert_eq!(state.observe(hash(1)), Observed::OwnWrite);
        assert_eq!(state.observe(hash(2)), Observed::OwnWrite);
        assert_eq!(state.observe(hash(2)), Observed::OwnWrite);
        assert_eq!(state.next_id(now, ids(&[])), Ok(Some(3)));
    }

    #[test]
    fn unchanged_clipboard_before_the_first_write_keeps_the_run() {
        let mut state = RunState::default();
        let now = Instant::now();
        assert_eq!(state.observe(hash(1)), Observed::Changed);
        state.next_id(now, ids(&[1, 2])).unwrap();
        // The monitor reads before the first write is marked.
        assert_eq!(state.observe(hash(1)), Observed::Unchanged);
        assert_eq!(state.next_id(now, ids(&[])), Ok(Some(2)));
    }

    #[test]
    fn a_clip_from_another_device_leaves_the_run_going() {
        let mut state = RunState::default();
        let now = Instant::now();
        assert_eq!(state.next_id(now, ids(&[1, 2])), Ok(Some(1)));
        state.mark_written(hash(1));
        assert_eq!(state.observe(hash(1)), Observed::OwnWrite);
        let received_clip = hash(9);
        state.mark_written(received_clip);
        assert_eq!(state.observe(received_clip), Observed::OwnWrite);
        assert_eq!(state.next_id(now, ids(&[9, 1, 2])), Ok(Some(2)));
    }

    #[test]
    fn copying_an_item_pasted_earlier_in_the_run_ends_it() {
        let mut state = RunState::default();
        let now = Instant::now();
        for (id, byte) in [(1, 1), (2, 2), (3, 3)] {
            assert_eq!(state.next_id(now, ids(&[1, 2, 3, 4])), Ok(Some(id)));
            state.mark_written(hash(byte));
            assert_eq!(state.observe(hash(byte)), Observed::OwnWrite);
        }
        // The user copies the first item again.
        assert_eq!(state.observe(hash(1)), Observed::Changed);
        assert_eq!(state.next_id(now, ids(&[1, 3, 2, 4])), Ok(Some(1)));
    }

    #[test]
    fn a_new_copy_ends_the_run() {
        let mut state = RunState::default();
        let now = Instant::now();
        state.next_id(now, ids(&[1, 2, 3])).unwrap();
        state.mark_written(hash(1));
        assert_eq!(state.observe(hash(1)), Observed::OwnWrite);
        assert_eq!(state.observe(hash(7)), Observed::Changed);
        // The old own write no longer counts once the run is over.
        assert_eq!(state.observe(hash(1)), Observed::Changed);
        assert_eq!(state.next_id(now, ids(&[7, 1, 2, 3])), Ok(Some(7)));
    }

    #[test]
    fn reset_starts_from_the_newest_again() {
        let mut state = RunState::default();
        let now = Instant::now();
        state.next_id(now, ids(&[1, 2])).unwrap();
        state.mark_written(hash(1));
        state.reset();
        assert_eq!(state.observe(hash(1)), Observed::Changed);
        assert_eq!(state.next_id(now, ids(&[1, 2])), Ok(Some(1)));
    }

    #[test]
    fn drops_presses_right_after_its_own_paste_keys() {
        let mut state = RunState::default();
        let sent = Instant::now();
        assert!(!state.is_echo(sent));
        state.mark_paste_keys_sent(sent);
        assert!(state.is_echo(sent + Duration::from_millis(50)));
        assert!(!state.is_echo(sent + ECHO_WINDOW));
        // A press queued before the keys went out is a real press.
        if let Some(earlier) = sent.checked_sub(Duration::from_millis(50)) {
            assert!(!state.is_echo(earlier));
        }
    }

    #[test]
    fn lined_up_clips_replace_the_run_and_wait_longer() {
        let mut state = RunState::default();
        let start = Instant::now();
        assert_eq!(state.next_id(start, ids(&[9, 8, 7])), Ok(Some(9)));
        state.line_up(vec![2, 5], start);
        let first_field = start + Duration::from_secs(60);
        assert_eq!(state.next_id(first_field, ids(&[9, 8, 7])), Ok(Some(2)));
        let second_field = first_field + LINED_UP_RESET;
        assert_eq!(state.next_id(second_field, ids(&[9, 8, 7])), Ok(Some(5)));
    }

    #[test]
    fn the_history_follows_once_the_lined_up_clips_are_pasted() {
        let mut state = RunState::default();
        let start = Instant::now();
        state.line_up(vec![2], start);
        assert_eq!(state.next_id(start, ids(&[9])), Ok(Some(2)));
        // An extra press right away pastes nothing by mistake.
        assert_eq!(state.next_id(start, ids(&[9])), Ok(None));
        let later = start + IDLE_RESET + Duration::from_millis(1);
        assert_eq!(state.next_id(later, ids(&[9])), Ok(Some(9)));
    }

    #[test]
    fn lined_up_clips_are_forgotten_in_the_end() {
        let mut state = RunState::default();
        let start = Instant::now();
        state.line_up(vec![2, 5], start);
        let much_later = start + LINED_UP_RESET + Duration::from_millis(1);
        assert_eq!(state.next_id(much_later, ids(&[9])), Ok(Some(9)));
    }

    #[test]
    fn an_empty_history_pastes_nothing() {
        let mut state = RunState::default();
        assert_eq!(state.next_id(Instant::now(), ids(&[])), Ok(None));
    }
}
