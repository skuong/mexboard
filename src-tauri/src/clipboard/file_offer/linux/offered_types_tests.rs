use super::{for_offer, OfferedType};
use crate::clipboard::file_offer::{FileOffer, WebCopy};
use std::path::PathBuf;

fn temp_file(name: &str) -> PathBuf {
    let folder = std::env::temp_dir().join(format!("mexboard-offer-test-{}", std::process::id()));
    std::fs::create_dir_all(&folder).unwrap();
    let path = folder.join(name);
    std::fs::write(&path, b"gif").unwrap();
    path
}

fn exact_text(offered_types: &[OfferedType], wanted: &str) -> Option<String> {
    offered_types.iter().find_map(|offered| match offered {
        OfferedType::Exact { mime_type, data } if *mime_type == wanted => {
            Some(String::from_utf8(data.clone()).unwrap())
        }
        _ => None,
    })
}

#[test]
fn offers_the_portal_key_first_then_the_paths() {
    let path = temp_file("happy cat.gif");
    let offer = FileOffer {
        paths: std::slice::from_ref(&path),
        web_copy: None,
    };
    let offered_types = for_offer(&offer, Some("transfer-key")).unwrap();
    let uri = url::Url::from_file_path(std::fs::canonicalize(&path).unwrap()).unwrap();

    assert_eq!(
        offered_types[0],
        OfferedType::Exact {
            mime_type: "application/vnd.portal.filetransfer",
            data: b"transfer-key".to_vec(),
        }
    );
    assert!(uri.as_str().ends_with("happy%20cat.gif"));
    assert_eq!(
        exact_text(&offered_types, "text/uri-list").unwrap(),
        format!("{uri}\r\n")
    );
    assert_eq!(
        exact_text(&offered_types, "x-special/gnome-copied-files").unwrap(),
        format!("copy\n{uri}")
    );
    assert_eq!(offered_types.len(), 3, "no text or HTML without a web copy");
}

#[test]
fn leaves_the_portal_key_out_when_the_portal_isnt_running() {
    let path = temp_file("cat.gif");
    let offer = FileOffer {
        paths: std::slice::from_ref(&path),
        web_copy: None,
    };
    let offered_types = for_offer(&offer, None).unwrap();
    assert!(exact_text(&offered_types, "application/vnd.portal.filetransfer").is_none());
}

#[test]
fn adds_the_web_address_as_text_and_as_an_escaped_html_image() {
    let path = temp_file("dance.gif");
    let offer = FileOffer {
        paths: std::slice::from_ref(&path),
        web_copy: Some(WebCopy {
            url: "https://static.klipy.com/a.gif?x=1&y=2",
            title: r#"Cat says "hi" <3"#,
        }),
    };
    let offered_types = for_offer(&offer, None).unwrap();

    assert_eq!(
        exact_text(&offered_types, "text/html").unwrap(),
        r#"<meta charset="utf-8"><img src="https://static.klipy.com/a.gif?x=1&amp;y=2" alt="Cat says &quot;hi&quot; &lt;3">"#
    );
    assert_eq!(
        offered_types.last(),
        Some(&OfferedType::Text(
            "https://static.klipy.com/a.gif?x=1&y=2".into()
        ))
    );
}

#[test]
fn never_offers_image_data() {
    let path = temp_file("still.gif");
    let offer = FileOffer {
        paths: std::slice::from_ref(&path),
        web_copy: Some(WebCopy {
            url: "https://static.klipy.com/still.gif",
            title: "Still",
        }),
    };
    let offers_an_image = for_offer(&offer, Some("key")).unwrap().iter().any(|offered| {
        matches!(offered, OfferedType::Exact { mime_type, .. } if mime_type.starts_with("image/"))
    });
    assert!(!offers_an_image);
}

#[test]
fn refuses_a_file_that_doesnt_exist() {
    let missing = std::env::temp_dir().join("mexboard-offer-test-missing.gif");
    let offer = FileOffer {
        paths: std::slice::from_ref(&missing),
        web_copy: None,
    };
    assert!(for_offer(&offer, None).is_err());
}
