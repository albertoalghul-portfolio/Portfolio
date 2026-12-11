# Gestor de contenidos de la web

La web se edita desde **`https://TU-WEB.pages.dev/admin`**: obras, imágenes, textos, orden,
secciones del menú, biografía, currículum, redes y fondos. No hace falta tocar GitHub.

Cada vez que guardas algo en el gestor, se guarda en GitHub y Cloudflare vuelve a publicar
la web sola. Tarda **uno o dos minutos** en verse el cambio.

---

## Configuración (solo una vez)

### 1. Publicar la web en Cloudflare Pages

En Cloudflare: **Workers y Pages → Crear → Pages → Importar un repositorio de Git** y elige
`albertoalghul-portfolio/Portfolio`.

| Ajuste | Valor |
|---|---|
| Rama de producción | `web-nueva` |
| Framework preset | None |
| Comando de compilación | `npm run build` |
| Directorio de salida | `dist` |

Al terminar tendrás tu dirección, por ejemplo `https://alberto-alber.pages.dev`.

### 2. Crear la «llave» de GitHub para el gestor

En GitHub: tu foto (arriba a la derecha) → **Settings → Developer settings → OAuth Apps →
New OAuth App**.

| Campo | Valor |
|---|---|
| Application name | Gestor web Alberto Alber |
| Homepage URL | `https://alberto-alber.pages.dev` (tu dirección) |
| Authorization callback URL | `https://alberto-alber.pages.dev/api/callback` |

Pulsa **Register application**. Copia el **Client ID**, pulsa **Generate a new client secret**
y copia también el **Client secret**. Este último solo se ve una vez y no debe compartirse.

### 3. Darle la llave a Cloudflare

En Cloudflare, en tu proyecto: **Settings → Variables and secrets → Add**.

| Nombre | Valor | Tipo |
|---|---|---|
| `GITHUB_CLIENT_ID` | el Client ID | Text |
| `GITHUB_CLIENT_SECRET` | el Client secret | **Secret** |

Después ve a **Deployments** y pulsa **Retry deployment** en el último para que las use.

### 4. Entrar

Abre `https://alberto-alber.pages.dev/admin`, pulsa **Iniciar sesión con GitHub** y acepta.

> Si más adelante pones un dominio propio (por ejemplo `albertoalber.com`), cambia las dos
> direcciones del paso 2 por la del dominio nuevo.

---

## Cómo se usa

Dentro del gestor, arriba, está la pestaña **❓ AYUDA** con instrucciones paso a paso y capturas
(el archivo es `admin/ayuda.html`). Se abre sola la primera vez que entras.

El gestor tiene tres apartados:

- **Obras:** todas las obras (fotos, textos, portada, posición, vídeos, IMDb, enlaces).
- **Sobre mí:** biografía, currículum (PDF), email y redes sociales.
- **Secciones del menú y fondos:** el menú de la web, el fondo de cada sección, el de la
  portada y el de Sobre mí, y las secciones nuevas.

Tras pulsar **Publicar → Publicar ahora**, la web tarda unos minutos en actualizarse.
Las imágenes que subas se reducen solas a tamaño web al publicar.
