use std::sync::Arc;

use rcgen::{CertifiedKey, KeyPair};
use sha2::{Digest, Sha256};
use tokio_rustls::rustls::{crypto::ring, pki_types::PrivatePkcs8KeyDer, ServerConfig};
use tokio_rustls::TlsAcceptor;

use crate::sync_encryption::base64url;

pub type SetupError = Box<dyn std::error::Error + Send + Sync>;

const UNUSED_NAME: &str = "mexboard.local";

pub struct TransferCertificate {
    pub acceptor: TlsAcceptor,
    pub fingerprint: String,
}

impl TransferCertificate {
    pub fn generate() -> Result<Self, SetupError> {
        let CertifiedKey { cert, signing_key } =
            rcgen::generate_simple_self_signed([UNUSED_NAME.to_owned()])?;
        let fingerprint = base64url::encode(&Sha256::digest(cert.der()));
        let config = ServerConfig::builder_with_provider(Arc::new(ring::default_provider()))
            .with_safe_default_protocol_versions()?
            .with_no_client_auth()
            .with_single_cert(vec![cert.der().clone()], private_key(&signing_key).into())?;
        Ok(Self {
            acceptor: TlsAcceptor::from(Arc::new(config)),
            fingerprint,
        })
    }
}

fn private_key(key: &KeyPair) -> PrivatePkcs8KeyDer<'static> {
    PrivatePkcs8KeyDer::from(key.serialize_der())
}
