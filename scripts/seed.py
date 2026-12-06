"""Genera supabase/seed.sql con el contenido real de michozarestaurante.com."""
import json, pathlib

def q(v):
    if v is None: return 'null'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, (list, dict)): return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"

def arr(xs): return "array[" + ",".join(q(x) for x in xs) + "]::text[]"

# (nombre, descripción, precio, imagen, destacado, etiqueta_precio)
def I(name, desc=None, price=None, img=None, feat=False, label=None):
    return dict(name=name, desc=desc, price=price, img=img, feat=feat, label=label)

MENUS = [
 dict(slug='mi-choza', name='Restaurante Mi Choza', subtitle='Menú del restaurante',
      description='Cortes a la parrilla, mariscos frescos, sopas y el auténtico sabor chontaleño.',
      info='Menú ejecutivo de lunes a viernes, de 11:00 a.m. a 3:00 p.m. · En la octava visita ¡come gratis! Pida su tarjeta de cliente frecuente.',
      cover='dishes/plato-mixto.webp', cats=[
  ('Entradas frías', None, [
    I('Ensalada Mi Choza','Frescas legumbres, queso amarillo, bacón, camarón, pollo y aderezo de la casa.',285,'dishes/ensalada-de-camarones.webp'),
    I('Mega ceviche Mi Choza','Descubre las delicias del mar en este mega ceviche.',375,'dishes/coctel-de-camarones.webp'),
    I('Ensalada César','Nuestras legumbres más frescas con aderezo del chef.',320),
    I('Ceviche de camarón','Siempre fresco, con jugo de limón natural.',260,'dishes/prueba-ceviche.webp'),
    I('Ceviche de huevo de toro',None,260),
    I('Crema de mariscos',None,180)]),
  ('Desayunos', None, [
    I('Pancakes','Con delicioso aderezo de la casa.',140),
    I('Desayuno Mi Choza','Gallo pinto con olores, chicharrón de cerdo, huevo, tortilla casera y queso.',170,'dishes/desayuno-nica.webp',True),
    I('Desayuno al mejor estilo Mamá Nelly','Gallo pinto con todo el sabor de Chontales: huevo, queso, tortilla casera, crema, café o jugo natural.',145,'social/desayuno-nicaraguense.webp')]),
  ('Delicias en cerdo', None, [
    I('Lomo al grill (plancha caliente)','Corte de importación a la parrilla con chimichurri, papa asada y vegetales salteados.',360,'dishes/lomo-de-cerdo-marzo.webp'),
    I('Costillas a la BBQ o miel','Recomendación del chef. Con papa en gajo y arroz blanco.',470)]),
  ('Aves', None, [
    I('Filete de pollo a la milanesa','Corte estilo milanesa con aderezo de la casa, puré y vegetales.',405),
    I('Pechuga rellena de camarones','Pechuga rellena de camarones en una ligera salsa blanca, con arroz blanco y vegetales.',450,'dishes/pechuga-rellena-de-camaron.webp',True),
    I('Filete al gusto','Filete preparado a su gusto: salsa jalapeña, al grill o salsa de hongos.',420,'dishes/medallones-de-pollo.webp'),
    I('Filete de pollo parmesano','Filete al horno con queso parmesano, papa asada y vegetales.',420,'dishes/churrasco-de-pollo.webp')]),
  ('Beef steak Angus', 'Elija tres acompañamientos: papa asada, papas fritas, vegetales, puré de papa, arroz, tostones, papa gajo, ensalada o tajadas maduras.', [
    I('New York steak',None,540,'dishes/corte-de-res.webp'),
    I('Puyazo',None,490,'dishes/deliciosos-cortes-de-res.webp'),
    I('Churrasco',None,420,'dishes/churrasco-de-res.webp',True),
    I('Tomahawk (2 lb)',None,1200),
    I('Filete miñón',None,540,'dishes/filete-minon.webp'),
    I('Porterhouse',None,770),
    I('Lomo de costilla (2 lb)',None,1200),
    I('Huevo de toro a la plancha',None,420),
    I('Filete de res a la pimienta',None,None,'dishes/filete-de-res-a-la-pimienta.webp',False,'Consulte precio')]),
  ('Pesque aquí', 'Mariscos y pescados frescos.', [
    I('Pescado entero','Con tostones y arroz; salsa criolla, salsa de ajo o salsa diabla.',None,'dishes/pescado-entero.webp',True,'Según peso'),
    I('Cola de langosta','Colas de langosta en salsa de ajo, con puré y vegetales.',450,'dishes/cola-de-langosta.webp',True),
    I('Pulpo al ajillo','Con papa asada y vegetales.',650),
    I('Corvina al gusto','Corvina a su gusto (ajillo, milanesa o parmesano) con arroz blanco y vegetales.',340),
    I('Corvina mediterránea','Corvina al estilo mediterráneo con arroz blanco y papa en gajo.',380,'dishes/lomo-meditarreano.webp'),
    I('Salmón a la parrilla','Con salsa de soya, arroz blanco, puré y vegetales.',490,'dishes/salmon-a-la-parilla.webp',True),
    I('Camarón al gusto','A su gusto: mojo de ajo, empanizado, salsa diabla o al coco. Con arroz blanco y vegetales salteados.',380,'dishes/camarones-a-la-diabla.webp',True),
    I('Mar y tierra','Exquisita combinación de mariscos, pollo y res, con papa salteada y vegetales.',550)]),
  ('Arroces', None, [
    I('Arroz especial de la casa','Lechón, camarón y pollo, con papas fritas y ensalada.',380),
    I('Arroz con camarón','Camarones frescos en una mezcla de arroz y sabores, con papas fritas y ensalada.',340,'dishes/arroz-con-camarones.webp'),
    I('Arroz marinero','Calamar, almeja, camarón y jaiba en arroz con olores, con papa frita y ensalada.',310)]),
  ('Antojitos', None, [
    I('Nachos Mi Choza','Carnes mixtas, queso cheddar y jalapeño.',295),
    I('Alitas al gusto','Siempre frescas, a la parrilla o empanizadas, con miel mostaza, barbacoa o búfalo. Con crudité y papas.',370),
    I('Canasta de tostones especiales','Camarón, frijolitos molidos, pico de gallo y mayonesa chipotle.',185),
    I('Hamburguesa Mi Choza','Bacon, queso cheddar, lechuga, tomate, pepinillos y papas fritas.',290),
    I('Cazuela de queso jalapeño con champiñones',None,195),
    I('Camarones empanizados',None,None,'dishes/camarones-empanizados.webp',False,'Consulte precio')]),
  ('Pastas', 'Acompañadas con pan de ajo.', [
    I('Fetuccini con camarón',None,290),
    I('Espagueti Mi Choza','En una ligera salsa blanca con camarones.',345,'dishes/spagueti-con-camarones.webp')]),
  ('Sopas todos los días', 'Acompañadas de arroz y tortilla casera.', [
    I('Sopa marinera','Langosta, jaiba, camarón, almeja y corvina.',475),
    I('Sopa de huevo de toro','Al mejor estilo chontaleño.',285,'dishes/sopa-huevo-de-toro.webp',True),
    I('Sopa de camarón',None,280),
    I('Consomé de pollo',None,180)]),
  ('Menú de niños', None, [
    I('Deditos de pescado','Con papas y salsas de la casa.',180),
    I('Nuggets de pollo','Con papas y salsas de la casa.',180),
    I('Papas nachos',None,180),
    I('Trocitos de res','Con queso cheddar y mozzarella.',180)]),
  ('Para compartir', None, [
    I('Costillas de cerdo (4 personas)','Costillas a la parrilla con dos salsas a elegir (ranchera, miel mostaza o BBQ), yuca frita, chips, queso frito, frijoles molidos y pico de gallo.',860),
    I('Surtido de 4','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',865),
    I('Surtido de 6','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',1080),
    I('Surtido de 12','Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.',2920)]),
  ('Menú ejecutivo', 'Lunes a viernes de 11:00 a.m. a 3:00 p.m.', [
    I('Ensalada verde + plato fuerte + bebida',None,275)]),
  ('Bebidas sin alcohol', None, [
    I('Limonada con hierbabuena frozen',None,90), I('Limonada con hierbabuena a las rocas',None,70),
    I('Batidos de fresa, chocolate o vainilla',None,120), I('Refresco de temporada',None,40),
    I('Ponche de frutas',None,70), I('Agua embotellada',None,40), I('Gaseosa 12 oz',None,40),
    I('Gaseosa 500 ml',None,50), I('Jugo de caja',None,50), I('Aloe',None,50)]),
  ('Cervezas', 'Consulte por nuestras promociones.', [
    I('Toña',None,65), I('Clásica',None,65), I('Frost',None,55), I('Toña lata',None,70), I('Miller Lite',None,70),
    I('Victoria Maestro',None,65), I('Sol',None,90), I('Heineken',None,95), I('Bamboo',None,75), I('Toña Light',None,65),
    I('Seltzer',None,65), I('Smirnoff',None,95), I('Bliss',None,90), I('Toña Ultra',None,65), I('Fusión',None,80),
    I('Adán y Eva',None,70), I('Paulaner',None,90), I('Moropotente',None,90),
    I('Michelada nacional',None,120), I('Michelada extranjera',None,150)]),
  ('Cócteles', None, [
    I('Margarita clásica',None,200), I('Margarita blue',None,200), I('Piña colada',None,200), I('Daiquirí de fresa',None,200),
    I('Margarita Sol',None,230), I('Machu Picchu',None,230), I('Mojito cubano',None,230), I('Sangría',None,240)]),
 ]),
 dict(slug='sports-bar', name='Sports Bar Mi Choza', subtitle='Para ver el partido',
      description='Bocas, costillas, cócteles y la cerveza más fría para disfrutar cada partido.',
      info='Para reservaciones: 2512-0086 · Consulte por nuestras promociones del día, licores, jugos de temporada y café.',
      cover='events/cada-partido.webp', cats=[
  ('Para picar', None, [
    I('Ceviche de camarón','Siempre fresco, con jugo de limón natural.',240,'dishes/prueba-ceviche.webp'),
    I('Cóctel de camarón','Camarones frescos sumergidos en una deliciosa salsa rosada.',240,'dishes/coctel-de-camarones.webp'),
    I('Bandadas','Deliciosas alitas con tres tipos de salsa (ranch, búfalo y BBQ) y papas fritas.',320),
    I('Nachos mixtos','Combinación de carnes, frijolitos molidos, pico de gallo y una mezcla especial de quesos.',260)]),
  ('Costillas', None, [
    I('Costillas a la BBQ','Costillas de cerdo a la parrilla con salsa BBQ.',360),
    I('Costillas a la parrilla','Costillas de cerdo al estilo de la casa, a la parrilla.',340)]),
  ('Surtidos para compartir', 'Mixto de carnes con tajadas verdes, maduro, queso, tortilla frita, pico de gallo y frijolitos molidos.', [
    I('Surtido de 4',None,865), I('Surtido de 6',None,1080), I('Surtido de 12',None,2920)]),
  ('Nuestros cócteles', None, [
    I('Mojito cubano',None,150), I('Margarita',None,180), I('Strawberry daiquiri',None,150), I('Piña colada',None,150)]),
  ('Cervezas', None, [
    I('Toña',None,65), I('Clásica',None,65), I('Frost',None,55), I('Toña lata',None,70), I('Miller Lite',None,70),
    I('Victoria Maestro',None,65), I('Sol',None,90), I('Heineken',None,95), I('Bamboo',None,75), I('Toña Light',None,65),
    I('Seltzer',None,65), I('Smirnoff',None,95), I('Bliss',None,90), I('Toña Ultra',None,65), I('Fusión',None,80),
    I('Adán y Eva',None,70), I('Paulaner',None,90), I('Michelada nacional',None,120), I('Michelada extranjera',None,150),
    I('Moropotente',None,90)]),
 ]),
 dict(slug='ta-rico', name="Ta' Rico", subtitle='Con todo el sabor de Mi Choza',
      description='Comida rápida, desayunos y antojitos con el sazón de siempre, también a domicilio.',
      info='Contiguo a Maxi Palí, por el puente La Tonga · Delivery: 2512-1854 / 5805-7486 · Abierto de 7:00 a.m. a 11:00 p.m.',
      cover='dishes/desayuno-nica.webp', cats=[
  ('Ejecutivos', 'Dos opciones de carne a elegir, incluye refresco natural. Lunes a viernes de 11:00 a.m. a 3:00 p.m.', []),
  ('Desayunos', None, [
    I('Desayuno tradicional','Pinto, frito de cerdo, tortilla y chilito criollo.',129),
    I('Desayuno típico','Pinto, huevo, queso, crema, tortilla y café.',109),
    I('Café negro',None,25), I('Café con cremora',None,35)]),
  ('Platos fuertes', None, [
    I('Ensalada de pollo',None,200), I('Fajitas de pollo',None,220,'dishes/fajitas-a-la-plancha.webp'), I('Pescado frito',None,250),
    I('Camarones empanizados',None,220), I('Camarones al ajillo',None,250),
    I('Jalapeño de pollo','Arroz, ensalada, tostones y salsa jalapeña.',250),
    I('Churrasco','Arroz, papa, chimichurri, filete y ensalada.',280),
    I('Costilla Gold',None,280), I('Costilla de cerdo',None,240), I('Sopa marinera',None,269),
    I('Alitas','Salsa BBQ, búfalo o rosada.',230), I('Arroz marinero',None,250), I("Ta' Rico Deluxe Burger",None,250)]),
  ('Antojitos', None, [
    I('Hamburguesa sencilla',None,159), I('Nachos',None,199), I('Aros de cebolla',None,90),
    I('Ceviche de camarón',None,199), I('Ceviche mixto',None,230), I('Chicharrones',None,200),
    I('Tacos Don Modesto',None,159), I('Camarones empanizados','Con papitas y salsa rosada.',150),
    I('Papitas con queso',None,99), I("Queso estilo Ta' Rico",None,180), I('Quesadillas',None,180)]),
  ('Extras', None, [
    I('Arroz',None,30), I('Papitas fritas',None,50), I('Tortilla',None,15), I('Salsas (BBQ, rosada, búfalo)',None,25),
    I('Frijolitos molidos',None,30), I('Galleta soda',None,15), I('Tostones',None,50), I('Camarón',None,99),
    I('Bacon',None,25), I('Queso',None,30), I('Queso frito',None,35), I('Yuca',None,50), I('Huevo',None,15)]),
  ('Cervezas y bebidas', 'Cervezas solo para mayores de 18 años.', [
    I('Toña'), I('Toña lata'), I('Clásica'), I('Frost'), I('Smirnoff'), I('Bamboo mojito'), I('Bamboo daiquirí'),
    I('Seltzer'), I('Agua'), I('Gaseosas'), I('Refrescos naturales de temporada')]),
 ]),
]

