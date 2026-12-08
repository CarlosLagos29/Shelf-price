CREATE UNIQUE INDEX "products_name_normalized_key" ON "products" (lower(translate(replace("name", ' ', ''), 'áéíóúüÁÉÍÓÚÜ', 'aeiouuAEIOUU')));
