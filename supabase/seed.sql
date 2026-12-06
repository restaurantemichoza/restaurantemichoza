-- Contenido inicial (generado por scripts/seed.py)
begin;
delete from public.menus; delete from public.promotions; delete from public.events; delete from public.spaces; delete from public.gallery_images;
update public.site_settings set name = 'Restaurante Mi Choza', slogan = 'Nicaragua limpia y verde', tagline = 'Donde cada momento se disfruta al máximo', phone = '2512-0086', phone_secondary = null, whatsapp = '50587225057', email = 'info@michozarestaurante.com', address = 'Carretera salida a Managua, Juigalpa, Chontales, Nicaragua', address_note = 'Plus Code 4J8G+6RM, Juigalpa', maps_url = 'https://www.google.com/maps/search/?api=1&query=4J8G%2B6RM%20Juigalpa%2C%20Chontales', maps_embed_url = 'https://maps.google.com/maps?q=4J8G%2B6RM%2C%20Juigalpa%2C%20Chontales&t=m&z=15&output=embed', facebook_url = 'https://www.facebook.com/michozarestaurant', instagram_url = null, tiktok_url = null, hours_summary = 'Abierto 24 horas, los 7 días', hours = '[{"label": "Lunes a domingo", "value": "24 horas"}, {"label": "Menú ejecutivo", "value": "Lun a vie · 11:00 a.m. – 3:00 p.m."}, {"label": "Sports Bar y karaoke", "value": "Todas las noches"}]'::jsonb, hero_title = 'Donde cada momento se disfruta al máximo', hero_subtitle = 'Cortes a la parrilla, mariscos frescos y el auténtico sabor chontaleño frente a las cordilleras de Amerrisque.', about_title = 'La gran familia Mi Choza', about_text = 'Restaurante Mi Choza nació en 1992 en San José, Costa Rica, de la mano de su fundador, Modesto Valverde. Desde 2011 abrimos nuestras puertas en Juigalpa, Chontales, con el mismo compromiso de siempre: mantener intactas las recetas que nos dieron a conocer.

Estamos rodeados del tesoro natural más grande de Juigalpa, las cordilleras de Amerrisque. Tenemos cuatro áreas, incluida nuestra área de pesca, pensada para los príncipes y princesas del hogar. Por las noches, nuestro Sports Bar es la mejor opción después de un día de trabajo, y en el Runaway Club está el mejor karaoke de Juigalpa.