SETTINGS = dict(
  name='Restaurante Mi Choza', slogan='Nicaragua limpia y verde',
  tagline='Donde cada momento se disfruta al máximo',
  phone='2512-0086', phone_secondary=None, whatsapp='50587225057', email='info@michozarestaurante.com',
  address='Carretera salida a Managua, Juigalpa, Chontales, Nicaragua', address_note='Plus Code 4J8G+6RM, Juigalpa',
  maps_url='https://www.google.com/maps/search/?api=1&query=4J8G%2B6RM%20Juigalpa%2C%20Chontales',
  maps_embed_url='https://maps.google.com/maps?q=4J8G%2B6RM%2C%20Juigalpa%2C%20Chontales&t=m&z=15&output=embed',
  facebook_url='https://www.facebook.com/michozarestaurant', instagram_url=None, tiktok_url=None,
  hours_summary='Abierto 24 horas, los 7 días',
  hours=[{"label":"Lunes a domingo","value":"24 horas"},
         {"label":"Menú ejecutivo","value":"Lun a vie · 11:00 a.m. – 3:00 p.m."},
         {"label":"Sports Bar y karaoke","value":"Todas las noches"}],
  hero_title='Donde cada momento se disfruta al máximo',
  hero_subtitle='Cortes a la parrilla, mariscos frescos y el auténtico sabor chontaleño frente a las cordilleras de Amerrisque.',
  about_title='La gran familia Mi Choza',
  about_text=("Restaurante Mi Choza nació en 1992 en San José, Costa Rica, de la mano de su fundador, Modesto Valverde. "
              "Desde 2011 abrimos nuestras puertas en Juigalpa, Chontales, con el mismo compromiso de siempre: mantener intactas las recetas que nos dieron a conocer.\n\n"
              "Estamos rodeados del tesoro natural más grande de Juigalpa, las cordilleras de Amerrisque. Tenemos cuatro áreas, incluida nuestra área de pesca, "
              "pensada para los príncipes y princesas del hogar. Por las noches, nuestro Sports Bar es la mejor opción después de un día de trabajo, "
              "y en el Runaway Club está el mejor karaoke de Juigalpa.\n\n"
              "Disfrute con nosotros y pase buenos momentos. ¡Somos la gran familia Mi Choza!"),
  about_image='hero/fachada.webp', founded_year=1992,
  payment_note='Aceptamos todas las tarjetas de crédito y débito. No se aceptan billetes de US$50 ni US$100.',
  announcement='Abiertos 24/7 · Menú ejecutivo de lunes a viernes, 11 a.m. – 3 p.m.', announcement_active=True,
  seo_title='Restaurante Mi Choza | Restaurante, Sports Bar y eventos en Juigalpa, Chontales',
  seo_description='Restaurante Mi Choza en Juigalpa, Chontales: cortes a la parrilla, mariscos, desayunos nicas, Sports Bar y karaoke. Abierto 24/7. Reservas al 2512-0086.',
  og_image='hero/corte-a-la-parrilla.webp')
