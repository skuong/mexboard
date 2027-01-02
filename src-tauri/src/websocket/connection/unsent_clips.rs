use std::collections::VecDeque;
use std::sync::{Mutex, MutexGuard};

use tokio::sync::Notify;

const MOST_CLIPS_HELD: usize = 50;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct UnsentClip {
    pub number: u64,
    pub text: String,
    sent_content: Option<String>,
}

#[derive(Default)]
struct HeldClips {
    clips: VecDeque<UnsentClip>,
    last_number: u64,
    may_send: bool,
}

#[derive(Default)]
pub struct UnsentClips {
    held: Mutex<HeldClips>,
    changed: Notify,
}

impl UnsentClips {
    pub fn hold(&self, text: String) {
        let mut held = self.lock();
        held.last_number += 1;
        let number = held.last_number;
        held.clips.push_back(UnsentClip {
            number,
            text,
            sent_content: None,
        });
        if held.clips.len() > MOST_CLIPS_HELD {
            held.clips.pop_front();
        }
        self.changed.notify_one();
    }

    pub fn wait_for_server_backlog(&self) {
        self.lock().may_send = false;
    }

    pub fn send_all_but(&self, contents_on_server: &[String]) {
        let mut held = self.lock();
        held.clips.retain(|clip| {
            let sent = clip.sent_content.as_ref();
            !sent.is_some_and(|content| contents_on_server.contains(content))
        });
        for clip in &mut held.clips {
            clip.sent_content = None;
        }
        held.may_send = true;
        self.changed.notify_one();
    }

    pub async fn next_to_send(&self) -> UnsentClip {
        loop {
            if let Some(clip) = self.first_not_sent() {
                return clip;
            }
            self.changed.notified().await;
        }
    }

    pub fn mark_sent(&self, number: u64, content: String) {
        let mut held = self.lock();
        if let Some(clip) = held.clips.iter_mut().find(|clip| clip.number == number) {
            clip.sent_content = Some(content);
        }
    }

    pub fn forget(&self, number: u64) {
        self.lock().clips.retain(|clip| clip.number != number);
    }

    pub fn confirm_arrived_up_to(&self, number: u64) {
        self.lock()
            .clips
            .retain(|clip| clip.number > number || clip.sent_content.is_none());
    }

    pub fn forget_all(&self) {
        self.lock().clips.clear();
    }

    #[cfg(test)]
    pub fn is_empty(&self) -> bool {
        self.lock().clips.is_empty()
    }

    fn first_not_sent(&self) -> Option<UnsentClip> {
        let held = self.lock();
        let mut clips = held.clips.iter();
        held.may_send
            .then(|| clips.find(|clip| clip.sent_content.is_none()).cloned())
            .flatten()
    }

    fn lock(&self) -> MutexGuard<'_, HeldClips> {
        self.held
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn texts(unsent: &UnsentClips) -> Vec<String> {
        let held = unsent.lock();
        held.clips.iter().map(|clip| clip.text.clone()).collect()
    }

    fn holding(clips: &[&str]) -> UnsentClips {
        let unsent = UnsentClips::default();
        clips.iter().for_each(|text| unsent.hold((*text).into()));
        unsent
    }

    #[test]
    fn a_clip_is_let_go_only_once_the_server_answers_after_it() {
        let unsent = holding(&["one", "two"]);
        unsent.mark_sent(1, "sealed one".into());
        unsent.mark_sent(2, "sealed two".into());
        unsent.confirm_arrived_up_to(1);
        assert_eq!(texts(&unsent), ["two"]);
    }

    #[test]
    fn a_reconnect_sends_again_only_what_the_server_never_got() {
        let unsent = holding(&["arrived", "lost", "copied while offline"]);
        unsent.mark_sent(1, "sealed arrived".into());
        unsent.mark_sent(2, "sealed lost".into());

        unsent.wait_for_server_backlog();
        assert_eq!(unsent.first_not_sent(), None);
        unsent.send_all_but(&["sealed arrived".into()]);

        assert_eq!(texts(&unsent), ["lost", "copied while offline"]);
        assert_eq!(unsent.first_not_sent().unwrap().text, "lost");
    }

    #[test]
    fn a_long_time_offline_keeps_the_newest_clips() {
        let unsent = UnsentClips::default();
        (0..MOST_CLIPS_HELD + 5).for_each(|index| unsent.hold(index.to_string()));
        assert_eq!(texts(&unsent).len(), MOST_CLIPS_HELD);
        assert_eq!(texts(&unsent)[0], "5");
    }
}