Disfrute con nosotros y pase buenos momentos. ¡Somos la gran familia Mi Choza!', about_image = 'hero/fachada.webp', founded_year = 1992, payment_note = 'Aceptamos todas las tarjetas de crédito y débito. No se aceptan billetes de US$50 ni US$100.', announcement = 'Abiertos 24/7 · Menú ejecutivo de lunes a viernes, 11 a.m. – 3 p.m.', announcement_active = true, seo_title = 'Restaurante Mi Choza | Restaurante, Sports Bar y eventos en Juigalpa, Chontales', seo_description = 'Restaurante Mi Choza en Juigalpa, Chontales: cortes a la parrilla, mariscos, desayunos nicas, Sports Bar y karaoke. Abierto 24/7. Reservas al 2512-0086.', og_image = 'hero/corte-a-la-parrilla.webp', hero_images = array['hero/terraza-amerrisque.webp','hero/corte-a-la-parrilla.webp','hero/salon-principal.webp','hero/fachada.webp']::text[] where id = 1;
with m as (insert into public.menus (slug,name,subtitle,description,info,cover_image,sort) values ('mi-choza','Restaurante Mi Choza','Menú del restaurante','Cortes a la parrilla, mariscos frescos, sopas y el auténtico sabor chontaleño.','Menú ejecutivo de lunes a viernes, de 11:00 a.m. a 3:00 p.m. · En la octava visita ¡come gratis! Pida su tarjeta de cliente frecuente.','dishes/plato-mixto.webp',0) returning id)
, c0 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Entradas frías',null,0 from m returning id),
 i0_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ensalada Mi Choza','Frescas legumbres, queso amarillo, bacón, camarón, pollo y aderezo de la casa.',285,null,'dishes/ensalada-de-camarones.webp',false,0 from c0),
 i0_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Mega ceviche Mi Choza','Descubre las delicias del mar en este mega ceviche.',375,null,'dishes/coctel-de-camarones.webp',false,1 from c0),
 i0_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ensalada César','Nuestras legumbres más frescas con aderezo del chef.',320,null,null,false,2 from c0),
 i0_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ceviche de camarón','Siempre fresco, con jugo de limón natural.',260,null,'dishes/prueba-ceviche.webp',false,3 from c0),
 i0_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ceviche de huevo de toro',null,260,null,null,false,4 from c0),
 i0_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Crema de mariscos',null,180,null,null,false,5 from c0),
 c1 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Desayunos',null,1 from m returning id),
 i1_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Pancakes','Con delicioso aderezo de la casa.',140,null,null,false,0 from c1),
 i1_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Desayuno Mi Choza','Gallo pinto con olores, chicharrón de cerdo, huevo, tortilla casera y queso.',170,null,'dishes/desayuno-nica.webp',true,1 from c1),
 i1_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Desayuno al mejor estilo Mamá Nelly','Gallo pinto con todo el sabor de Chontales: huevo, queso, tortilla casera, crema, café o jugo natural.',145,null,'social/desayuno-nicaraguense.webp',false,2 from c1),
 c2 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Delicias en cerdo',null,2 from m returning id),
 i2_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Lomo al grill (plancha caliente)','Corte de importación a la parrilla con chimichurri, papa asada y vegetales salteados.',360,null,'dishes/lomo-de-cerdo-marzo.webp',false,0 from c2),
 i2_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costillas a la BBQ o miel','Recomendación del chef. Con papa en gajo y arroz blanco.',470,null,null,false,1 from c2),
 c3 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Aves',null,3 from m returning id),
 i3_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Filete de pollo a la milanesa','Corte estilo milanesa con aderezo de la casa, puré y vegetales.',405,null,null,false,0 from c3),
 i3_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Pechuga rellena de camarones','Pechuga rellena de camarones en una ligera salsa blanca, con arroz blanco y vegetales.',450,null,'dishes/pechuga-rellena-de-camaron.webp',true,1 from c3),
 i3_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Filete al gusto','Filete preparado a su gusto: salsa jalapeña, al grill o salsa de hongos.',420,null,'dishes/medallones-de-pollo.webp',false,2 from c3),
 i3_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Filete de pollo parmesano','Filete al horno con queso parmesano, papa asada y vegetales.',420,null,'dishes/churrasco-de-pollo.webp',false,3 from c3),
 c4 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Beef steak Angus','Elija tres acompañamientos: papa asada, papas fritas, vegetales, puré de papa, arroz, tostones, papa gajo, ensalada o tajadas maduras.',4 from m returning id),
 i4_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'New York steak',null,540,null,'dishes/corte-de-res.webp',false,0 from c4),
 i4_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Puyazo',null,490,null,'dishes/deliciosos-cortes-de-res.webp',false,1 from c4),
 i4_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Churrasco',null,420,null,'dishes/churrasco-de-res.webp',true,2 from c4),
 i4_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Tomahawk (2 lb)',null,1200,null,null,false,3 from c4),
 i4_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Filete miñón',null,540,null,'dishes/filete-minon.webp',false,4 from c4),
 i4_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Porterhouse',null,770,null,null,false,5 from c4),
 i4_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Lomo de costilla (2 lb)',null,1200,null,null,false,6 from c4),
 i4_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Huevo de toro a la plancha',null,420,null,null,false,7 from c4),
 i4_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Filete de res a la pimienta',null,null,'Consulte precio','dishes/filete-de-res-a-la-pimienta.webp',false,8 from c4),
 c5 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Pesque aquí','Mariscos y pescados frescos.',5 from m returning id),
 i5_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Pescado entero','Con tostones y arroz; salsa criolla, salsa de ajo o salsa diabla.',null,'Según peso','dishes/pescado-entero.webp',true,0 from c5),
 i5_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Cola de langosta','Colas de langosta en salsa de ajo, con puré y vegetales.',450,null,'dishes/cola-de-langosta.webp',true,1 from c5),
 i5_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Pulpo al ajillo','Con papa asada y vegetales.',650,null,null,false,2 from c5),
 i5_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Corvina al gusto','Corvina a su gusto (ajillo, milanesa o parmesano) con arroz blanco y vegetales.',340,null,null,false,3 from c5),
 i5_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Corvina mediterránea','Corvina al estilo mediterráneo con arroz blanco y papa en gajo.',380,null,'dishes/lomo-meditarreano.webp',false,4 from c5),
 i5_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Salmón a la parrilla','Con salsa de soya, arroz blanco, puré y vegetales.',490,null,'dishes/salmon-a-la-parilla.webp',true,5 from c5),
 i5_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarón al gusto','A su gusto: mojo de ajo, empanizado, salsa diabla o al coco. Con arroz blanco y vegetales salteados.',380,null,'dishes/camarones-a-la-diabla.webp',true,6 from c5),
 i5_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Mar y tierra','Exquisita combinación de mariscos, pollo y res, con papa salteada y vegetales.',550,null,null,false,7 from c5),
 c6 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Arroces',null,6 from m returning id),
 i6_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Arroz especial de la casa','Lechón, camarón y pollo, con papas fritas y ensalada.',380,null,null,false,0 from c6),
 i6_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Arroz con camarón','Camarones frescos en una mezcla de arroz y sabores, con papas fritas y ensalada.',340,null,'dishes/arroz-con-camarones.webp',false,1 from c6),
 i6_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Arroz marinero','Calamar, almeja, camarón y jaiba en arroz con olores, con papa frita y ensalada.',310,null,null,false,2 from c6),
 c7 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Antojitos',null,7 from m returning id),
 i7_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Nachos Mi Choza','Carnes mixtas, queso cheddar y jalapeño.',295,null,null,false,0 from c7),
 i7_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Alitas al gusto','Siempre frescas, a la parrilla o empanizadas, con miel mostaza, barbacoa o búfalo. Con crudité y papas.',370,null,null,false,1 from c7),
 i7_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Canasta de tostones especiales','Camarón, frijolitos molidos, pico de gallo y mayonesa chipotle.',185,null,null,false,2 from c7),
 i7_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Hamburguesa Mi Choza','Bacon, queso cheddar, lechuga, tomate, pepinillos y papas fritas.',290,null,null,false,3 from c7),
 i7_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Cazuela de queso jalapeño con champiñones',null,195,null,null,false,4 from c7),
 i7_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarones empanizados',null,null,'Consulte precio','dishes/camarones-empanizados.webp',false,5 from c7),
 c8 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Pastas','Acompañadas con pan de ajo.',8 from m returning id),
 i8_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Fetuccini con camarón',null,290,null,null,false,0 from c8),
 i8_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Espagueti Mi Choza','En una ligera salsa blanca con camarones.',345,null,'dishes/spagueti-con-camarones.webp',false,1 from c8),
 c9 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Sopas todos los días','Acompañadas de arroz y tortilla casera.',9 from m returning id),
 i9_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sopa marinera','Langosta, jaiba, camarón, almeja y corvina.',475,null,null,false,0 from c9),
 i9_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sopa de huevo de toro','Al mejor estilo chontaleño.',285,null,'dishes/sopa-huevo-de-toro.webp',true,1 from c9),
 i9_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sopa de camarón',null,280,null,null,false,2 from c9),
 i9_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Consomé de pollo',null,180,null,null,false,3 from c9),
 c10 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Menú de niños',null,10 from m returning id),
 i10_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Deditos de pescado','Con papas y salsas de la casa.',180,null,null,false,0 from c10),
 i10_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Nuggets de pollo','Con papas y salsas de la casa.',180,null,null,false,1 from c10),
 i10_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Papas nachos',null,180,null,null,false,2 from c10),
 i10_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Trocitos de res','Con queso cheddar y mozzarella.',180,null,null,false,3 from c10),
 c11 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Para compartir',null,11 from m returning id),
 i11_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costillas de cerdo (4 personas)','Costillas a la parrilla con dos salsas a elegir (ranchera, miel mostaza o BBQ), yuca frita, chips, queso frito, frijoles molidos y pico de gallo.',860,null,null,false,0 from c11),
 i11_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 4','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',865,null,null,false,1 from c11),
 i11_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 6','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',1080,null,null,false,2 from c11),
 i11_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 12','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',2920,null,null,false,3 from c11),
 c12 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Menú ejecutivo','Lunes a viernes de 11:00 a.m. a 3:00 p.m.',12 from m returning id),
 i12_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ensalada verde + plato fuerte + bebida',null,275,null,null,false,0 from c12),
 c13 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Bebidas sin alcohol',null,13 from m returning id),
 i13_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Limonada con hierbabuena frozen',null,90,null,null,false,0 from c13),
 i13_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Limonada con hierbabuena a las rocas',null,70,null,null,false,1 from c13),
 i13_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Batidos de fresa, chocolate o vainilla',null,120,null,null,false,2 from c13),
 i13_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Refresco de temporada',null,40,null,null,false,3 from c13),
 i13_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ponche de frutas',null,70,null,null,false,4 from c13),
 i13_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Agua embotellada',null,40,null,null,false,5 from c13),
 i13_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Gaseosa 12 oz',null,40,null,null,false,6 from c13),
 i13_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Gaseosa 500 ml',null,50,null,null,false,7 from c13),
 i13_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Jugo de caja',null,50,null,null,false,8 from c13),
 i13_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Aloe',null,50,null,null,false,9 from c13),
 c14 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Cervezas','Consulte por nuestras promociones.',14 from m returning id),
 i14_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña',null,65,null,null,false,0 from c14),
 i14_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Clásica',null,65,null,null,false,1 from c14),
 i14_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Frost',null,55,null,null,false,2 from c14),
 i14_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña lata',null,70,null,null,false,3 from c14),
 i14_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Miller Lite',null,70,null,null,false,4 from c14),
 i14_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Victoria Maestro',null,65,null,null,false,5 from c14),
 i14_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sol',null,90,null,null,false,6 from c14),
 i14_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Heineken',null,95,null,null,false,7 from c14),
 i14_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bamboo',null,75,null,null,false,8 from c14),
 i14_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña Light',null,65,null,null,false,9 from c14),
 i14_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Seltzer',null,65,null,null,false,10 from c14),
 i14_11 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Smirnoff',null,95,null,null,false,11 from c14),
 i14_12 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bliss',null,90,null,null,false,12 from c14),
 i14_13 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña Ultra',null,65,null,null,false,13 from c14),
 i14_14 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Fusión',null,80,null,null,false,14 from c14),
 i14_15 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Adán y Eva',null,70,null,null,false,15 from c14),
 i14_16 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Paulaner',null,90,null,null,false,16 from c14),
 i14_17 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Moropotente',null,90,null,null,false,17 from c14),
 i14_18 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Michelada nacional',null,120,null,null,false,18 from c14),
 i14_19 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Michelada extranjera',null,150,null,null,false,19 from c14),
 c15 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Cócteles',null,15 from m returning id),
 i15_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Margarita clásica',null,200,null,null,false,0 from c15),
 i15_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Margarita blue',null,200,null,null,false,1 from c15),
 i15_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Piña colada',null,200,null,null,false,2 from c15),
 i15_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Daiquirí de fresa',null,200,null,null,false,3 from c15),
 i15_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Margarita Sol',null,230,null,null,false,4 from c15),
 i15_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Machu Picchu',null,230,null,null,false,5 from c15),
 i15_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Mojito cubano',null,230,null,null,false,6 from c15),
 i15_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sangría',null,240,null,null,false,7 from c15)
