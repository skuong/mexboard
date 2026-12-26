use std::net::Ipv4Addr;

/// Only IPv4: a computer's IPv6 address can be reachable from the internet.
pub fn local_addresses() -> Vec<Ipv4Addr> {
    let interfaces = if_addrs::get_if_addrs()
        .inspect_err(|error| log::warn!("Could not list this computer's addresses: {error}"))
        .unwrap_or_default();
    interfaces
        .iter()
        .filter_map(|interface| match interface.addr {
            if_addrs::IfAddr::V4(ref address) => Some(address.ip),
            if_addrs::IfAddr::V6(_) => None,
        })
        .filter(|address| !address.is_loopback() && !address.is_link_local())
        .collect()
}
