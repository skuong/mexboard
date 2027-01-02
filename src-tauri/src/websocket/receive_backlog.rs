use tauri::{AppHandle, Manager};

use super::protocol::SyncedClip;
use super::receive_clip::receive_missed_clip;
use super::{sync_device_id, WebSocketState};

struct ClipsOnServer {
    sent_from_this_computer: Vec<String>,
    from_other_devices: Vec<SyncedClip>,
}

pub fn receive_backlog(app: &AppHandle, clips: Vec<SyncedClip>) {
    let state = app.state::<WebSocketState>();
    for clip in &clips {
        state.remember_clip_time(clip.created_at);
    }

    let this_device_id = sync_device_id(app).unwrap_or_default();
    let clips_on_server = separate_own_clips(clips, &this_device_id);
    state
        .connection
        .clips_to_send
        .resume_without_clips_on_server(&clips_on_server.sent_from_this_computer);
    for clip in clips_on_server.from_other_devices {
        receive_missed_clip(app, clip);
    }
}

fn separate_own_clips(clips: Vec<SyncedClip>, this_device_id: &str) -> ClipsOnServer {
    let (own_clips, from_other_devices): (Vec<_>, Vec<_>) = clips
        .into_iter()
        .partition(|clip| clip.from_device_id.as_deref() == Some(this_device_id));
    ClipsOnServer {
        sent_from_this_computer: own_clips.into_iter().map(|clip| clip.content).collect(),
        from_other_devices,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn clip(content: &str, from_device_id: Option<&str>) -> SyncedClip {
        SyncedClip {
            content: content.into(),
            encrypted: true,
            created_at: 1,
            from_device_id: from_device_id.map(String::from),
        }
    }

    #[test]
    fn clips_this_computer_sent_do_not_come_back_as_missed_ones() {
        let clips = vec![
            clip("from here", Some("laptop")),
            clip("from the phone", Some("phone")),
            clip("from an unnamed device", None),
        ];

        let clips_on_server = separate_own_clips(clips, "laptop");

        assert_eq!(clips_on_server.sent_from_this_computer, ["from here"]);
        let missed = clips_on_server.from_other_devices;
        let missed_contents: Vec<&str> = missed.iter().map(|clip| clip.content.as_str()).collect();
        assert_eq!(
            missed_contents,
            ["from the phone", "from an unnamed device"]
        );
    }
}
