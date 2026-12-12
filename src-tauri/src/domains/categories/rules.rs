use crate::domains::apps::StoreData;

pub fn normalize_category(name: &str) -> String {
    name.trim().to_string()
}

pub fn validate_category_name(name: &str) -> Result<String, String> {
    let trimmed = normalize_category(name);
    if trimmed.is_empty() {
        return Err("El nombre de la categoría no puede estar vacío".into());
    }
    Ok(trimmed)
}

/// Añade una categoría al registro. Devuelve `true` si la categoría era nueva.
/// Ignora valores vacíos y duplicados sin distinguir mayúsculas ni espacios sobrantes.
pub fn add_unique_category(data: &mut StoreData, name: &str) -> bool {
    let trimmed = normalize_category(name);
    if trimmed.is_empty() {
        return false;
    }
    if data
        .categorias
        .iter()
        .any(|existing| existing.eq_ignore_ascii_case(&trimmed))
    {
        return false;
    }
    data.categorias.push(trimmed);
    true
}

pub fn rename_category(
    data: &mut StoreData,
    old_name: &str,
    new_name: &str,
) -> Result<String, String> {
    let old_trimmed = validate_category_name(old_name)?;
    let new_trimmed = validate_category_name(new_name)?;

    let exists = data
        .categorias
        .iter()
        .any(|c| c.eq_ignore_ascii_case(&old_trimmed))
        || data.apps.iter().any(|app| {
            app.categorias
                .iter()
                .any(|c| c.eq_ignore_ascii_case(&old_trimmed))
        });

    if !exists {
        return Err("La categoría no existe".into());
    }

    let collides_with_other = !old_trimmed.eq_ignore_ascii_case(&new_trimmed)
        && (data
            .categorias
            .iter()
            .any(|c| c.eq_ignore_ascii_case(&new_trimmed))
            || data.apps.iter().any(|app| {
                app.categorias
                    .iter()
                    .any(|c| c.eq_ignore_ascii_case(&new_trimmed))
            }));

    if collides_with_other {
        return Err("Ya existe una categoría con ese nombre".into());
    }

    let mut updated_categories = Vec::with_capacity(data.categorias.len() + 1);
    let mut replaced_in_store = false;
    for cat in &data.categorias {
        if cat.eq_ignore_ascii_case(&old_trimmed) {
            if !updated_categories
                .iter()
                .any(|existing: &String| existing.eq_ignore_ascii_case(&new_trimmed))
            {
                updated_categories.push(new_trimmed.clone());
            }
            replaced_in_store = true;
        } else if !updated_categories
            .iter()
            .any(|existing: &String| existing.eq_ignore_ascii_case(cat))
        {
            updated_categories.push(cat.clone());
        }
    }
    if !replaced_in_store {
        updated_categories.push(new_trimmed.clone());
    }
    data.categorias = updated_categories;

    for app in &mut data.apps {
        let mut next_cats = Vec::with_capacity(app.categorias.len());
        for cat in &app.categorias {
            let candidate = if cat.eq_ignore_ascii_case(&old_trimmed) {
                &new_trimmed
            } else {
                cat
            };
            if !next_cats
                .iter()
                .any(|existing: &String| existing.eq_ignore_ascii_case(candidate))
            {
                next_cats.push(candidate.clone());
            }
        }
        app.categorias = next_cats;
    }

    Ok(new_trimmed)
}

pub fn delete_category(data: &mut StoreData, name: &str) -> Result<(), String> {
    let trimmed = validate_category_name(name)?;
    data.categorias
        .retain(|cat| !cat.eq_ignore_ascii_case(&trimmed));
    for app in &mut data.apps {
        app.categorias
            .retain(|cat| !cat.eq_ignore_ascii_case(&trimmed));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domains::apps::AppEntry;

    fn sample_app(categorias: Vec<&str>) -> AppEntry {
        AppEntry {
            id: "app-1".into(),
            name: "Demo".into(),
            version: None,
            icon_path: None,
            startup_wm_class: None,
            checksum: None,
            categorias: categorias.into_iter().map(String::from).collect(),
            version_historial: vec![],
            appimage_path: "/tmp/app-1".into(),
            desktop_path: "/tmp/app-1.desktop".into(),
            script_path: "/tmp/app-1.sh".into(),
        }
    }

    #[test]
    fn add_category_trims_deduplicates_and_ignores_empty() {
        let mut data = StoreData::default();
        assert!(add_unique_category(&mut data, "  Trabajo  "));
        assert_eq!(data.categorias, vec!["Trabajo"]);
        assert!(!add_unique_category(&mut data, "trabajo"));
        assert!(!add_unique_category(&mut data, "   "));
        assert_eq!(data.categorias, vec!["Trabajo"]);
    }

    #[test]
    fn rename_category_updates_store_and_assigned_apps() {
        let mut data = StoreData {
            categorias: vec!["Trabajo".into(), "Ocio".into()],
            apps: vec![sample_app(vec!["Trabajo"])],
            ..Default::default()
        };

        let renamed = rename_category(&mut data, "Trabajo", "  Oficina ").unwrap();
        assert_eq!(renamed, "Oficina");
        assert_eq!(data.categorias, vec!["Oficina", "Ocio"]);
        assert_eq!(data.apps[0].categorias, vec!["Oficina"]);
    }

    #[test]
    fn rename_category_rejects_duplicate_target_but_allows_recasing() {
        let mut data = StoreData {
            categorias: vec!["trabajo".into(), "Ocio".into()],
            apps: vec![sample_app(vec!["trabajo"])],
            ..Default::default()
        };

        assert!(rename_category(&mut data, "trabajo", "Ocio").is_err());
        assert!(rename_category(&mut data, "trabajo", "Trabajo").is_ok());
        assert_eq!(data.categorias, vec!["Trabajo", "Ocio"]);
        assert_eq!(data.apps[0].categorias, vec!["Trabajo"]);
    }

    #[test]
    fn delete_category_removes_from_store_and_apps() {
        let mut data = StoreData {
            categorias: vec!["Trabajo".into(), "Ocio".into()],
            apps: vec![sample_app(vec!["Trabajo", "Ocio"])],
            ..Default::default()
        };

        delete_category(&mut data, "trabajo").unwrap();
        assert_eq!(data.categorias, vec!["Ocio"]);
        assert_eq!(data.apps[0].categorias, vec!["Ocio"]);
    }
}

