# Sitio web · Escondidas Multiservices

Sitio estático para Netlify: 19 páginas (Fase 1 + Fase 2), formularios con Netlify Forms, enlaces directos a WhatsApp y precios que se pueden actualizar desde una hoja de Google.

## Qué hay en cada carpeta

| Carpeta / archivo | Para qué sirve |
|---|---|
| `contenido/datos.mjs` | **Todo el contenido**: precios, fechas, textos, hoteles, crucero, contacto. Los `null` son datos pendientes. |
| `plantillas/` | El HTML de cada página. |
| `public/` | Estilos, JavaScript, fuentes, fotos, video y logo. |
| `build.mjs` | Genera el sitio completo en `dist/`. |
| `dist/` | El sitio listo para subir (se crea con `node build.mjs`). |
| `plantilla-hoja/` | Las 3 pestañas de la hoja de Google, en CSV, para importarlas. |
| `PENDIENTES.md` | Lista de datos que faltan por confirmar con la agencia. |
| `netlify/` | Panel de ofertas: funciones y páginas en vivo. |
| `herramientas/` | Scripts internos: fotos, video, capturas, pruebas e imágenes para compartir. |

## Páginas

- Inicio
- Excursiones y la página de Macao, con calculadora de pagos y opción de guardar la fecha
- Reservar, en 4 pasos con código de reserva
- Cómo reservar y pagar
- Contacto
- Hoteles con filtro por zona y una ficha para cada uno de los 4 resorts
- Arma tu viaje (`/arma-tu-viaje/`, también `/viaje`): destino → personas → fecha → hotel → día por día → enviar
- Paquetes
- Cruceros y la página del Crucero de Año Nuevo
- Términos, privacidad, créditos de fotos, gracias y 404

## Publicar en Netlify

### Opción A · Subir la carpeta (desde una computadora)

1. Descomprime `escondidas-web-netlify.zip`.
2. En Netlify, abre el sitio y ve a **Deploys**.
3. Arrastra la carpeta descomprimida a la zona de deploy. Netlify pide la carpeta, no el zip.

> Para revisar sin tocar la web actual, súbela primero como **sitio nuevo**. Así queda con una dirección de prueba.

### Opción B · GitHub (recomendada para trabajar desde el celular)

1. Sube el contenido de `escondidas-web-codigo.zip` a un repositorio de GitHub.
2. En Netlify, entra a **Add new site → Import from Git** y elige el repositorio. Netlify lee `netlify.toml`: comando `node build.mjs`, carpeta `dist`.
3. Cada cambio que se sube al repositorio se publica solo.

### Después del primer deploy (una sola vez)

1. **Formularios.** En Netlify, ve a **Forms → Enable form detection** y vuelve a publicar. Sin este paso, los formularios abren WhatsApp con los datos, pero no se guardan en Netlify.
2. **Aviso por correo.** Ve a **Site configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification → Email notification**. Pon `info@escondidasmultiservices.com`.
3. **Dominio.** Conecta escondidasmultiservices.com desde Hostinger con estos dos registros:
   - Registro **A**: nombre `@`, valor `75.2.60.5`
   - Registro **CNAME**: nombre `www`, valor `escondidasmultiservices.netlify.app`

   No toques los registros MX ni TXT, que son los del correo.

En los planes de créditos de Netlify, los envíos de formularios son gratis y sin límite.

## Formularios (7)

Cada formulario guarda el envío en Netlify y además arma el mensaje de WhatsApp con los datos. Si el envío falla, igual ofrece el WhatsApp.

| Nombre en Netlify | Dónde está |
|---|---|
| `reserva` | /reservar/ · genera un código tipo `ESC-MAC-7K3Q` |
| `avisame` | /excursiones/ · "Avísame cuando haya fecha" |
| `cotizacion-hotel` | /hoteles/ y la ficha de cada hotel |
| `itinerario` | /arma-tu-viaje/ · genera un código tipo `ESC-ITI-7K3Q` y trae hotel, fechas, estimado y el enlace al viaje |
| `cotizacion-paquete` | /paquetes/ |
| `cotizacion-crucero` | /cruceros/ |
| `crucero-grupo` | /cruceros/ano-nuevo/ |
| `contacto` | /contacto/ |

Todos tienen un campo trampa contra spam (honeypot). Netlify además filtra el spam por su cuenta.

## Enlaces cortos (`_redirects`)

| Enlace | Va a |
|---|---|
| `/macao` | /excursiones/macao/ (los enlaces viejos siguen funcionando) |
| `/reservar/macao` | La reserva con Macao ya elegida |
| `/wa` y `/whatsapp` | El chat de WhatsApp |
| `/ig` y `/instagram` | El perfil de Instagram |

## Panel de ofertas (`/panel/`)

La secretaria suelta un flyer, un PDF o un mensaje de WhatsApp, revisa lo que se leyó y publica. También cambia, esconde y quita hoteles, day pass, excursiones, paquetes y cruceros. Cada cambio queda en el historial y se puede deshacer.

**Para encenderlo (una vez):** en Netlify → **Project configuration → Environment variables**, crear `PANEL_CLAVE` (mínimo 10 caracteres, marcada como secreta) y volver a publicar. Cambiar la clave cierra todas las sesiones.

