use super::*;
use serde_json::json;

fn from_desktop_to_phone() -> Devices {
    Devices {
        from_device_id: "desktop".into(),
        to_device_id: "phone".into(),
    }
}

fn endpoint() -> DirectEndpoint {
    DirectEndpoint {
        addresses: vec![Ipv4Addr::new(192, 168, 1, 5)],
        port: 40_000,
        certificate_sha256: "abc".into(),
        token: "def".into(),
    }
}

#[test]
fn reads_an_ask() {
    let ask: DirectAsk = read(
        &json!({
            "kind": "direct-files-ask",
            "fromDeviceId": "phone",
            "toDeviceId": "desktop",
            "transfer": {
                "id": "t",
                "sealedManifest": "v1.k.b",
                "files": [{ "sealedSize": 45, "chunkCount": 1 }],
            },
        }),
        ASK_KIND,
    )
    .unwrap();
    assert_eq!(ask.devices.from_device_id, "phone");
    assert_eq!(ask.transfer.files[0].sealed_size, 45);
}

fn read_decline(body: &Value) -> ReplyToOffer {
    read(body, DECLINE_KIND).unwrap()
}

#[test]
fn reads_why_the_phone_declined() {
    let mut body = json!({
        "kind": "direct-files-decline",
        "fromDeviceId": "phone",
        "toDeviceId": "desktop",
        "transferId": "t",
        "problem": "vpn-on-phone",
    });
    let decline = read_decline(&body);
    assert_eq!(decline.transfer_id, "t");
    assert_eq!(decline.problem(), Some(DirectProblem::VpnOnPhone));

    body["problem"] = json!("a-reason-from-a-newer-phone");
    assert_eq!(read_decline(&body).problem(), None);
}

#[test]
fn reads_a_decline_from_a_phone_that_gives_no_reason() {
    let body = json!({
        "kind": "direct-files-decline",
        "fromDeviceId": "phone",
        "toDeviceId": "desktop",
        "transferId": "t",
    });
    assert_eq!(read_decline(&body).problem(), None);
}

#[test]
fn reads_that_the_phone_is_trying_to_connect() {
    let body = json!({
        "kind": "direct-files-trying",
        "fromDeviceId": "phone",
        "toDeviceId": "desktop",
        "transferId": "t",
    });
    let trying: ReplyToOffer = read(&body, TRYING_KIND).unwrap();
    assert_eq!(trying.transfer_id, "t");
    assert!(read::<ReplyToOffer>(&body, DECLINE_KIND).is_none());
}

#[test]
fn leaves_other_relay_messages_alone() {
    for body in [json!({ "kind": "hello" }), json!("text"), json!({})] {
        assert!(read::<DirectAsk>(&body, ASK_KIND).is_none());
    }
}

#[test]
fn writes_the_answers_the_phone_reads() {
    let answer = |decision| {
        serde_json::to_value(DirectAnswer {
            devices: from_desktop_to_phone(),
            transfer_id: "t".into(),
            decision,
        })
        .unwrap()
    };
    assert_eq!(
        answer(DirectDecision::Accept(endpoint())),
        json!({
            "kind": "direct-files-accept",
            "fromDeviceId": "desktop",
            "toDeviceId": "phone",
            "transferId": "t",
            "addresses": ["192.168.1.5"],
            "port": 40_000,
            "certificateSha256": "abc",
            "token": "def",
        })
    );
    assert_eq!(
        answer(DirectDecision::Decline)["kind"],
        "direct-files-decline"
    );
}

#[test]
fn writes_the_offer_the_phone_reads() {
    let offer = DirectOffer {
        devices: from_desktop_to_phone(),
        transfer: DescribedTransfer {
            id: "t".into(),
            sealed_manifest: "v1.k.b".into(),
            files: vec![SealedFileSize {
                sealed_size: 45,
                chunk_count: 1,
            }],
        },
        endpoint: endpoint(),
    };
    assert_eq!(
        serde_json::to_value(offer).unwrap(),
        json!({
            "kind": "direct-files-offer",
            "fromDeviceId": "desktop",
            "toDeviceId": "phone",
            "transfer": {
                "id": "t",
                "sealedManifest": "v1.k.b",
                "files": [{ "sealedSize": 45, "chunkCount": 1 }],
            },
            "addresses": ["192.168.1.5"],
            "port": 40_000,
            "certificateSha256": "abc",
            "token": "def",
        })
    );
}
