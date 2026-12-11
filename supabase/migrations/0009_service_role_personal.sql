-- La función "personal" (servidor) usa la clave de servicio para leer quién es
-- dueño/administrador, activar equipos y verificar el PIN. Sin estos permisos
-- respondía 403 incluso al dueño y no se podían activar tabletas.
grant select, insert, update, delete on public.admins to service_role;
grant select, insert, update, delete on public.pos_devices to service_role;
grant select, insert, update, delete on public.staff_pins to service_role;