HERO = ['hero/terraza-amerrisque.webp','hero/corte-a-la-parrilla.webp','hero/salon-principal.webp','hero/fachada.webp']

SPACES = [
  ('Restaurante','Nuestro salón principal, amplio y familiar, para desayunos, almuerzos y cenas.','hero/salon-principal.webp','utensils'),
  ('Terraza con vista','Coma frente a las cordilleras de Amerrisque, el tesoro natural de Juigalpa.','hero/terraza-amerrisque.webp','mountain'),
  ('Sports Bar','Pantallas, bocas y cerveza fría: la mejor opción para cada partido y después del trabajo.','events/cada-partido.webp','tv'),
  ('Runaway Club','El mejor karaoke de Juigalpa. Música, cócteles y buenos amigos.','brand/runaway-club.webp','mic'),
  ('Área de pesca','Pesque aquí y se lo preparamos al gusto. Diversión para los príncipes y princesas del hogar.','dishes/pescado-entero.webp','fish'),
  ('Salón para eventos','Cumpleaños, bodas, graduaciones y eventos corporativos. Cotice con nosotros.','venue/fachada-noche.webp','party'),
]

PROMOS = [
  dict(title='Membresía Mi Choza', description='Por solo US$12, café gratis durante un mes. Elija entre americano, capuchino o expreso.', image='promos/membresia-cafe.webp', badge='Nuevo', starts_on=None, ends_on=None),
  dict(title='40 % de descuento con LAFISE', description='En compras desde C$1,000, de lunes a jueves, con tarjetas de crédito LAFISE participantes. Aplica para llevar y para consumo en el restaurante.', image='promos/40-descuento-lafise.webp', badge='40 %', starts_on=None, ends_on=None),
  dict(title='Atención 24/7', description='Estamos listos para recibirte a cualquier hora: desayunos, almuerzos, cenas, postres y bebidas.', image='venue/atencion-24-7.webp', badge='24/7', starts_on=None, ends_on=None),
  dict(title='En octubre, el plan comienza aquí', description='Visítenos, salida a Managua en Juigalpa, Chontales.', image='promos/octubre-el-plan.webp', badge='Octubre', starts_on='2026-10-01', ends_on='2026-10-31'),
  dict(title='Semana mundialista', description='1 servicio de alitas + 3 Boreal por C$420. Hasta agotar existencias.', image='promos/semana-mundialista.webp', badge='C$420', starts_on='2026-06-11', ends_on='2026-07-19'),
]

