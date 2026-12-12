use crate::domains::apps::AppStoreRepository;
use crate::domains::categories::{add_unique_category, validate_category_name};

pub fn execute(store: &dyn AppStoreRepository, name: String) -> Result<Vec<String>, String> {
    let trimmed = validate_category_name(&name)?;
    let mut data = store.load().data;
    add_unique_category(&mut data, &trimmed);
    store.save(&data)?;
    Ok(data.categorias)
}
