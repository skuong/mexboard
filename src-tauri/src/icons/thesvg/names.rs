const MAX_NAME_LENGTH: usize = 128;

/// Slugs are used in URLs and folder names, so only lowercase letters, digits
/// and dashes are allowed. (Some real slugs contain "---".)
pub(super) fn is_valid_slug(slug: &str) -> bool {
    !slug.is_empty()
        && slug.len() <= MAX_NAME_LENGTH
        && !slug.starts_with('-')
        && slug.chars().all(|character| {
            character.is_ascii_lowercase() || character.is_ascii_digit() || character == '-'
        })
}

/// theSVG names variants in camelCase ("wordmarkLight") but stores them as
/// kebab-case files ("wordmark-light.svg").
pub(super) fn variant_file_name(variant: &str) -> Result<String, String> {
    let is_valid = !variant.is_empty()
        && variant.len() <= MAX_NAME_LENGTH
        && variant
            .chars()
            .all(|character| character.is_ascii_alphabetic());
    if !is_valid {
        return Err(format!("Not a theSVG icon variant: {variant}"));
    }

    let mut file_name = String::with_capacity(variant.len() + 5);
    for character in variant.chars() {
        if character.is_ascii_uppercase() {
            file_name.push('-');
            file_name.push(character.to_ascii_lowercase());
        } else {
            file_name.push(character);
        }
    }
    file_name.push_str(".svg");
    Ok(file_name)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_only_url_safe_slugs() {
        assert!(is_valid_slug("github"));
        assert!(is_valid_slug("aws-res-amazon-dynamodb"));
        assert!(is_valid_slug("01dotai"));
        assert!(is_valid_slug(
            "gcp-cloud-optimization-ai---fleet-routing-api"
        ));
        assert!(!is_valid_slug(""));
        assert!(!is_valid_slug("../secrets"));
        assert!(!is_valid_slug("GitHub"));
        assert!(!is_valid_slug("a/b"));
        assert!(!is_valid_slug("-leading-dash"));
    }

    #[test]
    fn turns_camel_case_variants_into_kebab_case_file_names() {
        assert_eq!(variant_file_name("default").unwrap(), "default.svg");
        assert_eq!(
            variant_file_name("wordmarkLight").unwrap(),
            "wordmark-light.svg"
        );
        assert!(variant_file_name("../x").is_err());
        assert!(variant_file_name("").is_err());
    }
}