EVENTS = [
  ('¡Inicia el Mundial 2026!','Todos los partidos en pantalla gigante, con el mejor ambiente y la pasión del fútbol.','events/mundial-2026.webp','2026-06-11 12:00-06','2026-07-19 23:00-06','Sports Bar'),
  ('Feliz Día del Padre','Un menú especial para celebrar a papá en familia.','events/dia-del-padre.webp','2026-06-23 11:00-06',None,'Restaurante'),
  ('Especial Día de las Madres','Filete de ternera tierno y corvina en salsa de limón para consentir a mamá.','events/dia-de-las-madres-2.webp','2026-05-30 11:00-06',None,'Restaurante'),
  ('Celebra San Valentín con nosotros','Una cena especial para compartir en pareja o con amigos.','events/san-valentin.webp','2026-02-14 18:00-06',None,'Restaurante'),
]

GALLERY = []
dishes = sorted(p.stem for p in pathlib.Path('/tmp/claude-0/s/736648444149/scratchpad/out/dishes').glob('*.webp'))
for d in dishes: GALLERY.append((f'dishes/{d}.webp', d.replace('-',' ').capitalize().replace('Parilla','parrilla').replace('Meditarreano','mediterráneo').replace('minon','miñón').replace(' marzo',''), 'platos'))
for p,c in [('hero/terraza-amerrisque.webp','Terraza frente a Amerrisque'),('hero/salon-principal.webp','Salón principal'),('hero/fachada.webp','Nuestra casa en Juigalpa'),('venue/fachada-noche.webp','Mi Choza de noche'),('venue/fachada-rotulo.webp','Salida a Managua, Juigalpa')]:
    GALLERY.append((p,c,'ambiente'))