select 1;
with m as (insert into public.menus (slug,name,subtitle,description,info,cover_image,sort) values ('sports-bar','Sports Bar Mi Choza','Para ver el partido','Bocas, costillas, cócteles y la cerveza más fría para disfrutar cada partido.','Para reservaciones: 2512-0086 · Consulte por nuestras promociones del día, licores, jugos de temporada y café.','events/cada-partido.webp',1) returning id)
, c0 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Para picar',null,0 from m returning id),
 i0_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ceviche de camarón','Siempre fresco, con jugo de limón natural.',240,null,'dishes/prueba-ceviche.webp',false,0 from c0),
 i0_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Cóctel de camarón','Camarones frescos sumergidos en una deliciosa salsa rosada.',240,null,'dishes/coctel-de-camarones.webp',false,1 from c0),
 i0_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bandadas','Deliciosas alitas con tres tipos de salsa (ranch, búfalo y BBQ) y papas fritas.',320,null,null,false,2 from c0),
 i0_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Nachos mixtos','Combinación de carnes, frijolitos molidos, pico de gallo y una mezcla especial de quesos.',260,null,null,false,3 from c0),
 c1 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Costillas',null,1 from m returning id),
 i1_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costillas a la BBQ','Costillas de cerdo a la parrilla con salsa BBQ.',360,null,null,false,0 from c1),
 i1_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costillas a la parrilla','Costillas de cerdo al estilo de la casa, a la parrilla.',340,null,null,false,1 from c1),
 c2 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Surtidos para compartir','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',2 from m returning id),
 i2_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 4',null,865,null,null,false,0 from c2),
 i2_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 6',null,1080,null,null,false,1 from c2),
 i2_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Surtido de 12',null,2920,null,null,false,2 from c2),
 c3 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Nuestros cócteles',null,3 from m returning id),
 i3_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Mojito cubano',null,150,null,null,false,0 from c3),
 i3_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Margarita',null,180,null,null,false,1 from c3),
 i3_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Strawberry daiquiri',null,150,null,null,false,2 from c3),
 i3_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Piña colada',null,150,null,null,false,3 from c3),
 c4 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Cervezas',null,4 from m returning id),
 i4_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña',null,65,null,null,false,0 from c4),
 i4_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Clásica',null,65,null,null,false,1 from c4),
 i4_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Frost',null,55,null,null,false,2 from c4),
 i4_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña lata',null,70,null,null,false,3 from c4),
 i4_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Miller Lite',null,70,null,null,false,4 from c4),
 i4_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Victoria Maestro',null,65,null,null,false,5 from c4),
 i4_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sol',null,90,null,null,false,6 from c4),
 i4_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Heineken',null,95,null,null,false,7 from c4),
 i4_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bamboo',null,75,null,null,false,8 from c4),
 i4_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña Light',null,65,null,null,false,9 from c4),
 i4_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Seltzer',null,65,null,null,false,10 from c4),
 i4_11 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Smirnoff',null,95,null,null,false,11 from c4),
 i4_12 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bliss',null,90,null,null,false,12 from c4),
 i4_13 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña Ultra',null,65,null,null,false,13 from c4),
 i4_14 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Fusión',null,80,null,null,false,14 from c4),
 i4_15 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Adán y Eva',null,70,null,null,false,15 from c4),
 i4_16 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Paulaner',null,90,null,null,false,16 from c4),
 i4_17 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Michelada nacional',null,120,null,null,false,17 from c4),
 i4_18 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Michelada extranjera',null,150,null,null,false,18 from c4),
 i4_19 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Moropotente',null,90,null,null,false,19 from c4)
