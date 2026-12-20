//! Calls to the server's /api/sharing-key and /api/sharing-keys routes.

use reqwest::Method;
use serde::Deserialize;
use serde_json::json;

use super::api::{with_json, SharedDecksApi};
use super::api_types::{LookedUpPerson, SharingKeyUpload, StoredSharingKey};

impl SharedDecksApi<'_> {
    pub async fn own_sharing_key(&self) -> Result<Option<StoredSharingKey>, String> {
        #[derive(Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct Body {
            sharing_key: Option<StoredSharingKey>,
        }
        let body: Body = Self::json(self.request(Method::GET, "/sharing-key")).await?;
        Ok(body.sharing_key)
    }

    pub async fn save_sharing_key(&self, upload: &SharingKeyUpload) -> Result<(), String> {
        Self::send(with_json(self.request(Method::PUT, "/sharing-key"), upload))
            .await
            .map(drop)
    }

    pub async fn look_up_people(&self, emails: &[String]) -> Result<Vec<LookedUpPerson>, String> {
        #[derive(Deserialize)]
        struct Body {
            people: Vec<LookedUpPerson>,
        }
        let request = with_json(
            self.request(Method::POST, "/sharing-keys/lookup"),
            &json!({ "emails": emails }),
        );
        Ok(Self::json::<Body>(request).await?.people)
    }
}