for p in sorted(pathlib.Path('/tmp/claude-0/s/736648444149/scratchpad/out/social').glob('*.webp')):
    GALLERY.append((f'social/{p.name}', p.stem.replace('-',' ').capitalize(), 'eventos'))
for p,c in [('events/dia-de-las-madres-1.webp','Día de las Madres'),('events/dia-de-las-madres-3.webp','Día de las Madres'),('events/cada-partido.webp','Ven y disfruta cada partido')]:
    GALLERY.append((p,c,'eventos'))

out = ["-- Contenido inicial (generado por scripts/seed.py)", "begin;",
       "delete from public.menus; delete from public.promotions; delete from public.events; delete from public.spaces; delete from public.gallery_images;"]
s = SETTINGS
out.append("update public.site_settings set " + ", ".join(f"{k} = {q(v)}" for k,v in s.items()) + f", hero_images = {arr(HERO)} where id = 1;")
for mi, m in enumerate(MENUS):
    out.append(f"with m as (insert into public.menus (slug,name,subtitle,description,info,cover_image,sort) values ({q(m['slug'])},{q(m['name'])},{q(m['subtitle'])},{q(m['description'])},{q(m['info'])},{q(m['cover'])},{mi}) returning id)")
    parts=[]
    for ci,(cname,note,items) in enumerate(m['cats']):
        alias=f"c{ci}"
        parts.append(f"{alias} as (insert into public.menu_categories (menu_id,name,note,sort) select id,{q(cname)},{q(note)},{ci} from m returning id)")
        for ii,it in enumerate(items):
            parts.append(f"i{ci}_{ii} as (insert into public.menu_items (category_id,name,description,price,price_label,image,is_featured,sort) select id,{q(it['name'])},{q(it['desc'])},{q(it['price'])},{q(it['label'])},{q(it['img'])},{q(it['feat'])},{ii} from {alias})")
    out.append(", " + ",\n ".join(parts) + "\nselect 1;")