select 1;
with m as (insert into public.menus (slug,name,subtitle,description,info,cover_image,sort) values ('ta-rico','Ta'' Rico','Con todo el sabor de Mi Choza','Comida rápida, desayunos y antojitos con el sazón de siempre, también a domicilio.','Contiguo a Maxi Palí, por el puente La Tonga · Delivery: 2512-1854 / 5805-7486 · Abierto de 7:00 a.m. a 11:00 p.m.','dishes/churrasco-de-res.webp',2) returning id)
, c0 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Ejecutivos','Dos opciones de carne a elegir, incluye refresco natural. Lunes a viernes de 11:00 a.m. a 3:00 p.m.',0 from m returning id),
 c1 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Desayunos',null,1 from m returning id),
 i1_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Desayuno tradicional','Pinto, frito de cerdo, tortilla y chilito criollo.',129,null,null,false,0 from c1),
 i1_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Desayuno típico','Pinto, huevo, queso, crema, tortilla y café.',109,null,null,false,1 from c1),
 i1_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Café negro',null,25,null,null,false,2 from c1),
 i1_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Café con cremora',null,35,null,null,false,3 from c1),
 c2 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Platos fuertes',null,2 from m returning id),
 i2_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ensalada de pollo',null,200,null,null,false,0 from c2),
 i2_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Fajitas de pollo',null,220,null,'dishes/fajitas-a-la-plancha.webp',false,1 from c2),
 i2_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Pescado frito',null,250,null,null,false,2 from c2),
 i2_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarones empanizados',null,220,null,null,false,3 from c2),
 i2_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarones al ajillo',null,250,null,null,false,4 from c2),
 i2_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Jalapeño de pollo','Arroz, ensalada, tostones y salsa jalapeña.',250,null,null,false,5 from c2),
 i2_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Churrasco','Arroz, papa, chimichurri, filete y ensalada.',280,null,null,false,6 from c2),
 i2_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costilla Gold',null,280,null,null,false,7 from c2),
 i2_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Costilla de cerdo',null,240,null,null,false,8 from c2),
 i2_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Sopa marinera',null,269,null,null,false,9 from c2),
 i2_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Alitas','Salsa BBQ, búfalo o rosada.',230,null,null,false,10 from c2),
 i2_11 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Arroz marinero',null,250,null,null,false,11 from c2),
 i2_12 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ta'' Rico Deluxe Burger',null,250,null,null,false,12 from c2),
 c3 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Antojitos',null,3 from m returning id),
 i3_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Hamburguesa sencilla',null,159,null,null,false,0 from c3),
 i3_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Nachos',null,199,null,null,false,1 from c3),
 i3_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Aros de cebolla',null,90,null,null,false,2 from c3),
 i3_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ceviche de camarón',null,199,null,null,false,3 from c3),
 i3_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Ceviche mixto',null,230,null,null,false,4 from c3),
 i3_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Chicharrones',null,200,null,null,false,5 from c3),
 i3_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Tacos Don Modesto',null,159,null,null,false,6 from c3),
 i3_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarones empanizados','Con papitas y salsa rosada.',150,null,null,false,7 from c3),
 i3_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Papitas con queso',null,99,null,null,false,8 from c3),
 i3_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Queso estilo Ta'' Rico',null,180,null,null,false,9 from c3),
 i3_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Quesadillas',null,180,null,null,false,10 from c3),
 c4 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Extras',null,4 from m returning id),
 i4_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Arroz',null,30,null,null,false,0 from c4),
 i4_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Papitas fritas',null,50,null,null,false,1 from c4),
 i4_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Tortilla',null,15,null,null,false,2 from c4),
 i4_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Salsas (BBQ, rosada, búfalo)',null,25,null,null,false,3 from c4),
 i4_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Frijolitos molidos',null,30,null,null,false,4 from c4),
 i4_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Galleta soda',null,15,null,null,false,5 from c4),
 i4_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Tostones',null,50,null,null,false,6 from c4),
 i4_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Camarón',null,99,null,null,false,7 from c4),
 i4_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bacon',null,25,null,null,false,8 from c4),
 i4_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Queso',null,30,null,null,false,9 from c4),
 i4_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Queso frito',null,35,null,null,false,10 from c4),
 i4_11 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Yuca',null,50,null,null,false,11 from c4),
 i4_12 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Huevo',null,15,null,null,false,12 from c4),
 c5 as (insert into public.menu_categories (menu_id,name,note,sort) select id,'Cervezas y bebidas','Cervezas solo para mayores de 18 años.',5 from m returning id),
 i5_0 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña',null,null,null,null,false,0 from c5),
 i5_1 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Toña lata',null,null,null,null,false,1 from c5),
 i5_2 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Clásica',null,null,null,null,false,2 from c5),
 i5_3 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Frost',null,null,null,null,false,3 from c5),
 i5_4 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Smirnoff',null,null,null,null,false,4 from c5),
 i5_5 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bamboo mojito',null,null,null,null,false,5 from c5),
 i5_6 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Bamboo daiquirí',null,null,null,null,false,6 from c5),
 i5_7 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Seltzer',null,null,null,null,false,7 from c5),
 i5_8 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Agua',null,null,null,null,false,8 from c5),
 i5_9 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Gaseosas',null,null,null,null,false,9 from c5),
 i5_10 as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,'Refrescos naturales de temporada',null,null,null,null,false,10 from c5)