**Cómo funciona**
- Lo publicado se guarda en Netlify Blobs (`panel` en la web real, `panel-prueba` en las vistas previas). `netlify/edge-functions/sitio.mjs` arma las páginas con eso, así que publicar **no gasta un deploy**.
- Mientras nadie publique desde el panel, o si algo falla, se sirven las páginas generadas con `contenido/datos.mjs`.
- **Desde la primera publicación manda el panel**: los cambios a hoteles, excursiones, paquetes y cruceros en `contenido/datos.mjs` ya no se ven en la web. El resto (contacto, políticas, diseño) sí.
- La lectura usa Netlify AI Gateway (la clave la pone Netlify; necesita un plan de créditos y al menos un deploy de producción). Lee cada flyer dos veces y avisa si no coinciden. Tope: 200 lecturas al mes (`PANEL_LECTURAS_MES`); cada página cuenta 1 y la lectura con más cuidado cuenta 10.
- Reglas de publicación: `contenido/validar.mjs`. Bloquea teléfonos, correos y enlaces que no sean de la agencia.

**Probarlo en local:** `node build.mjs && node herramientas/servidor-panel.mjs` (clave: `clave-de-prueba`, con un lector de mentira). Prueba completa: `node herramientas/prueba-panel.mjs`.

## Cambiar contenido

> Los precios y ofertas se cambian en el panel. Esto es para lo demás.

1. Edita `contenido/datos.mjs`.
2. Ejecuta `node build.mjs`.
3. Sube `dist/`, o haz commit si usas GitHub.

Para revisar en local, ejecuta `node herramientas/servidor.mjs` y abre http://localhost:4173.

## Hoja de Google (precios, cupos y ofertas)

1. Crea una hoja con 3 pestañas: **salidas**, **hoteles** y **cruceros**. Puedes importar los CSV de `plantilla-hoja/`.
2. En **Compartir**, elige "Cualquier persona con el enlace" con permiso de **Lector**.
3. Copia el ID de la hoja: es lo que va entre `/d/` y `/edit` en la dirección.
4. Pégalo en `contenido/datos.mjs`, en `hoja.id`, y genera el sitio.

Desde ese momento, lo que Pedro cambie en la hoja se ve en la web en pocos minutos, sin volver a publicar:
- Precios
- Cupos ("Quedan 12 cupos", "Últimos 8 cupos", "Agotado")
- Precio "desde" de los hoteles
- Precio de las cabinas

Si la hoja no responde, la web muestra los precios publicados.

## Arma tu viaje (hoja de bloqueos del mayorista)

La página `/arma-tu-viaje/` muestra los hoteles que tienen habitaciones separadas (bloqueos) para cada fecha,
con el precio por persona por noche de la hoja del mayorista, tal cual viene (sin recargo).

**Cómo llegan las fechas a la web.** Cada 4 horas, GitHub (`.github/workflows/bloqueos.yml`) baja la hoja,
la revisa con `herramientas/bloqueos.py` y guarda lo que sirve en `contenido/bloqueos.json`. Si algo cambió,
Netlify vuelve a publicar solo. También se puede correr a mano: GitHub → Actions → Bloqueos de hoteles → Run workflow.

**Una sola vez:** en GitHub → Settings → Secrets and variables → Actions → New repository secret, crea
`HOJA_BLOQUEOS_ID` con el código de la hoja (lo que va entre `/d/` y `/edit` en su enlace). El repositorio es
público, por eso el código de la hoja no va escrito en ningún archivo. La hoja tiene que seguir compartida
"cualquier persona con el enlace".

**Qué se publica y qué no.**
- Solo bloqueos con habitaciones (`DISPONIBLE` mayor que 0 y sin "No disponible") que entran desde pasado mañana.
- DBL, TPL y SGL son por persona por noche; CHD 1 y CHD 2, por niño por noche. Los textos de niños ("GRATIS 3-12 AÑOS") salen como condición.
- La moneda la pone la lista de hoteles, no la hoja: los Princess, Gran Ventana y Playa Bachata van en RD$; el resto en US$. Nunca se convierten ni se mezclan.
- Nunca se copian los contactos del mayorista, la columna GRATUIDAD, la cantidad de habitaciones ni su nombre.
- Si dos filas son la misma estadía, sale la más barata; si tienen el mismo precio pero distinto el resto, eso se cotiza.

**Hoteles.** `contenido/hoteles-mayorista.json` dice cómo se llama cada hotel en la web, su zona, su moneda y los
nombres con que aparece en la hoja (`alias`). Un hotel que no está en esa lista **no sale** y GitHub manda un correo
una vez, con el nombre tal como viene en la hoja. Para agregarlo: copia una entrada, cambia `slug`, `nombre`,
`zona` (`punta-cana`, `la-romana`, `puerto-plata`, `juan-dolio`, `miches`, `samana`), `moneda` (`USD` o `RD$`) y pon
el nombre de la hoja en `alias`. Lo mismo pasa con un precio que no cuadra con la moneda del hotel.

**Si la hoja falla** (no baja, cambia de formato o queda vacía), la web sigue con la última copia buena y GitHub avisa por correo.

**El estimado.** 1 adulto usa SGL, 2 adultos DBL, 3 adultos TPL y 4 adultos dos dobles; 5 o más se cotizan. Los niños
solo se calculan con 2 adultos y hasta 2 niños; si no, se cotizan. Transporte y excursiones siempre se cotizan:
la lista de opciones está en `contenido/datos.mjs`, en `viaje`.

**Pruebas:** `python3 herramientas/prueba-bloqueos.py` (la hoja con todos los casos raros) y
`node build.mjs && node herramientas/prueba-viaje.mjs` (cuentas, fechas en varias zonas horarias y la página en un celular).

## Antes de lanzar

1. Completar `PENDIENTES.md`.
2. Poner `borrador: false` en `contenido/datos.mjs`. Esto quita los recuadros punteados y los ejemplos, y permite que Google indexe la web.
3. Generar el sitio y publicarlo.