for i,(n,d,img,icon) in enumerate(SPACES):
    out.append(f"insert into public.spaces (name,description,image,icon,sort) values ({q(n)},{q(d)},{q(img)},{q(icon)},{i});")
for i,p in enumerate(PROMOS):
    out.append(f"insert into public.promotions (title,description,image,badge,starts_on,ends_on,sort,cta_label,cta_url) values ({q(p['title'])},{q(p['description'])},{q(p['image'])},{q(p['badge'])},{q(p['starts_on'])},{q(p['ends_on'])},{i},'Pedir por WhatsApp',null);")
for t,d,img,st,en,loc in EVENTS:
    out.append(f"insert into public.events (title,description,image,starts_at,ends_at,location) values ({q(t)},{q(d)},{q(img)},{q(st)},{q(en)},{q(loc)});")
for i,(img,cap,cat) in enumerate(GALLERY):
    out.append(f"insert into public.gallery_images (image,caption,category,sort) values ({q(img)},{q(cap)},{q(cat)},{i});")
out.append("commit;")
pathlib.Path('/home/user/michoza-web/supabase/seed.sql').write_text("\n".join(out)+"\n")
print(len(out), sum(len(c[2]) for m in MENUS for c in m['cats']), 'items', len(GALLERY), 'gallery')