select 1;
insert into public.spaces (name,description,image,icon,sort) values ('Restaurante','Nuestro salón principal, amplio y familiar, para desayunos, almuerzos y cenas.','hero/salon-principal.webp','utensils',0);
insert into public.spaces (name,description,image,icon,sort) values ('Terraza con vista','Coma frente a las cordilleras de Amerrisque, el tesoro natural de Juigalpa.','hero/terraza-amerrisque.webp','mountain',1);
insert into public.spaces (name,description,image,icon,sort) values ('Sports Bar','Pantallas, bocas y cerveza fría: la mejor opción para cada partido y después del trabajo.','events/cada-partido.webp','tv',2);
insert into public.spaces (name,description,image,icon,sort) values ('Runaway Club','El mejor karaoke de Juigalpa. Música, cócteles y buenos amigos.','brand/runaway-club.webp','mic',3);
insert into public.spaces (name,description,image,icon,sort) values ('Área de pesca','Pesque aquí y se lo preparamos al gusto. Diversión para los príncipes y princesas del hogar.','dishes/pescado-entero.webp','fish',4);
insert into public.spaces (name,description,image,icon,sort) values ('Salón para eventos','Cumpleaños, bodas, graduaciones y eventos corporativos. Cotice con nosotros.','venue/fachada-noche.webp','party',5);
insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ('Membresía Mi Choza','Por solo US$12, café gratis durante un mes. Elija entre americano, capuchino o expreso.','promos/membresia-cafe.webp','Nuevo',null,null,0,'Pedir por WhatsApp',null);
insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ('40 % de descuento con LAFISE','En compras desde C$1,000, de lunes a jueves, con tarjetas de crédito LAFISE participantes. Aplica para llevar y para consumo en el restaurante.','promos/40-descuento-lafise.webp','40 %',null,null,1,'Pedir por WhatsApp',null);
insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ('Atención 24/7','Estamos listos para recibirte a cualquier hora: desayunos, almuerzos, cenas, postres y bebidas.','venue/atencion-24-7.webp','24/7',null,null,2,'Pedir por WhatsApp',null);
insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ('En octubre, el plan comienza aquí','Visítenos, salida a Managua en Juigalpa, Chontales.','promos/octubre-el-plan.webp','Octubre','2026-10-01','2026-10-31',3,'Pedir por WhatsApp',null);
insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ('Semana mundialista','1 servicio de alitas + 3 Boreal por C$420. Hasta agotar existencias.','promos/semana-mundialista.webp','C$420','2026-06-11','2026-07-19',4,'Pedir por WhatsApp',null);
insert into public.events (title,description,image,starts_at,ends_at,location) values ('¡Inicia el Mundial 2026!','Todos los partidos en pantalla gigante, con el mejor ambiente y la pasión del fútbol.','events/mundial-2026.webp','2026-06-11 12:00-06','2026-07-19 23:00-06','Sports Bar');
insert into public.events (title,description,image,starts_at,ends_at,location) values ('Feliz Día del Padre','Un menú especial para celebrar a papá en familia.','events/dia-del-padre.webp','2026-06-23 11:00-06',null,'Restaurante');
insert into public.events (title,description,image,starts_at,ends_at,location) values ('Especial Día de las Madres','Filete de ternera tierno y corvina en salsa de limón para consentir a mamá.','events/dia-de-las-madres-2.webp','2026-05-30 11:00-06',null,'Restaurante');
insert into public.events (title,description,image,starts_at,ends_at,location) values ('Celebra San Valentín con nosotros','Una cena especial para compartir en pareja o con amigos.','events/san-valentin.webp','2026-02-14 18:00-06',null,'Restaurante');
insert into public.gallery_images (image,caption,category,sort) values ('dishes/arroz-con-camarones.webp','Arroz con camarones','platos',0);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/camarones-a-la-diabla.webp','Camarones a la diabla','platos',1);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/camarones-empanizados.webp','Camarones empanizados','platos',2);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/churrasco-de-pollo.webp','Churrasco de pollo','platos',3);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/churrasco-de-res.webp','Churrasco de res','platos',4);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/coctel-de-camarones.webp','Coctel de camarones','platos',5);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/cola-de-langosta.webp','Cola de langosta','platos',6);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/cordon-bleu.webp','Cordon bleu','platos',7);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/corte-de-res.webp','Corte de res','platos',8);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/deliciosos-cortes-de-res.webp','Deliciosos cortes de res','platos',9);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/desayuno-nica.webp','Desayuno nica','platos',10);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/ensalada-de-camarones.webp','Ensalada de camarones','platos',11);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/fajitas-a-la-plancha.webp','Fajitas a la plancha','platos',12);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/filete-de-res-a-la-pimienta.webp','Filete de res a la pimienta','platos',13);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/filete-minon.webp','Filete miñón','platos',14);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/hambre.webp','Hambre','platos',15);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/lomo-de-cerdo-marzo.webp','Lomo de cerdo','platos',16);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/lomo-meditarreano.webp','Lomo meditarreano','platos',17);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/medallones-de-pollo.webp','Medallones de pollo','platos',18);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/pechuga-rellena-de-camaron.webp','Pechuga rellena de camaron','platos',19);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/pescado-entero.webp','Pescado entero','platos',20);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/plato-mixto.webp','Plato mixto','platos',21);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/prueba-ceviche.webp','Prueba ceviche','platos',22);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/salmon-a-la-parilla.webp','Salmon a la parilla','platos',23);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/sopa-huevo-de-toro.webp','Sopa huevo de toro','platos',24);
insert into public.gallery_images (image,caption,category,sort) values ('dishes/spagueti-con-camarones.webp','Spagueti con camarones','platos',25);
insert into public.gallery_images (image,caption,category,sort) values ('hero/terraza-amerrisque.webp','Terraza frente a Amerrisque','ambiente',26);
insert into public.gallery_images (image,caption,category,sort) values ('hero/salon-principal.webp','Salón principal','ambiente',27);
insert into public.gallery_images (image,caption,category,sort) values ('hero/fachada.webp','Nuestra casa en Juigalpa','ambiente',28);
insert into public.gallery_images (image,caption,category,sort) values ('venue/fachada-noche.webp','Mi Choza de noche','ambiente',29);
insert into public.gallery_images (image,caption,category,sort) values ('venue/fachada-rotulo.webp','Salida a Managua, Juigalpa','ambiente',30);
insert into public.gallery_images (image,caption,category,sort) values ('social/aqui-se-disfruta.webp','Aqui se disfruta','eventos',31);
insert into public.gallery_images (image,caption,category,sort) values ('social/desayuno-nicaraguense.webp','Desayuno nicaraguense','eventos',32);
insert into public.gallery_images (image,caption,category,sort) values ('social/fajitas-de-res.webp','Fajitas de res','eventos',33);
insert into public.gallery_images (image,caption,category,sort) values ('social/plan-perfecto.webp','Plan perfecto','eventos',34);
insert into public.gallery_images (image,caption,category,sort) values ('social/que-tienes-antojo.webp','Que tienes antojo','eventos',35);
insert into public.gallery_images (image,caption,category,sort) values ('social/tu-corte-ideal.webp','Tu corte ideal','eventos',36);
insert into public.gallery_images (image,caption,category,sort) values ('social/viernes-entre-amigas.webp','Viernes entre amigas','eventos',37);
insert into public.gallery_images (image,caption,category,sort) values ('events/dia-de-las-madres-1.webp','Día de las Madres','eventos',38);
insert into public.gallery_images (image,caption,category,sort) values ('events/dia-de-las-madres-3.webp','Día de las Madres','eventos',39);
insert into public.gallery_images (image,caption,category,sort) values ('events/cada-partido.webp','Ven y disfruta cada partido','eventos',40);
commit;