# ---------- Carga directa vía API REST (con sesión de administrador) ----------
if __name__ == '__main__':
    import os, sys, urllib.request
    tok_path = os.environ.get('SEED_TOKEN_FILE')
    if tok_path:
        URL = os.environ['SUPABASE_URL']; KEY = os.environ['SUPABASE_KEY']
        TOK = json.load(open(tok_path))['access_token']
        def req(method, path, body=None, prefer='return=representation'):
            r = urllib.request.Request(f"{URL}/rest/v1/{path}", method=method,
                data=None if body is None else json.dumps(body).encode(),
                headers={'apikey':KEY,'Authorization':f'Bearer {TOK}','Content-Type':'application/json','Prefer':prefer})
            with urllib.request.urlopen(r) as res:
                t = res.read(); return json.loads(t) if t else None
        for t in ['menus','promotions','events','spaces','gallery_images']:
            req('DELETE', f'{t}?id=not.is.null', prefer='return=minimal')
        req('PATCH', 'site_settings?id=eq.1', dict(SETTINGS, hero_images=HERO), prefer='return=minimal')
        n=0
        for mi,m in enumerate(MENUS):
            [menu] = req('POST','menus',dict(slug=m['slug'],name=m['name'],subtitle=m['subtitle'],description=m['description'],info=m['info'],cover_image=m['cover'],sort=mi))
            for ci,(cname,note,items) in enumerate(m['cats']):
                [cat] = req('POST','menu_categories',dict(menu_id=menu['id'],name=cname,note=note,sort=ci))
                if items:
                    req('POST','menu_items',[dict(category_id=cat['id'],name=it['name'],description=it['desc'],price=it['price'],price_label=it['label'],image=it['img'],is_featured=it['feat'],sort=ii) for ii,it in enumerate(items)],prefer='return=minimal'); n+=len(items)
        req('POST','spaces',[dict(name=a,description=b,image=c,icon=d,sort=i) for i,(a,b,c,d) in enumerate(SPACES)],prefer='return=minimal')
        req('POST','promotions',[dict(p,sort=i,cta_label='Pedir por WhatsApp') for i,p in enumerate(PROMOS)],prefer='return=minimal')
        req('POST','events',[dict(title=a,description=b,image=c,starts_at=d,ends_at=e,location=f) for a,b,c,d,e,f in EVENTS],prefer='return=minimal')
        req('POST','gallery_images',[dict(image=a,caption=b,category=c,sort=i) for i,(a,b,c) in enumerate(GALLERY)],prefer='return=minimal')
        print('REST seed ok:', n, 'items')
